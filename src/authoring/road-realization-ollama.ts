import {
  applyResolvedBatch,
  buildLookahead,
  computeBatchTargets,
  midiToPitchName,
  validateBatchPitches,
} from './road-realization-engine.js';
import type {
  BatchRequest,
  BatchResult,
  HistoryEntry,
  RealizationConfig,
  RealizationOverlay,
  RealizationProvider,
  RoadPreparationPlan,
} from './road-realization-engine.js';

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
    const state: Record<string, unknown> = {
      task: 'Choose musical MIDI pitches for Three Roads notation at the current chronological onset, considering melodic contour, simultaneous pitched harmonies, recent voice history, and upcoming lookahead.',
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

  async realizeBatch(request: BatchRequest, signal: AbortSignal): Promise<BatchResult> {
    const url = `${this.origin}/v1/systemone`;
    const { payload, deterministic, bindings } = this.buildSystemOneRequest(request);
    const sampling = { temperature: 0, seed: request.attempt };
    if (bindings.length === 0) {
      return {
        pitches: deterministic,
        rawResponse: '{}',
        httpStatus: 200,
        latencyMs: 0,
        promptPayload: '',
        sampling,
      };
    }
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
        throw Object.assign(new Error(`Ollama timed out on bar ${request.measureNumber} after ${this.batchTimeoutMs} ms.`), {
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
      throw Object.assign(new Error(`Ollama returned HTTP ${response.status} on bar ${request.measureNumber}.`), {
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
      const pitches: Record<string, number> = { ...deterministic };
      for (const binding of bindings) {
        const answer = envelope.answers[binding.questionKey];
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
        httpStatus: response.status,
        latencyMs,
        promptPayload: body,
        sampling,
      };
    } catch (error) {
      throw Object.assign(new Error(`Invalid JSON from Ollama on bar ${request.measureNumber}: ${error instanceof Error ? error.message : String(error)}`), {
        failureCode: 'parse-error' as EvalFailureCode,
        httpStatus: response.status,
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

/**
 * Walks chronological onset batches using the selected provider, handling
 * deterministic `same`-only shortcuts, retries with corrective feedback,
 * cancellation, tie propagation, and eval recording.
 */
export async function realizeScoreWithProvider(
  plan: RoadPreparationPlan,
  config: RealizationConfig,
  provider: RealizationProvider,
  options: RealizeSessionOptions,
): Promise<{ readonly overlay: RealizationOverlay; readonly notices: readonly string[] }> {
  const { runId, signal, evalRecorder, onProgress } = options;
  const now = options.now ?? (() => new Date().toISOString());

  if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
  if (provider.preflight) await provider.preflight(signal);
  if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');

  const overlay = new Map<string, number>();
  const lastMainByVoice = new Map<string, number>();
  const history: HistoryEntry[] = [];

  for (const batch of plan.batches) {
    if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
    const targets = computeBatchTargets(batch, lastMainByVoice);

    // Shortcut: if every target has a single forced MIDI pitch (e.g. `same` continuation), no provider call is needed.
    if (targets.every(target => target.liveLo === target.liveHi)) {
      const forced = new Map<string, number>(targets.map(target => [target.eventId, target.liveLo]));
      applyResolvedBatch(batch, forced, overlay, lastMainByVoice, plan.tieChains, history);
      onProgress?.({ runId, batchIndex: batch.batchIndex + 1, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt: 1 });
      continue;
    }

    const lookahead = buildLookahead(batch, plan.voiceDirections);
    let resolved: ReadonlyMap<string, number> | undefined;
    let correctiveFeedback: { rawResponse: string; validationDetail: string } | undefined;
    let lastError = 'Unknown realization failure.';

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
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
        ...(config.styleText.trim() ? { styleText: config.styleText.trim() } : {}),
        attempt,
        retryNonce,
        ...(attempt === 2 && correctiveFeedback ? { correctiveFeedback } : {}),
      };

      try {
        const result = await provider.realizeBatch(request, signal);
        if (signal.aborted) throw new DOMException('Preparation cancelled.', 'AbortError');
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

    applyResolvedBatch(batch, resolved, overlay, lastMainByVoice, plan.tieChains, history);
    onProgress?.({ runId, batchIndex: batch.batchIndex + 1, totalBatches: plan.totalOnsets, measureNumber: batch.measureNumber, attempt: 1 });
  }

  return { overlay, notices: plan.notices };
}
