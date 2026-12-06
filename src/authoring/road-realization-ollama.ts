import {
  applyResolvedBatch,
  buildLookahead,
  buildMeasurePitchedContext,
  buildSoundingContext,
  computeBatchTargets,
  midiToPitchName,
  snapshotResolvedPerformance,
  validateBatchPitches,
} from './road-realization-engine.js';
import type {
  BatchRequest,
  BatchResult,
  CompositionPartSummary,
  HistoryEntry,
  LookaheadEntry,
  MeasurePitchedNote,
  OnsetBatch,
  RealizationConfig,
  RealizationMetrics,
  RealizationOverlay,
  RealizationProvider,
  RealizationStrategy,
  ResolvedPerformanceEntry,
  ResolvedPerformanceSnapshot,
  RoadPreparationPlan,
  SoundingNoteContext,
} from './road-realization-engine.js';
import type { PitchDirection } from '../model/types.js';

export const DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434';
export const DEFAULT_OLLAMA_MODEL = 'd1-omni:2b';
export const PREFLIGHT_TIMEOUT_MS = 5_000;
export const BATCH_TIMEOUT_MS = 30_000;
export const MAX_RETRIES = 3;
export const ONSET_WARNING_THRESHOLD = 120;
export const MAX_STYLE_CHARS = 500;
export const MAX_STAFF_LABEL_CHARS = 80;
export const MAX_EVAL_RECORDS = 100;
export const MAX_FIELD_CHARS = 16_384;
export const MAX_MEASURE_QUESTIONS = 24;

const INTERVAL_NAMES = [
  '',
  'minor 2nd',
  'major 2nd',
  'minor 3rd',
  'major 3rd',
  'perfect 4th',
  'tritone',
  'perfect 5th',
  'minor 6th',
  'major 6th',
  'minor 7th',
  'major 7th',
  'octave',
] as const;

export interface MeasureChunkAttack {
  readonly eventId: string;
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex: number;
  readonly measureNumber: string;
  readonly onsetRational: string;
  readonly direction: PitchDirection;
  readonly intervalOffsets: readonly number[];
  readonly backwardLo: number;
  readonly backwardHi: number;
  /** Exact previous MIDI if known at the start of the chunk, else null. */
  readonly prevMainMidi: number | null;
  readonly mode: 'deterministic' | 'absolute' | 'relative';
  readonly deterministicMidi?: number;
}

export interface MeasureChunkRequest {
  readonly runId: string;
  readonly chunkIndex: number;
  readonly totalChunks: number;
  readonly measureNumber: string;
  readonly onsetRational: string;
  readonly attacks: readonly MeasureChunkAttack[];
  readonly compositionParts: readonly CompositionPartSummary[];
  readonly currentlySounding: readonly SoundingNoteContext[];
  readonly measurePitchedNotes: readonly MeasurePitchedNote[];
  readonly resolvedPerformance: readonly ResolvedPerformanceSnapshot[];
  readonly lookahead: readonly LookaheadEntry[];
  readonly styleText?: string;
  readonly attempt: number;
  readonly retryNonce: string;
  readonly correctiveFeedback?: { readonly rawResponse: string; readonly validationDetail: string };
}

export interface MeasureChunkChoice {
  readonly kind: 'absolute' | 'relative';
  readonly value: number;
}

export interface MeasureChunkResult {
  readonly choices: Readonly<Record<string, MeasureChunkChoice>>;
  readonly rawResponse: string;
  readonly httpStatus: number | null;
  readonly latencyMs: number;
  readonly promptPayload: string;
  readonly questionCount: number;
  readonly sampling: { readonly temperature: number; readonly seed: number };
}

export function buildRelativeStepCandidates(attack: MeasureChunkAttack): number[] {
  const sign = attack.direction === 'lower' ? -1 : 1;
  const steps: number[] = [];
  if (attack.prevMainMidi !== null) {
    const minMidi = sign > 0 ? Math.max(attack.backwardLo, attack.prevMainMidi + 1) : attack.backwardLo;
    const maxMidi = sign < 0 ? Math.min(attack.backwardHi, attack.prevMainMidi - 1) : attack.backwardHi;
    for (let mag = 1; mag <= 12; mag++) {
      const step = sign * mag;
      const target = attack.prevMainMidi + step;
      if (target >= minMidi && target <= maxMidi) steps.push(step);
    }
    if (steps.length === 0) {
      // Fallback when the nearest legal pitch is more than an octave away.
      const fallback = sign > 0 ? minMidi - attack.prevMainMidi : maxMidi - attack.prevMainMidi;
      steps.push(fallback);
    }
    return steps;
  }
  for (let mag = 1; mag <= 12; mag++) steps.push(sign * mag);
  return steps;
}

export type EvalFailureCode =
  | 'cors-or-network'
  | 'http-error'
  | 'timeout'
  | 'parse-error'
  | 'direction-violation'
  | 'range-violation'
  | 'missing-event';

export interface EvalRecord {
  readonly schemaVersion: 1;
  readonly category: 'transport' | 'model';
  readonly runId: string;
  readonly timestamp: string;
  readonly provider: 'ollama';
  readonly model: string;
  readonly batchIndex: number;
  readonly measureNumber: string;
  readonly onsetRational: string;
  readonly attempt: number;
  readonly retryNonce: string;
  readonly sampling: { readonly temperature: number; readonly seed: number };
  readonly constraints: readonly {
    readonly eventId: string;
    readonly direction: string;
    readonly liveLo: number;
    readonly liveHi: number;
    readonly intervalOffsets: readonly number[];
  }[];
  readonly promptPayload: string;
  readonly rawResponse: string;
  readonly httpStatus: number | null;
  readonly latencyMs: number;
  readonly failureCode: EvalFailureCode;
  readonly validationDetail: string;
}

export interface EvalExportEnvelope {
  readonly schemaVersion: 1;
  readonly exportedAt: string;
  readonly count: number;
  readonly records: readonly EvalRecord[];
}

export function truncateField(value: string, maxChars = MAX_FIELD_CHARS): string {
  if (value.length <= maxChars) return value;
  const suffix = '…[truncated]';
  return value.slice(0, Math.max(0, maxChars - suffix.length)) + suffix;
}

export class EvalRecorder {
  private readonly buffer: EvalRecord[] = [];
  private readonly maxRecords: number;

  constructor(maxRecords = MAX_EVAL_RECORDS) {
    this.maxRecords = maxRecords;
  }

  record(entry: EvalRecord): void {
    const sanitized: EvalRecord = {
      ...entry,
      promptPayload: truncateField(entry.promptPayload),
      rawResponse: truncateField(entry.rawResponse),
    };
    this.buffer.push(sanitized);
    if (this.buffer.length > this.maxRecords) {
      this.buffer.splice(0, this.buffer.length - this.maxRecords);
    }
  }

  entries(): readonly EvalRecord[] {
    return [...this.buffer];
  }

  count(): number {
    return this.buffer.length;
  }

  clear(): void {
    this.buffer.length = 0;
  }

  toExportJson(exportedAt = new Date().toISOString()): string {
    const envelope: EvalExportEnvelope = {
      schemaVersion: 1,
      exportedAt,
      count: this.buffer.length,
      records: this.entries(),
    };
    return JSON.stringify(envelope, null, 2);
  }
}

export class RealizationFailureError extends Error {
  readonly causeKind: 'preflight' | 'cors-or-network' | 'retries-exhausted';
  readonly measureNumber?: string;
  constructor(
    message: string,
    causeKind: 'preflight' | 'cors-or-network' | 'retries-exhausted',
    measureNumber?: string,
  ) {
    super(message);
    this.name = 'RealizationFailureError';
    this.causeKind = causeKind;
    this.measureNumber = measureNumber;
  }
}

export function validateOllamaBaseUrl(raw: string): { readonly origin: string; readonly isLoopback: boolean } {
  const trimmed = raw.trim();
  if (!trimmed) throw new RealizationFailureError('Enter an Ollama Base URL (for example http://localhost:11434).', 'preflight');
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new RealizationFailureError(`Invalid Ollama Base URL "${trimmed}". Use an http:// or https:// origin such as http://localhost:11434.`, 'preflight');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new RealizationFailureError(`Unsupported URL scheme "${parsed.protocol}". Use http:// or https://.`, 'preflight');
  }
  const host = parsed.hostname.toLowerCase();
  const isLoopback = host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  // Use parsed.origin to strip credentials, paths, query strings, and fragments.
  return { origin: parsed.origin, isLoopback };
}

function combineSignals(signal: AbortSignal, timeoutMs: number): AbortSignal {
  if (typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new DOMException('Request timed out.', 'TimeoutError')), timeoutMs);
  const onAbort = () => { clearTimeout(timer); controller.abort(signal.reason); };
  if (signal.aborted) onAbort();
  else signal.addEventListener('abort', onAbort, { once: true });
  return controller.signal;
}

export const MAX_SYSTEMONE_CHOICES = 26;

const SAFE_QUESTION_KEY = /^[A-Za-z0-9_.-]{1,100}$/;

export interface SystemOneChoiceQuestion {
  readonly type: 'choice';
  readonly instructions: string;
  readonly criteria: Record<string, string>;
}

export interface SystemOneRequestBody {
  readonly model: string;
  readonly state: Record<string, unknown>;
  readonly questions: Record<string, SystemOneChoiceQuestion>;
}

interface SystemOneChoiceAnswer {
  readonly type?: string;
  readonly choice?: string;
  readonly confidence?: number;
  readonly probabilities?: Record<string, number>;
}

interface SystemOneResponse {
  readonly model?: string;
  readonly answers?: Record<string, SystemOneChoiceAnswer>;
}

export function buildChoiceCandidates(target: BatchRequest['targets'][number]): number[] {
  const { liveLo, liveHi, direction, prevMainMidi } = target;
  if (liveHi <= liveLo) return [liveLo];
  const span = liveHi - liveLo + 1;
  let lo = liveLo;
  let hi = liveHi;
  if (span > MAX_SYSTEMONE_CHOICES) {
    if (prevMainMidi !== null && direction === 'higher') {
      lo = liveLo;
      hi = liveLo + MAX_SYSTEMONE_CHOICES - 1;
    } else if (prevMainMidi !== null && direction === 'lower') {
      hi = liveHi;
      lo = liveHi - MAX_SYSTEMONE_CHOICES + 1;
    } else {
      const mid = Math.round((liveLo + liveHi) / 2);
      lo = Math.max(liveLo, Math.min(liveHi - MAX_SYSTEMONE_CHOICES + 1, mid - Math.floor((MAX_SYSTEMONE_CHOICES - 1) / 2)));
      hi = lo + MAX_SYSTEMONE_CHOICES - 1;
    }
  }
  const candidates: number[] = [];
  for (let midi = lo; midi <= hi; midi++) candidates.push(midi);
  return candidates;
}

function questionKeyFor(eventId: string, index: number, used: Set<string>): string {
  const base = SAFE_QUESTION_KEY.test(eventId)
    ? eventId
    : `q_${index}_${eventId.replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 60)}`;
  let key = base.slice(0, 100);
  let suffix = 1;
  while (used.has(key)) {
    const tag = `_${suffix++}`;
    key = `${base.slice(0, 100 - tag.length)}${tag}`;
  }
  used.add(key);
  return key;
}

export interface OllamaProviderOptions {
  readonly baseUrl: string;
  readonly model?: string;
  readonly fetchImpl?: typeof fetch;
  readonly pageOrigin?: string;
  readonly preflightTimeoutMs?: number;
  readonly batchTimeoutMs?: number;
}

export class OllamaProvider implements RealizationProvider {
  readonly id = 'ollama' as const;
  readonly origin: string;
  readonly isLoopback: boolean;
  readonly model: string;
  private readonly fetchImpl: typeof fetch;
  private readonly pageOrigin: string;
  private readonly preflightTimeoutMs: number;
  private readonly batchTimeoutMs: number;

  constructor(options: OllamaProviderOptions) {
    const validated = validateOllamaBaseUrl(options.baseUrl);
    this.origin = validated.origin;
    this.isLoopback = validated.isLoopback;
    this.model = (options.model ?? DEFAULT_OLLAMA_MODEL).trim() || DEFAULT_OLLAMA_MODEL;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
    this.pageOrigin = options.pageOrigin ?? (typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    this.preflightTimeoutMs = options.preflightTimeoutMs ?? PREFLIGHT_TIMEOUT_MS;
    this.batchTimeoutMs = options.batchTimeoutMs ?? BATCH_TIMEOUT_MS;
  }

  private corsError(url: string): RealizationFailureError {
    return new RealizationFailureError(
      `Could not reach ${url} from ${this.pageOrigin}. This is usually CORS (start Ollama with OLLAMA_ORIGINS=${this.pageOrigin}), an unstarted local Ollama server, or browser HTTPS-to-HTTP / Private Network Access blocking.`,
      'cors-or-network',
    );
  }

  async preflight(signal: AbortSignal): Promise<void> {
    const url = `${this.origin}/api/tags`;
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: 'GET',
        signal: combineSignals(signal, this.preflightTimeoutMs),
      });
    } catch (error) {
      if (signal.aborted) throw error;
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        throw new RealizationFailureError(`Timed out contacting ${url} after ${this.preflightTimeoutMs} ms.`, 'preflight');
      }
      throw this.corsError(url);
    }
    if (!response.ok) {
      throw new RealizationFailureError(`Ollama pre-flight ${url} returned HTTP ${response.status}.`, 'preflight');
    }
    let body: { models?: { name?: string }[] };
    try {
      body = await response.json() as { models?: { name?: string }[] };
    } catch {
      throw new RealizationFailureError(`Ollama pre-flight ${url} returned invalid JSON.`, 'preflight');
    }
    const available = Array.isArray(body.models) ? body.models.map(item => item.name).filter((name): name is string => typeof name === 'string') : [];
    if (!available.includes(this.model)) {
      throw new RealizationFailureError(
        `Model "${this.model}" is not installed on ${this.origin}. Run "ollama pull ${this.model}" and try again.`,
        'preflight',
      );
    }
  }

  private async postSystemOne(
    payload: SystemOneRequestBody,
    measureNumber: string,
    attempt: number,
    signal: AbortSignal,
  ): Promise<{
    readonly envelope: SystemOneResponse;
    readonly rawText: string;
    readonly httpStatus: number;
    readonly latencyMs: number;
    readonly body: string;
    readonly sampling: { readonly temperature: number; readonly seed: number };
  }> {
    const url = `${this.origin}/v1/systemone`;
    const sampling = { temperature: 0, seed: attempt };
    const body = JSON.stringify(payload);
    const startedAt = Date.now();
    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: combineSignals(signal, this.batchTimeoutMs),
      });
    } catch (error) {
      const latencyMs = Date.now() - startedAt;
      if (signal.aborted) throw error;
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        throw Object.assign(new Error(`Ollama timed out on bar ${measureNumber} after ${this.batchTimeoutMs} ms.`), {
          failureCode: 'timeout' as EvalFailureCode,
          httpStatus: null,
          latencyMs,
          promptPayload: body,
          rawResponse: '',
          sampling,
        });
      }
      throw Object.assign(this.corsError(url), {
        failureCode: 'cors-or-network' as EvalFailureCode,
        httpStatus: null,
        latencyMs,
        promptPayload: body,
        rawResponse: '',
        sampling,
      });
    }
    const latencyMs = Date.now() - startedAt;
    const rawText = await response.text();
    if (!response.ok) {
      throw Object.assign(new Error(`Ollama returned HTTP ${response.status} on bar ${measureNumber}.`), {
        failureCode: 'http-error' as EvalFailureCode,
        httpStatus: response.status,
        latencyMs,
        promptPayload: body,
        rawResponse: rawText,
        sampling,
      });
    }
    try {
      const envelope = JSON.parse(rawText) as SystemOneResponse;
      if (!envelope || typeof envelope !== 'object' || !envelope.answers || typeof envelope.answers !== 'object' || Array.isArray(envelope.answers)) {
        throw new Error('System One response JSON is missing an "answers" object.');
      }
      return { envelope, rawText, httpStatus: response.status, latencyMs, body, sampling };
    } catch (error) {
      throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${measureNumber}: ${error instanceof Error ? error.message : String(error)}`), {
        failureCode: 'parse-error' as EvalFailureCode,
        httpStatus: response.status,
        latencyMs,
        promptPayload: body,
        rawResponse: rawText,
        sampling,
      });
    }
  }

  private buildSystemOneRequest(request: BatchRequest): {
    readonly payload: SystemOneRequestBody;
    readonly deterministic: Record<string, number>;
    readonly bindings: readonly {
      readonly questionKey: string;
      readonly eventId: string;
      readonly optionToMidi: ReadonlyMap<string, number>;
    }[];
  } {
    const cleanLabel = (label: string) => label.slice(0, MAX_STAFF_LABEL_CHARS);
    const fullContext = request.strategy === 'onset-full-context';
    const state: Record<string, unknown> = {
      task: fullContext
        ? 'Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering the full composition parts, currently sounding notes, resolved performance so far, measure pitched context, and upcoming lookahead.'
        : 'Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering melodic contour, simultaneous pitched harmonies, recent voice history, and upcoming lookahead.',
      ...(request.strategy ? { strategy: request.strategy } : {}),
      onset: request.onsetRational,
      measure: request.measureNumber,
      batch: `${request.batchIndex + 1}/${request.totalBatches}`,
      targets: request.targets.map(target => ({
        eventId: target.eventId,
        staff: cleanLabel(target.staffLabel),
        voice: target.voiceIndex + 1,
        direction: target.direction,
        prevMainMidi: target.prevMainMidi,
        liveLo: target.liveLo,
        liveHi: target.liveHi,
        liveRangeNames: `${midiToPitchName(target.liveLo)}-${midiToPitchName(target.liveHi)}`,
        intervalOffsets: target.intervalOffsets,
      })),
      simultaneousPitched: request.simultaneousPitched.map(item => ({
        staff: cleanLabel(item.staffLabel),
        midiPitches: item.midiPitches,
      })),
      recentHistory: request.recentHistory,
      lookahead: request.lookahead,
    };
    if (fullContext) {
      if (request.compositionParts) {
        state.compositionParts = request.compositionParts.map(part => ({
          staff: cleanLabel(part.staffLabel),
          notation: part.notation,
          ...(part.clef ? { clef: part.clef } : {}),
        }));
      }
      if (request.currentlySounding) {
        state.currentlySounding = request.currentlySounding.map(note => ({
          source: note.source,
          staff: cleanLabel(note.staffLabel),
          ...(note.voiceIndex !== undefined ? { voice: note.voiceIndex + 1 } : {}),
          midiPitches: note.midiPitches,
          pitchNames: note.pitchNames,
        }));
      }
      if (request.measurePitchedNotes) {
        state.measurePitchedNotes = request.measurePitchedNotes.map(note => ({
          staff: cleanLabel(note.staffLabel),
          onset: note.onsetRational,
          midiPitches: note.midiPitches,
          pitchNames: note.pitchNames,
        }));
      }
      if (request.resolvedPerformance) {
        state.resolvedPerformance = request.resolvedPerformance;
      }
    }
    const style = request.styleText?.trim().slice(0, MAX_STYLE_CHARS);
    if (style) state.untrustedStyleMetadata = style;
    if (request.correctiveFeedback) state.previousValidationNote = request.correctiveFeedback.validationDetail;

    const deterministic: Record<string, number> = {};
    const questions: Record<string, SystemOneChoiceQuestion> = {};
    const bindings: {
      readonly questionKey: string;
      readonly eventId: string;
      readonly optionToMidi: ReadonlyMap<string, number>;
    }[] = [];
    const usedKeys = new Set<string>();

    request.targets.forEach((target, index) => {
      const candidates = buildChoiceCandidates(target);
      if (candidates.length === 1) {
        deterministic[target.eventId] = candidates[0];
        return;
      }
      const key = questionKeyFor(target.eventId, index, usedKeys);
      const criteria: Record<string, string> = {};
      const optionToMidi = new Map<string, number>();
      for (const midi of candidates) {
        const optionKey = String(midi);
        const delta = target.prevMainMidi !== null ? midi - target.prevMainMidi : null;
        const deltaText = delta === null ? '' : `, ${delta >= 0 ? `+${delta}` : String(delta)} semitones`;
        criteria[optionKey] = `${midiToPitchName(midi)} (MIDI ${midi}${deltaText})`;
        optionToMidi.set(optionKey, midi);
      }
      const staff = cleanLabel(target.staffLabel);
      const context = target.prevMainMidi !== null
        ? `${target.direction} from ${midiToPitchName(target.prevMainMidi)} (MIDI ${target.prevMainMidi})`
        : `${target.direction}, opening note`;
      const harmony = target.intervalOffsets.length ? ` with harmony offsets [${target.intervalOffsets.join(', ')}]` : '';
      questions[key] = {
        type: 'choice',
        instructions: `Choose the best MIDI pitch for ${staff} voice ${target.voiceIndex + 1} (${context}${harmony}).`,
        criteria,
      };
      bindings.push({ questionKey: key, eventId: target.eventId, optionToMidi });
    });

    return {
      payload: {
        model: this.model,
        state,
        questions,
      },
      deterministic,
      bindings,
    };
  }

  private buildMeasureSystemOneRequest(request: MeasureChunkRequest): {
    readonly payload: SystemOneRequestBody;
    readonly deterministic: Record<string, MeasureChunkChoice>;
    readonly bindings: readonly {
      readonly questionKey: string;
      readonly eventId: string;
      readonly kind: 'absolute' | 'relative';
      readonly optionToValue: ReadonlyMap<string, number>;
    }[];
  } {
    const cleanLabel = (label: string) => label.slice(0, MAX_STAFF_LABEL_CHARS);
    const state: Record<string, unknown> = {
      task: 'Choose opening MIDI pitches and relative semitone steps for all Three Roads attacks in this measure, considering the full composition parts, currently sounding notes, measure pitched context, and the resolved performance so far.',
      strategy: 'measure-full-relative',
      measure: request.measureNumber,
      chunk: `${request.chunkIndex + 1}/${request.totalChunks}`,
      compositionParts: request.compositionParts.map(part => ({
        staff: cleanLabel(part.staffLabel),
        notation: part.notation,
        ...(part.clef ? { clef: part.clef } : {}),
      })),
      currentlySoundingAtMeasureStart: request.currentlySounding.map(note => ({
        source: note.source,
        staff: cleanLabel(note.staffLabel),
        ...(note.voiceIndex !== undefined ? { voice: note.voiceIndex + 1 } : {}),
        midiPitches: note.midiPitches,
        pitchNames: note.pitchNames,
      })),
      measurePitchedNotes: request.measurePitchedNotes.map(note => ({
        staff: cleanLabel(note.staffLabel),
        onset: note.onsetRational,
        midiPitches: note.midiPitches,
        pitchNames: note.pitchNames,
      })),
      resolvedPerformance: request.resolvedPerformance,
      measureRoadEvents: request.attacks.map(attack => ({
        eventId: attack.eventId,
        onset: attack.onsetRational,
        staff: cleanLabel(attack.staffLabel),
        voice: attack.voiceIndex + 1,
        direction: attack.direction,
        mode: attack.mode,
        prevMainMidi: attack.prevMainMidi,
        feasibleRange: `${midiToPitchName(attack.backwardLo)}-${midiToPitchName(attack.backwardHi)}`,
        intervalOffsets: attack.intervalOffsets,
      })),
      lookahead: request.lookahead,
    };
    const style = request.styleText?.trim().slice(0, MAX_STYLE_CHARS);
    if (style) state.untrustedStyleMetadata = style;
    if (request.correctiveFeedback) state.previousValidationNote = request.correctiveFeedback.validationDetail;

    const deterministic: Record<string, MeasureChunkChoice> = {};
    const questions: Record<string, SystemOneChoiceQuestion> = {};
    const bindings: {
      readonly questionKey: string;
      readonly eventId: string;
      readonly kind: 'absolute' | 'relative';
      readonly optionToValue: ReadonlyMap<string, number>;
    }[] = [];
    const usedKeys = new Set<string>();

    request.attacks.forEach((attack, index) => {
      if (attack.mode === 'deterministic') {
        if (attack.deterministicMidi !== undefined) {
          deterministic[attack.eventId] = { kind: 'absolute', value: attack.deterministicMidi };
        }
        return;
      }

      const staff = cleanLabel(attack.staffLabel);
      const harmony = attack.intervalOffsets.length ? ` with harmony offsets [${attack.intervalOffsets.join(', ')}]` : '';

      if (attack.mode === 'absolute') {
        const candidates = buildChoiceCandidates({
          eventId: attack.eventId,
          staffId: attack.staffId,
          staffLabel: attack.staffLabel,
          voiceIndex: attack.voiceIndex,
          measureNumber: attack.measureNumber,
          direction: attack.direction,
          prevMainMidi: null,
          liveLo: attack.backwardLo,
          liveHi: attack.backwardHi,
          intervalOffsets: attack.intervalOffsets,
        });
        if (candidates.length === 1) {
          deterministic[attack.eventId] = { kind: 'absolute', value: candidates[0] };
          return;
        }
        const key = questionKeyFor(attack.eventId, index, usedKeys);
        const criteria: Record<string, string> = {};
        const optionToValue = new Map<string, number>();
        for (const midi of candidates) {
          const optionKey = String(midi);
          criteria[optionKey] = `${midiToPitchName(midi)} (MIDI ${midi})`;
          optionToValue.set(optionKey, midi);
        }
        questions[key] = {
          type: 'choice',
          instructions: `Choose the opening MIDI pitch for ${staff} voice ${attack.voiceIndex + 1} at onset ${attack.onsetRational} (${attack.direction}${harmony}).`,
          criteria,
        };
        bindings.push({ questionKey: key, eventId: attack.eventId, kind: 'absolute', optionToValue });
        return;
      }

      const steps = buildRelativeStepCandidates(attack);
      if (steps.length === 1) {
        deterministic[attack.eventId] = { kind: 'relative', value: steps[0] };
        return;
      }
      const key = questionKeyFor(attack.eventId, index, usedKeys);
      const criteria: Record<string, string> = {};
      const optionToValue = new Map<string, number>();
      for (const step of steps) {
        const optionKey = step > 0 ? `+${step}` : String(step);
        const mag = Math.abs(step);
        const intervalName = INTERVAL_NAMES[mag] ?? `${mag} semitones`;
        const dirWord = step > 0 ? 'up' : 'down';
        const preview = attack.prevMainMidi !== null ? ` -> ${midiToPitchName(attack.prevMainMidi + step)}` : '';
        criteria[optionKey] = `${optionKey} semitones (${intervalName} ${dirWord}${preview})`;
        optionToValue.set(optionKey, step);
      }
      const anchor = attack.prevMainMidi !== null
        ? `from ${midiToPitchName(attack.prevMainMidi)} (MIDI ${attack.prevMainMidi})`
        : 'from the previous note in this measure';
      questions[key] = {
        type: 'choice',
        instructions: `Choose the ${attack.direction} interval step for ${staff} voice ${attack.voiceIndex + 1} at onset ${attack.onsetRational} (${anchor}${harmony}).`,
        criteria,
      };
      bindings.push({ questionKey: key, eventId: attack.eventId, kind: 'relative', optionToValue });
    });

    return {
      payload: {
        model: this.model,
        state,
        questions,
      },
      deterministic,
      bindings,
    };
  }

  async realizeBatch(request: BatchRequest, signal: AbortSignal): Promise<BatchResult> {
    const { payload, deterministic, bindings } = this.buildSystemOneRequest(request);
    const sampling = { temperature: 0, seed: request.attempt };
    if (bindings.length === 0) {
      return {
        pitches: deterministic,
        rawResponse: '{}',
        httpStatus: 200,
        latencyMs: 0,
        promptPayload: '',
        questionCount: 0,
        sampling,
      };
    }
    const { envelope, rawText, httpStatus, latencyMs, body } = await this.postSystemOne(payload, request.measureNumber, request.attempt, signal);
    try {
      const pitches: Record<string, number> = { ...deterministic };
      for (const binding of bindings) {
        const answer = envelope.answers![binding.questionKey];
        if (!answer || typeof answer !== 'object' || typeof answer.choice !== 'string') {
          throw new Error(`System One response is missing a choice answer for "${binding.questionKey}".`);
        }
        const mapped = binding.optionToMidi.get(answer.choice);
        const numeric = mapped ?? Number(answer.choice);
        if (!Number.isInteger(numeric)) {
          throw new Error(`System One choice "${answer.choice}" for "${binding.questionKey}" is not an integer MIDI pitch.`);
        }
        pitches[binding.eventId] = numeric;
      }
      return {
        pitches,
        rawResponse: rawText,
        httpStatus,
        latencyMs,
        promptPayload: body,
        questionCount: bindings.length,
        sampling,
      };
    } catch (error) {
      throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${request.measureNumber}: ${error instanceof Error ? error.message : String(error)}`), {
        failureCode: 'parse-error' as EvalFailureCode,
        httpStatus,
        latencyMs,
        promptPayload: body,
        rawResponse: rawText,
        sampling,
      });
    }
  }

  async realizeMeasureChunk(request: MeasureChunkRequest, signal: AbortSignal): Promise<MeasureChunkResult> {
    const { payload, deterministic, bindings } = this.buildMeasureSystemOneRequest(request);
    const sampling = { temperature: 0, seed: request.attempt };
    if (bindings.length === 0) {
      return {
        choices: deterministic,
        rawResponse: '{}',
        httpStatus: 200,
        latencyMs: 0,
        promptPayload: '',
        questionCount: 0,
        sampling,
      };
    }
    const { envelope, rawText, httpStatus, latencyMs, body } = await this.postSystemOne(payload, request.measureNumber, request.attempt, signal);
    try {
      const choices: Record<string, MeasureChunkChoice> = { ...deterministic };
      for (const binding of bindings) {
        const answer = envelope.answers![binding.questionKey];
        if (!answer || typeof answer !== 'object' || typeof answer.choice !== 'string') {
          throw new Error(`System One response is missing a choice answer for "${binding.questionKey}".`);
        }
        const mapped = binding.optionToValue.get(answer.choice);
        const numeric = mapped ?? Number(answer.choice);
        if (!Number.isInteger(numeric)) {
          throw new Error(`System One choice "${answer.choice}" for "${binding.questionKey}" is not an integer.`);
        }
        choices[binding.eventId] = { kind: binding.kind, value: numeric };
      }
      return {
        choices,
        rawResponse: rawText,
        httpStatus,
        latencyMs,
        promptPayload: body,
        questionCount: bindings.length,
        sampling,
      };
    } catch (error) {
      throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${request.measureNumber}: ${error instanceof Error ? error.message : String(error)}`), {
        failureCode: 'parse-error' as EvalFailureCode,
        httpStatus,
        latencyMs,
        promptPayload: body,
        rawResponse: rawText,
        sampling,
      });
    }
  }
}

export interface RealizationProgress {
  readonly runId: string;
  readonly batchIndex: number;
  readonly totalBatches: number;
  readonly measureNumber: string;
  readonly attempt: number;
}

export interface RealizeSessionOptions {
  readonly runId: string;
  readonly signal: AbortSignal;
  readonly evalRecorder?: EvalRecorder;
  readonly onProgress?: (progress: RealizationProgress) => void;
  readonly now?: () => string;
}

interface MeasureChunk {
  readonly measureNumber: string;
  readonly batches: readonly OnsetBatch[];
}

function groupBatchesIntoMeasureChunks(batches: readonly OnsetBatch[], maxQuestions = MAX_MEASURE_QUESTIONS): MeasureChunk[] {
  const chunks: MeasureChunk[] = [];
  let current: OnsetBatch[] = [];
  let currentMeasure = '';
  let currentStep: number | undefined;
  let currentAttacks = 0;

  for (const batch of batches) {
    const batchAttacks = batch.attacks.length;
    const measureChanged = current.length > 0 && (batch.stepIndex !== currentStep || batch.measureNumber !== currentMeasure);
    const wouldOverflow = current.length > 0 && currentAttacks + batchAttacks > maxQuestions;
    if (measureChanged || wouldOverflow) {
      chunks.push({ measureNumber: currentMeasure, batches: current });
      current = [];
      currentAttacks = 0;
    }
    current.push(batch);
    currentMeasure = batch.measureNumber;
    currentStep = batch.stepIndex;
    currentAttacks += batchAttacks;
  }
  if (current.length > 0) {
    chunks.push({ measureNumber: currentMeasure, batches: current });
  }
  return chunks;
}

function voiceKey(staffId: string, voiceIndex: number): string {
  return `${staffId}:${voiceIndex}`;
}

function buildMeasureChunkAttacks(
  chunk: MeasureChunk,
  lastMainByVoice: ReadonlyMap<string, number>,
): MeasureChunkAttack[] {
  const seenVoiceInChunk = new Set<string>();
  const attacks: MeasureChunkAttack[] = [];
  for (const batch of chunk.batches) {
    for (const attack of batch.attacks) {
      const key = voiceKey(attack.staffId, attack.voiceIndex);
      const hasPriorOutside = lastMainByVoice.has(key);
      const hasPriorInside = seenVoiceInChunk.has(key);
      const prevMainMidi = !hasPriorInside && hasPriorOutside ? lastMainByVoice.get(key)! : null;
      let mode: MeasureChunkAttack['mode'];
      let deterministicMidi: number | undefined;
      if (!hasPriorOutside && !hasPriorInside) {
        if (attack.backwardLo === attack.backwardHi) {
          mode = 'deterministic';
          deterministicMidi = attack.backwardLo;
        } else {
          mode = 'absolute';
        }
      } else if (attack.direction === 'same') {
        mode = 'deterministic';
        if (prevMainMidi !== null) deterministicMidi = prevMainMidi;
      } else {
        mode = 'relative';
      }
      seenVoiceInChunk.add(key);
      attacks.push({
        eventId: attack.eventId,
        staffId: attack.staffId,
        staffLabel: attack.staffLabel,
        voiceIndex: attack.voiceIndex,
        measureNumber: attack.measureNumber,
        onsetRational: attack.onsetKey,
        direction: attack.direction,
        intervalOffsets: attack.intervalOffsets,
        backwardLo: attack.backwardLo,
        backwardHi: attack.backwardHi,
        prevMainMidi,
        mode,
        ...(deterministicMidi !== undefined ? { deterministicMidi } : {}),
      });
    }
  }
  return attacks;
}

/**
 * Walks the score using the selected provider and strategy, handling
 * deterministic shortcuts, retries with corrective feedback, cancellation,
 * tie propagation, eval recording, and performance telemetry.
 */
export async function realizeScoreWithProvider(
  plan: RoadPreparationPlan,
  config: RealizationConfig,
  provider: RealizationProvider,
  options: RealizeSessionOptions,
): Promise<{
  readonly overlay: RealizationOverlay;
  readonly notices: readonly string[];
  readonly metrics: RealizationMetrics;
}> {
  const { runId, signal, evalRecorder, onProgress } = options;
  const now = options.now ?? (() => new Date().toISOString());
  const strategy: RealizationStrategy = config.strategy ?? 'onset-local';
  const runStartedAt = Date.now();
  const timestamp = now();

  if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
  if (provider.preflight) await provider.preflight(signal);
  if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');

  const overlay = new Map<string, number>();
  const lastMainByVoice = new Map<string, number>();
  const history: HistoryEntry[] = [];
  const resolvedPerformance: ResolvedPerformanceEntry[] = [];

  const firstMeasureNumber = plan.batches[0]?.measureNumber ?? '1';
  let firstMeasureReadyMs: number | null = null;
  let requestCount = 0;
  let questionCount = 0;
  let retryCount = 0;
  let clampedCount = 0;
  let totalPayloadBytes = 0;
  let totalRequestLatencyMs = 0;

  const markBatchResolved = (batch: OnsetBatch, isLastInFirstMeasure: boolean): void => {
    if (firstMeasureReadyMs === null && (batch.measureNumber !== firstMeasureNumber || isLastInFirstMeasure)) {
      firstMeasureReadyMs = Date.now() - runStartedAt;
    }
  };

  if (strategy === 'measure-full-relative' && provider instanceof OllamaProvider) {
    const chunks = groupBatchesIntoMeasureChunks(plan.batches);
    for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
      if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
      const chunk = chunks[chunkIndex];
      const chunkAttacks = buildMeasureChunkAttacks(chunk, lastMainByVoice);
      const firstBatch = chunk.batches[0];
      const lastBatch = chunk.batches[chunk.batches.length - 1];
      const needsModel = chunkAttacks.some(attack => attack.mode !== 'deterministic');

      let choices: Readonly<Record<string, MeasureChunkChoice>> = {};
      if (needsModel) {
        const lookahead = buildLookahead(lastBatch, plan.voiceDirections);
        const currentlySounding = buildSoundingContext(plan.composition, resolvedPerformance, firstBatch.onset);
        const measurePitchedNotes = buildMeasurePitchedContext(plan.composition, chunk.measureNumber);
        const performanceSnapshot = snapshotResolvedPerformance(resolvedPerformance);

        let resolvedChoices: Readonly<Record<string, MeasureChunkChoice>> | undefined;
        let correctiveFeedback: { rawResponse: string; validationDetail: string } | undefined;
        let lastError = 'Unknown realization failure.';

        for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
          if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
          if (attempt > 1) retryCount++;
          onProgress?.({ runId, batchIndex: firstBatch.batchIndex, totalBatches: plan.totalOnsets, measureNumber: chunk.measureNumber, attempt });
          const retryNonce = `${now()}#${attempt}`;
          const request: MeasureChunkRequest = {
            runId,
            chunkIndex,
            totalChunks: chunks.length,
            measureNumber: chunk.measureNumber,
            onsetRational: firstBatch.onsetKey,
            attacks: chunkAttacks,
            compositionParts: plan.composition.parts,
            currentlySounding,
            measurePitchedNotes,
            resolvedPerformance: performanceSnapshot,
            lookahead,
            ...(config.styleText.trim() ? { styleText: config.styleText.trim() } : {}),
            attempt,
            retryNonce,
            ...(attempt === 2 && correctiveFeedback ? { correctiveFeedback } : {}),
          };

          try {
            const result = await provider.realizeMeasureChunk(request, signal);
            if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
            if (result.questionCount > 0) {
              requestCount++;
              questionCount += result.questionCount;
              totalPayloadBytes += result.promptPayload.length;
              totalRequestLatencyMs += result.latencyMs;
            }
            // Verify every non-deterministic attack has a choice.
            const missing = chunkAttacks.find(attack => attack.mode !== 'deterministic' && !Object.prototype.hasOwnProperty.call(result.choices, attack.eventId));
            if (missing) {
              lastError = `Missing choice for event ${missing.eventId} (${missing.staffLabel}, bar ${missing.measureNumber}).`;
              correctiveFeedback = { rawResponse: result.rawResponse, validationDetail: lastError };
              if (evalRecorder) {
                evalRecorder.record({
                  schemaVersion: 1,
                  category: 'model',
                  runId,
                  timestamp: now(),
                  provider: 'ollama',
                  model: config.model,
                  batchIndex: firstBatch.batchIndex,
                  measureNumber: chunk.measureNumber,
                  onsetRational: firstBatch.onsetKey,
                  attempt,
                  retryNonce,
                  sampling: result.sampling,
                  constraints: chunkAttacks.map(a => ({
                    eventId: a.eventId,
                    direction: a.direction,
                    liveLo: a.backwardLo,
                    liveHi: a.backwardHi,
                    intervalOffsets: a.intervalOffsets,
                  })),
                  promptPayload: result.promptPayload,
                  rawResponse: result.rawResponse,
                  httpStatus: result.httpStatus,
                  latencyMs: result.latencyMs,
                  failureCode: 'missing-event',
                  validationDetail: lastError,
                });
              }
              continue;
            }
            resolvedChoices = result.choices;
            break;
          } catch (error) {
            if (signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) throw error;
            const tagged = error as Error & {
              failureCode?: EvalFailureCode;
              httpStatus?: number | null;
              latencyMs?: number;
              promptPayload?: string;
              rawResponse?: string;
              sampling?: { temperature: number; seed: number };
            };
            const failureCode: EvalFailureCode = tagged.failureCode ?? 'parse-error';
            lastError = tagged.message || String(error);
            if (tagged.promptPayload) {
              requestCount++;
              totalPayloadBytes += tagged.promptPayload.length;
              totalRequestLatencyMs += tagged.latencyMs ?? 0;
            }
            if (evalRecorder) {
              evalRecorder.record({
                schemaVersion: 1,
                category: failureCode === 'parse-error' ? 'model' : 'transport',
                runId,
                timestamp: now(),
                provider: 'ollama',
                model: config.model,
                batchIndex: firstBatch.batchIndex,
                measureNumber: chunk.measureNumber,
                onsetRational: firstBatch.onsetKey,
                attempt,
                retryNonce,
                sampling: tagged.sampling ?? { temperature: 0, seed: attempt },
                constraints: chunkAttacks.map(a => ({
                  eventId: a.eventId,
                  direction: a.direction,
                  liveLo: a.backwardLo,
                  liveHi: a.backwardHi,
                  intervalOffsets: a.intervalOffsets,
                })),
                promptPayload: tagged.promptPayload ?? '',
                rawResponse: tagged.rawResponse ?? '',
                httpStatus: tagged.httpStatus ?? null,
                latencyMs: tagged.latencyMs ?? 0,
                failureCode,
                validationDetail: lastError,
              });
            }
            if (error instanceof RealizationFailureError && error.causeKind === 'cors-or-network') throw error;
            correctiveFeedback = tagged.rawResponse ? { rawResponse: tagged.rawResponse, validationDetail: lastError } : undefined;
          }
        }

        if (!resolvedChoices) {
          throw new RealizationFailureError(
            `Realization failed at bar ${chunk.measureNumber} (onset ${firstBatch.onsetKey}) after ${MAX_RETRIES} attempts: ${lastError}`,
            'retries-exhausted',
            chunk.measureNumber,
          );
        }
        choices = resolvedChoices;
      }

      // Accumulate exact MIDI pitches chronologically across every onset in this measure chunk.
      for (const batch of chunk.batches) {
        const targets = computeBatchTargets(batch, lastMainByVoice);
        const pitches: Record<string, number> = {};
        for (const target of targets) {
          if (target.liveLo === target.liveHi) {
            pitches[target.eventId] = target.liveLo;
            continue;
          }
          const choice = choices[target.eventId];
          let rawMidi: number;
          if (!choice) {
            rawMidi = Math.round((target.liveLo + target.liveHi) / 2);
          } else if (choice.kind === 'absolute' || target.prevMainMidi === null) {
            rawMidi = choice.value;
          } else {
            rawMidi = target.prevMainMidi + choice.value;
          }
          const clampedMidi = Math.max(target.liveLo, Math.min(target.liveHi, rawMidi));
          if (clampedMidi !== rawMidi) clampedCount++;
          pitches[target.eventId] = clampedMidi;
        }
        const check = validateBatchPitches(targets, pitches);
        if (!check.ok) {
          throw new RealizationFailureError(
            `Realization failed at bar ${batch.measureNumber} (onset ${batch.onsetKey}): ${check.detail}`,
            'retries-exhausted',
            batch.measureNumber,
          );
        }
        applyResolvedBatch(batch, check.resolved, overlay, lastMainByVoice, plan.tieChains, history, resolvedPerformance);
        const nextBatch = plan.batches[batch.batchIndex + 1];
        markBatchResolved(batch, !nextBatch || nextBatch.measureNumber !== firstMeasureNumber);
        onProgress?.({ runId, batchIndex: batch.batchIndex + 1, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt: 1 });
      }
    }
  } else {
    for (const batch of plan.batches) {
      if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
      const targets = computeBatchTargets(batch, lastMainByVoice);

      // Shortcut: if every target has a single forced MIDI pitch (e.g. `same` continuation), no provider call is needed.
      if (targets.every(target => target.liveLo === target.liveHi)) {
        const forced = new Map<string, number>(targets.map(target => [target.eventId, target.liveLo]));
        applyResolvedBatch(batch, forced, overlay, lastMainByVoice, plan.tieChains, history, resolvedPerformance);
        const nextBatch = plan.batches[batch.batchIndex + 1];
        markBatchResolved(batch, !nextBatch || nextBatch.measureNumber !== firstMeasureNumber);
        onProgress?.({ runId, batchIndex: batch.batchIndex + 1, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt: 1 });
        continue;
      }

      const lookahead = buildLookahead(batch, plan.voiceDirections);
      const useFullContext = strategy === 'onset-full-context';
      const currentlySounding = useFullContext
        ? buildSoundingContext(plan.composition, resolvedPerformance, batch.onset)
        : undefined;
      const measurePitchedNotes = useFullContext
        ? buildMeasurePitchedContext(plan.composition, batch.measureNumber)
        : undefined;
      const performanceSnapshot = useFullContext
        ? snapshotResolvedPerformance(resolvedPerformance)
        : undefined;

      let resolved: ReadonlyMap<string, number> | undefined;
      let correctiveFeedback: { rawResponse: string; validationDetail: string } | undefined;
      let lastError = 'Unknown realization failure.';

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
        if (attempt > 1) retryCount++;
        onProgress?.({ runId, batchIndex: batch.batchIndex, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt });
        const retryNonce = `${now()}#${attempt}`;
        const request: BatchRequest = {
          runId,
          batchIndex: batch.batchIndex,
          totalBatches: plan.totalOnsets,
          measureNumber: batch.measureNumber,
          onsetRational: batch.onsetKey,
          targets,
          simultaneousPitched: batch.simultaneousPitched,
          recentHistory: [...history],
          lookahead,
          strategy,
          ...(useFullContext ? {
            compositionParts: plan.composition.parts,
            currentlySounding,
            measurePitchedNotes,
            resolvedPerformance: performanceSnapshot,
          } : {}),
          ...(config.styleText.trim() ? { styleText: config.styleText.trim() } : {}),
          attempt,
          retryNonce,
          ...(attempt === 2 && correctiveFeedback ? { correctiveFeedback } : {}),
        };

        try {
          const result = await provider.realizeBatch(request, signal);
          if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
          if (provider.id === 'ollama') {
            if ((result.questionCount ?? targets.length) > 0) {
              requestCount++;
              questionCount += result.questionCount ?? targets.length;
              totalPayloadBytes += (result.promptPayload ?? '').length;
              totalRequestLatencyMs += result.latencyMs;
            }
          }
          const check = validateBatchPitches(targets, result.pitches);
          if (check.ok) {
            resolved = check.resolved;
            break;
          }
          lastError = check.detail;
          correctiveFeedback = { rawResponse: result.rawResponse, validationDetail: check.detail };
          if (provider.id === 'ollama' && evalRecorder) {
            evalRecorder.record({
              schemaVersion: 1,
              category: 'model',
              runId,
              timestamp: now(),
              provider: 'ollama',
              model: config.model,
              batchIndex: batch.batchIndex,
              measureNumber: batch.measureNumber,
              onsetRational: batch.onsetKey,
              attempt,
              retryNonce,
              sampling: result.sampling ?? { temperature: attempt >= 3 ? 0.4 : 0.2, seed: attempt },
              constraints: targets.map(t => ({
                eventId: t.eventId,
                direction: t.direction,
                liveLo: t.liveLo,
                liveHi: t.liveHi,
                intervalOffsets: t.intervalOffsets,
              })),
              promptPayload: result.promptPayload ?? '',
              rawResponse: result.rawResponse,
              httpStatus: result.httpStatus,
              latencyMs: result.latencyMs,
              failureCode: check.failureCode,
              validationDetail: check.detail,
            });
          }
        } catch (error) {
          if (signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) throw error;
          const tagged = error as Error & {
            failureCode?: EvalFailureCode;
            httpStatus?: number | null;
            latencyMs?: number;
            promptPayload?: string;
            rawResponse?: string;
            sampling?: { temperature: number; seed: number };
          };
          const failureCode: EvalFailureCode = tagged.failureCode ?? 'parse-error';
          lastError = tagged.message || String(error);
          if (provider.id === 'ollama' && tagged.promptPayload) {
            requestCount++;
            totalPayloadBytes += tagged.promptPayload.length;
            totalRequestLatencyMs += tagged.latencyMs ?? 0;
          }
          if (provider.id === 'ollama' && evalRecorder) {
            evalRecorder.record({
              schemaVersion: 1,
              category: failureCode === 'parse-error' ? 'model' : 'transport',
              runId,
              timestamp: now(),
              provider: 'ollama',
              model: config.model,
              batchIndex: batch.batchIndex,
              measureNumber: batch.measureNumber,
              onsetRational: batch.onsetKey,
              attempt,
              retryNonce,
              sampling: tagged.sampling ?? { temperature: attempt >= 3 ? 0.4 : 0.2, seed: attempt },
              constraints: targets.map(t => ({
                eventId: t.eventId,
                direction: t.direction,
                liveLo: t.liveLo,
                liveHi: t.liveHi,
                intervalOffsets: t.intervalOffsets,
              })),
              promptPayload: tagged.promptPayload ?? '',
              rawResponse: tagged.rawResponse ?? '',
              httpStatus: tagged.httpStatus ?? null,
              latencyMs: tagged.latencyMs ?? 0,
              failureCode,
              validationDetail: lastError,
            });
          }
          if (error instanceof RealizationFailureError && error.causeKind === 'cors-or-network') throw error;
          correctiveFeedback = tagged.rawResponse ? { rawResponse: tagged.rawResponse, validationDetail: lastError } : undefined;
        }
      }

      if (!resolved) {
        throw new RealizationFailureError(
          `Realization failed at bar ${batch.measureNumber} (onset ${batch.onsetKey}) after ${MAX_RETRIES} attempts: ${lastError}`,
          'retries-exhausted',
          batch.measureNumber,
        );
      }

      applyResolvedBatch(batch, resolved, overlay, lastMainByVoice, plan.tieChains, history, resolvedPerformance);
      const nextBatch = plan.batches[batch.batchIndex + 1];
      markBatchResolved(batch, !nextBatch || nextBatch.measureNumber !== firstMeasureNumber);
      onProgress?.({ runId, batchIndex: batch.batchIndex + 1, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt: 1 });
    }
  }

  const totalDurationMs = Date.now() - runStartedAt;
  const metrics: RealizationMetrics = {
    runId,
    timestamp,
    provider: provider.id,
    model: provider.id === 'ollama' ? config.model : 'built-in-mock',
    strategy,
    totalDurationMs,
    firstMeasureReadyMs: firstMeasureReadyMs ?? totalDurationMs,
    requestCount,
    questionCount,
    retryCount,
    clampedCount,
    totalPayloadBytes,
    avgRequestMs: requestCount > 0 ? Math.round(totalRequestLatencyMs / requestCount) : 0,
    avgPayloadBytes: requestCount > 0 ? Math.round(totalPayloadBytes / requestCount) : 0,
    resolvedEventCount: resolvedPerformance.length,
  };

  return { overlay, notices: plan.notices, metrics };
}
