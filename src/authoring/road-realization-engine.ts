import { add, compare, formatRational, harmonyIntervalOffset, meterTime, rational, validateScore } from '../model/index.js';
import type { MusicEvent, PitchDirection, Rational, Score } from '../model/types.js';
import { expandScorePlaybackOrder, pitchToMidi, realizationStepKey } from './playback-plan.js';

export interface StaffRange {
  readonly minMidi: number;
  readonly maxMidi: number;
}

export const DEFAULT_STAFF_RANGE: StaffRange = Object.freeze({ minMidi: 36, maxMidi: 72 }); // C2–C5
export const SOFT_HEADSPACE_SEMITONES = 3;
export const HISTORY_WINDOW = 16;
export const LOOKAHEAD_WINDOW = 8;
export const RESOLVED_PERFORMANCE_WINDOW = 48;

export type RealizationStrategy =
  | 'onset-local'
  | 'onset-full-context'
  | 'measure-full-relative';

export const DEFAULT_REALIZATION_STRATEGY: RealizationStrategy = 'measure-full-relative';

export interface RealizationStrategyInfo {
  readonly id: RealizationStrategy;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
}

export const REALIZATION_STRATEGIES: readonly RealizationStrategyInfo[] = Object.freeze([
  {
    id: 'measure-full-relative',
    label: 'Measure-batched relative steps + full composition',
    shortLabel: 'Measure-batched',
    description: 'Sends one /v1/systemone request per measure with relative interval choices and full-composition + resolved-performance state.',
  },
  {
    id: 'onset-full-context',
    label: 'Onset-by-onset + full composition state',
    shortLabel: 'Onset + full state',
    description: 'Sends one /v1/systemone request per onset with absolute MIDI choices, full-composition parts, sustained notes, and resolved performance.',
  },
  {
    id: 'onset-local',
    label: 'Onset-by-onset (baseline, active view)',
    shortLabel: 'Onset baseline',
    description: 'Original baseline: one /v1/systemone request per onset with absolute MIDI choices and only the active Listen view.',
  },
]);

export function strategyInfoOf(strategy: RealizationStrategy): RealizationStrategyInfo {
  return REALIZATION_STRATEGIES.find(item => item.id === strategy) ?? REALIZATION_STRATEGIES[0];
}

export interface RealizationConfig {
  readonly provider: 'mock' | 'ollama';
  readonly baseUrl: string;
  readonly model: string;
  readonly styleText: string;
  readonly staffRanges: ReadonlyMap<string, StaffRange>;
  readonly strategy?: RealizationStrategy;
}

export type RealizationOverlay = ReadonlyMap<string, number>;

export interface CompositionPartSummary {
  readonly staffId: string;
  readonly staffLabel: string;
  readonly notation: string;
  readonly clef?: string;
}

export interface PitchedNoteSpan {
  readonly staffId: string;
  readonly staffLabel: string;
  readonly measureNumber: string;
  readonly onset: Rational;
  readonly end: Rational;
  readonly onsetKey: string;
  readonly midiPitches: readonly number[];
}

export interface CompositionContext {
  readonly parts: readonly CompositionPartSummary[];
  readonly pitchedSpans: readonly PitchedNoteSpan[];
}

export interface SoundingNoteContext {
  readonly source: 'pitched' | 'road-resolved';
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex?: number;
  readonly midiPitches: readonly number[];
  readonly pitchNames: readonly string[];
}

export interface MeasurePitchedNote {
  readonly staffId: string;
  readonly staffLabel: string;
  readonly onsetRational: string;
  readonly midiPitches: readonly number[];
  readonly pitchNames: readonly string[];
}

export interface ResolvedPerformanceEntry {
  readonly eventId: string;
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex: number;
  readonly measureNumber: string;
  readonly onset: Rational;
  readonly end: Rational;
  readonly onsetRational: string;
  readonly mainMidi: number;
  readonly pitchName: string;
  readonly harmonyMidis: readonly number[];
}

export interface ResolvedPerformanceSnapshot {
  readonly eventId: string;
  readonly staff: string;
  readonly voice: number;
  readonly measure: string;
  readonly onset: string;
  readonly mainMidi: number;
  readonly pitchName: string;
  readonly harmonyMidis?: readonly number[];
}

export interface BatchTarget {
  readonly eventId: string;
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex: number;
  readonly measureNumber: string;
  readonly direction: PitchDirection;
  readonly prevMainMidi: number | null;
  readonly liveLo: number;
  readonly liveHi: number;
  readonly intervalOffsets: readonly number[];
}

export interface FixedPitchContext {
  readonly staffId: string;
  readonly staffLabel: string;
  readonly midiPitches: readonly number[];
}

export interface HistoryEntry {
  readonly onsetRational: string;
  readonly notes: readonly { readonly staffId: string; readonly voiceIndex: number; readonly mainMidi: number }[];
}

export interface LookaheadEntry {
  readonly staffId: string;
  readonly voiceIndex: number;
  readonly directions: readonly PitchDirection[];
}

export interface PlannedAttack {
  readonly eventId: string;
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex: number;
  readonly measureNumber: string;
  readonly onset: Rational;
  readonly end: Rational;
  readonly onsetKey: string;
  readonly direction: PitchDirection;
  readonly intervalOffsets: readonly number[];
  readonly backwardLo: number;
  readonly backwardHi: number;
  readonly voiceAttackIndex: number;
}

export interface OnsetBatch {
  readonly batchIndex: number;
  readonly stepIndex?: number;
  readonly onset: Rational;
  readonly onsetKey: string;
  readonly measureNumber: string;
  readonly attacks: readonly PlannedAttack[];
  readonly simultaneousPitched: readonly FixedPitchContext[];
}

export interface RoadPreparationPlan {
  readonly batches: readonly OnsetBatch[];
  readonly tieChains: ReadonlyMap<string, readonly string[]>;
  readonly voiceDirections: ReadonlyMap<string, readonly PitchDirection[]>;
  readonly notices: readonly string[];
  readonly totalOnsets: number;
  readonly composition: CompositionContext;
}

export interface BatchRequest {
  readonly runId: string;
  readonly batchIndex: number;
  readonly totalBatches: number;
  readonly measureNumber: string;
  readonly onsetRational: string;
  readonly targets: readonly BatchTarget[];
  readonly simultaneousPitched: readonly FixedPitchContext[];
  readonly recentHistory: readonly HistoryEntry[];
  readonly lookahead: readonly LookaheadEntry[];
  readonly strategy?: RealizationStrategy;
  readonly compositionParts?: readonly CompositionPartSummary[];
  readonly currentlySounding?: readonly SoundingNoteContext[];
  readonly measurePitchedNotes?: readonly MeasurePitchedNote[];
  readonly resolvedPerformance?: readonly ResolvedPerformanceSnapshot[];
  readonly styleText?: string;
  readonly attempt: number;
  readonly retryNonce: string;
  readonly correctiveFeedback?: { readonly rawResponse: string; readonly validationDetail: string };
}

export interface BatchResult {
  readonly pitches: Readonly<Record<string, number>>;
  readonly rawResponse: string;
  readonly httpStatus: number | null;
  readonly latencyMs: number;
  readonly promptPayload?: string;
  readonly questionCount?: number;
  readonly sampling?: { readonly temperature: number; readonly seed: number };
}

export interface RealizationMetrics {
  readonly runId: string;
  readonly timestamp: string;
  readonly provider: 'mock' | 'ollama';
  readonly model: string;
  readonly strategy: RealizationStrategy;
  readonly totalDurationMs: number;
  readonly firstMeasureReadyMs: number;
  readonly requestCount: number;
  readonly questionCount: number;
  readonly retryCount: number;
  readonly clampedCount: number;
  readonly totalPayloadBytes: number;
  readonly avgRequestMs: number;
  readonly avgPayloadBytes: number;
  readonly resolvedEventCount: number;
}

export interface RealizationRunRecord {
  readonly id: string;
  readonly partId: string;
  readonly partLabel: string;
  readonly metrics: RealizationMetrics;
  readonly overlay: RealizationOverlay;
  readonly notices: readonly string[];
}

export interface RealizationProvider {
  readonly id: 'mock' | 'ollama';
  preflight?(signal: AbortSignal): Promise<void>;
  realizeBatch(request: BatchRequest, signal: AbortSignal): Promise<BatchResult>;
}

export type ListenState =
  | { readonly kind: 'idle'; readonly needsPrepare: boolean }
  | { readonly kind: 'preparing'; readonly runId: string; readonly batchIndex: number; readonly totalBatches: number; readonly measureNumber: string; readonly attempt: number }
  | { readonly kind: 'failed'; readonly message: string; readonly cause: 'preflight' | 'cors-or-network' | 'retries-exhausted' | 'infeasible'; readonly measureNumber?: string; readonly canSwitchToMock: boolean }
  | { readonly kind: 'rendering'; readonly realizationId: string }
  | { readonly kind: 'ready'; readonly realizationId: string; readonly isEphemeralRoad: boolean }
  | { readonly kind: 'playing'; readonly realizationId: string; readonly isEphemeralRoad: boolean }
  | { readonly kind: 'paused'; readonly realizationId: string; readonly isEphemeralRoad: boolean };

export class InfeasibleRangeError extends Error {
  readonly staffId: string;
  readonly staffLabel: string;
  readonly measureNumber: string;
  constructor(message: string, staffId: string, staffLabel: string, measureNumber: string) {
    super(message);
    this.name = 'InfeasibleRangeError';
    this.staffId = staffId;
    this.staffLabel = staffLabel;
    this.measureNumber = measureNumber;
  }
}

const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

export function midiToPitchName(midi: number): string {
  const clamped = Math.max(0, Math.min(127, Math.round(midi)));
  return `${NOTE_NAMES[clamped % 12]}${Math.floor(clamped / 12) - 1}`;
}

export function validateStaffRange(range: StaffRange): StaffRange {
  if (!Number.isInteger(range.minMidi) || !Number.isInteger(range.maxMidi)
    || range.minMidi < 0 || range.maxMidi > 127 || range.minMidi > range.maxMidi) {
    throw new RangeError(`Staff range must satisfy 0 <= minMidi <= maxMidi <= 127 (got ${range.minMidi}..${range.maxMidi}).`);
  }
  return range;
}

export function scoreHasRoadEvents(score: Score): boolean {
  for (const staff of score.staves) {
    if (staff.notation === 'three-roads') return true;
    for (const measure of staff.measures) {
      for (const voice of measure.voices) {
        if (voice.events.some(event => event.kind === 'road')) return true;
      }
    }
  }
  return false;
}

export function roadStavesOf(score: Score): readonly { readonly id: string; readonly label: string }[] {
  return score.staves
    .filter(staff => staff.notation === 'three-roads'
      || staff.measures.some(measure => measure.voices.some(voice => voice.events.some(event => event.kind === 'road'))))
    .map((staff, index) => ({ id: staff.id, label: staff.label || `3 roads staff ${index + 1}` }));
}

function voiceKey(staffId: string, voiceIndex: number): string {
  return `${staffId}:${voiceIndex}`;
}

function intervalOffsetsOf(event: MusicEvent): readonly number[] {
  const offsets: number[] = [];
  for (const mark of event.markings ?? []) {
    if (mark.kind === 'interval') offsets.push(harmonyIntervalOffset(mark.interval, mark.placement));
  }
  return offsets;
}

interface RawVoiceAttack {
  readonly eventId: string;
  readonly staffId: string;
  readonly staffLabel: string;
  readonly voiceIndex: number;
  readonly measureNumber: string;
  readonly onset: Rational;
  end: Rational;
  readonly onsetKey: string;
  readonly direction: PitchDirection;
  readonly intervalOffsets: readonly number[];
}

function computeMeasureOffsets(score: Score): Rational[] {
  const reference = score.staves[0];
  if (!reference?.measures.length) return [];
  const { sequence } = expandScorePlaybackOrder(score);
  const stepOffsets: Rational[] = [];
  let cursor = rational(0);
  for (const measureIndex of sequence) {
    stepOffsets.push(cursor);
    const measure = reference.measures[measureIndex];
    const length = measure.pickup
      ? measure.voices[0].events.reduce((sum, event) => add(sum, event.time), rational(0))
      : meterTime(measure.meter);
    cursor = add(cursor, length);
  }
  return stepOffsets;
}

/**
 * Extracts read-only part summaries and written pitched note spans across the
 * full composition (skipping non-pitched rhythm/slash staves cleanly).
 */
export function extractCompositionContext(score: Score): CompositionContext {
  const { sequence } = expandScorePlaybackOrder(score);
  const stepOffsets = computeMeasureOffsets(score);
  const parts: CompositionPartSummary[] = [];
  const pitchedSpans: PitchedNoteSpan[] = [];

  score.staves.forEach((staff, staffIndex) => {
    const staffLabel = staff.label || `Staff ${staffIndex + 1}`;
    const notation = staff.notation ?? 'standard';
    parts.push({
      staffId: staff.id,
      staffLabel,
      notation,
      ...(notation === 'standard' && staff.clef ? { clef: staff.clef } : {}),
    });
    sequence.forEach((measureIndex, step) => {
      const measure = staff.measures[measureIndex];
      const barOffset = stepOffsets[step];
      if (!measure || !barOffset) return;
      measure.voices.forEach(voice => {
        for (const event of voice.events) {
          if (event.kind !== 'note' && event.kind !== 'chord') continue;
          const onset = add(barOffset, event.onset);
          const end = add(onset, event.time);
          const midiPitches = [...new Set(event.pitches.map(pitchToMidi))].sort((a, b) => a - b);
          if (!midiPitches.length) continue;
          pitchedSpans.push({
            staffId: staff.id,
            staffLabel,
            measureNumber: measure.number,
            onset,
            end,
            onsetKey: formatRational(onset),
            midiPitches,
          });
        }
      });
    });
  });

  pitchedSpans.sort((a, b) => compare(a.onset, b.onset));
  return { parts, pitchedSpans };
}

function solveBackwardBounds(
  attacks: readonly RawVoiceAttack[],
  rangeMin: number,
  rangeMax: number,
): { ok: true; bounds: readonly { lo: number; hi: number }[] } | { ok: false; failIndex: number; measureNumber: string } {
  const n = attacks.length;
  const lo = new Array<number>(n);
  const hi = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    let maxAbove = 0;
    let minBelow = 0;
    for (const offset of attacks[i].intervalOffsets) {
      if (offset > maxAbove) maxAbove = offset;
      if (offset < minBelow) minBelow = offset;
    }
    lo[i] = Math.max(0, rangeMin - minBelow);
    hi[i] = Math.min(127, rangeMax - maxAbove);
    if (lo[i] > hi[i]) return { ok: false, failIndex: i, measureNumber: attacks[i].measureNumber };
  }
  for (let i = n - 2; i >= 0; i--) {
    const nextDir = attacks[i + 1].direction;
    if (nextDir === 'higher') {
      hi[i] = Math.min(hi[i], hi[i + 1] - 1);
    } else if (nextDir === 'lower') {
      lo[i] = Math.max(lo[i], lo[i + 1] + 1);
    } else {
      lo[i] = Math.max(lo[i], lo[i + 1]);
      hi[i] = Math.min(hi[i], hi[i + 1]);
    }
    if (lo[i] > hi[i]) return { ok: false, failIndex: i, measureNumber: attacks[i].measureNumber };
  }
  return { ok: true, bounds: lo.map((value, i) => ({ lo: value, hi: hi[i] })) };
}

/**
 * Validates the score, computes exact-Rational chronological onset batches
 * over the expanded repeat/navigation playback sequence, and runs the
 * mandatory O(N) backward feasible-range pass per voice.
 */
export function prepareRoadPlan(
  score: Score,
  staffRanges: ReadonlyMap<string, StaffRange> = new Map(),
  fullScore?: Score,
): RoadPreparationPlan {
  const diagnostics = validateScore(score);
  const error = diagnostics.find(item => item.severity === 'error');
  if (error) throw new Error(`Correct the music before listening. ${error.message}`);
  const reference = score.staves[0];
  if (!reference?.measures.length) throw new Error('Write some music before listening.');

  const { sequence } = expandScorePlaybackOrder(score);
  const stepOffsets = computeMeasureOffsets(score);
  const composition = extractCompositionContext(fullScore ?? score);

  const voiceAttacks = new Map<string, RawVoiceAttack[]>();
  const tieChains = new Map<string, string[]>();
  const pitchedByOnset = new Map<string, Map<string, { staffId: string; staffLabel: string; midis: Set<number> }>>();
  const staffLabels = new Map<string, string>();
  const attackByEventId = new Map<string, RawVoiceAttack>();
  const stepByOnsetKey = new Map<string, number>();
  const seenEventIds = new Set<string>();

  score.staves.forEach((staff, staffIndex) => {
    const label = staff.label || `Staff ${staffIndex + 1}`;
    staffLabels.set(staff.id, label);
    const activeTieStart = new Map<number, string>();
    sequence.forEach((measureIndex, step) => {
      const measure = staff.measures[measureIndex];
      const barOffset = stepOffsets[step];
      const jumped = step > 0 && measureIndex !== sequence[step - 1] + 1;
      if (jumped) activeTieStart.clear();
      measure.voices.forEach((voice, voiceIndex) => {
        for (const event of voice.events) {
          if (event.kind === 'rest') continue;
          if (event.kind === 'rhythm' || event.kind === 'slash') {
            throw new Error('Listen needs written pitches or 3 roads notation. Rhythm and slash staves do not have a playback interpretation.');
          }
          const onset = add(barOffset, event.onset);
          const end = add(onset, event.time);
          const onsetKey = formatRational(onset);
          if (!stepByOnsetKey.has(onsetKey)) stepByOnsetKey.set(onsetKey, step);
          if (event.kind === 'note' || event.kind === 'chord') {
            let atOnset = pitchedByOnset.get(onsetKey);
            if (!atOnset) { atOnset = new Map(); pitchedByOnset.set(onsetKey, atOnset); }
            let entry = atOnset.get(staff.id);
            if (!entry) { entry = { staffId: staff.id, staffLabel: label, midis: new Set() }; atOnset.set(staff.id, entry); }
            for (const pitch of event.pitches) entry.midis.add(pitchToMidi(pitch));
            continue;
          }
          if (event.kind === 'road') {
            const stepEventId = seenEventIds.has(event.id) ? realizationStepKey(step, event.id) : event.id;
            seenEventIds.add(event.id);
            if (event.tie === 'continue' || event.tie === 'end') {
              const startId = activeTieStart.get(voiceIndex);
              if (startId) {
                const chain = tieChains.get(startId) ?? [];
                chain.push(stepEventId);
                tieChains.set(startId, chain);
                const startAttack = attackByEventId.get(startId);
                if (startAttack && compare(end, startAttack.end) > 0) startAttack.end = end;
              }
              if (event.tie === 'end') activeTieStart.delete(voiceIndex);
              continue;
            }
            if (event.tie === 'start') {
              activeTieStart.set(voiceIndex, stepEventId);
              tieChains.set(stepEventId, []);
            } else {
              activeTieStart.delete(voiceIndex);
            }
            const key = voiceKey(staff.id, voiceIndex);
            let list = voiceAttacks.get(key);
            if (!list) { list = []; voiceAttacks.set(key, list); }
            const rawAttack: RawVoiceAttack = {
              eventId: stepEventId,
              staffId: staff.id,
              staffLabel: label,
              voiceIndex,
              measureNumber: measure.number,
              onset,
              end,
              onsetKey,
              direction: event.pitchDirection ?? 'same',
              intervalOffsets: intervalOffsetsOf(event),
            };
            list.push(rawAttack);
            attackByEventId.set(stepEventId, rawAttack);
          }
        }
      });
    });
  });

  const notices = new Set<string>();
  const voiceDirections = new Map<string, readonly PitchDirection[]>();
  const batchesByKey = new Map<string, { onset: Rational; stepIndex: number; measureNumber: string; attacks: PlannedAttack[] }>();

  for (const [key, attacks] of voiceAttacks) {
    if (!attacks.length) continue;
    const staffId = attacks[0].staffId;
    const staffLabel = attacks[0].staffLabel;
    const range = validateStaffRange(staffRanges.get(staffId) ?? DEFAULT_STAFF_RANGE);
    let solved = solveBackwardBounds(attacks, range.minMidi, range.maxMidi);
    if (!solved.ok) {
      const expandedMin = Math.max(0, range.minMidi - SOFT_HEADSPACE_SEMITONES);
      const expandedMax = Math.min(127, range.maxMidi + SOFT_HEADSPACE_SEMITONES);
      solved = solveBackwardBounds(attacks, expandedMin, expandedMax);
      if (solved.ok) {
        notices.add(`Expanded ${staffLabel} range by ±${SOFT_HEADSPACE_SEMITONES} semitones to fit the written contour.`);
      } else {
        throw new InfeasibleRangeError(
          `Cannot realize ${staffLabel} around bar ${solved.measureNumber} within ${midiToPitchName(range.minMidi)}–${midiToPitchName(range.maxMidi)} (even with ±${SOFT_HEADSPACE_SEMITONES} semitone headspace). Widen the staff range or adjust the contour/intervals.`,
          staffId,
          staffLabel,
          solved.measureNumber,
        );
      }
    }
    voiceDirections.set(key, attacks.map(attack => attack.direction));
    attacks.forEach((attack, voiceAttackIndex) => {
      const bound = solved.bounds[voiceAttackIndex];
      const planned: PlannedAttack = {
        ...attack,
        backwardLo: bound.lo,
        backwardHi: bound.hi,
        voiceAttackIndex,
      };
      let bucket = batchesByKey.get(attack.onsetKey);
      if (!bucket) {
        bucket = { onset: attack.onset, stepIndex: stepByOnsetKey.get(attack.onsetKey) ?? 0, measureNumber: attack.measureNumber, attacks: [] };
        batchesByKey.set(attack.onsetKey, bucket);
      }
      bucket.attacks.push(planned);
    });
  }

  const orderedBuckets = [...batchesByKey.entries()].sort((a, b) => compare(a[1].onset, b[1].onset));
  const batches: OnsetBatch[] = orderedBuckets.map(([onsetKey, bucket], batchIndex) => {
    const pitchedMap = pitchedByOnset.get(onsetKey);
    const simultaneousPitched: FixedPitchContext[] = pitchedMap
      ? [...pitchedMap.values()].map(entry => ({
          staffId: entry.staffId,
          staffLabel: entry.staffLabel,
          midiPitches: [...entry.midis].sort((a, b) => a - b),
        }))
      : [];
    return {
      batchIndex,
      stepIndex: bucket.stepIndex,
      onset: bucket.onset,
      onsetKey,
      measureNumber: bucket.measureNumber,
      attacks: bucket.attacks,
      simultaneousPitched,
    };
  });

  return { batches, tieChains, voiceDirections, notices: [...notices], totalOnsets: batches.length, composition };
}

export function buildSoundingContext(
  composition: CompositionContext,
  resolvedPerformance: readonly ResolvedPerformanceEntry[],
  onset: Rational,
): readonly SoundingNoteContext[] {
  const sounding: SoundingNoteContext[] = [];
  const pitchedByStaff = new Map<string, { staffLabel: string; midis: Set<number> }>();
  for (const span of composition.pitchedSpans) {
    if (compare(span.onset, onset) <= 0 && compare(onset, span.end) < 0) {
      let entry = pitchedByStaff.get(span.staffId);
      if (!entry) {
        entry = { staffLabel: span.staffLabel, midis: new Set() };
        pitchedByStaff.set(span.staffId, entry);
      }
      for (const midi of span.midiPitches) entry.midis.add(midi);
    }
  }
  for (const [staffId, entry] of pitchedByStaff) {
    const midiPitches = [...entry.midis].sort((a, b) => a - b);
    sounding.push({
      source: 'pitched',
      staffId,
      staffLabel: entry.staffLabel,
      midiPitches,
      pitchNames: midiPitches.map(midiToPitchName),
    });
  }
  for (const resolved of resolvedPerformance) {
    if (compare(resolved.onset, onset) <= 0 && compare(onset, resolved.end) < 0) {
      const midiPitches = [resolved.mainMidi, ...resolved.harmonyMidis].sort((a, b) => a - b);
      sounding.push({
        source: 'road-resolved',
        staffId: resolved.staffId,
        staffLabel: resolved.staffLabel,
        voiceIndex: resolved.voiceIndex,
        midiPitches,
        pitchNames: midiPitches.map(midiToPitchName),
      });
    }
  }
  return sounding;
}

export function buildMeasurePitchedContext(
  composition: CompositionContext,
  measureNumber: string,
): readonly MeasurePitchedNote[] {
  return composition.pitchedSpans
    .filter(span => span.measureNumber === measureNumber)
    .map(span => ({
      staffId: span.staffId,
      staffLabel: span.staffLabel,
      onsetRational: span.onsetKey,
      midiPitches: span.midiPitches,
      pitchNames: span.midiPitches.map(midiToPitchName),
    }));
}

export function snapshotResolvedPerformance(
  resolvedPerformance: readonly ResolvedPerformanceEntry[],
  maxEntries = RESOLVED_PERFORMANCE_WINDOW,
): readonly ResolvedPerformanceSnapshot[] {
  const slice = resolvedPerformance.length > maxEntries
    ? resolvedPerformance.slice(resolvedPerformance.length - maxEntries)
    : resolvedPerformance;
  return slice.map(entry => ({
    eventId: entry.eventId,
    staff: entry.staffLabel,
    voice: entry.voiceIndex + 1,
    measure: entry.measureNumber,
    onset: entry.onsetRational,
    mainMidi: entry.mainMidi,
    pitchName: entry.pitchName,
    ...(entry.harmonyMidis.length ? { harmonyMidis: entry.harmonyMidis } : {}),
  }));
}

export function validateBatchPitches(
  targets: readonly BatchTarget[],
  pitches: Readonly<Record<string, number>>,
): { readonly ok: true; readonly resolved: ReadonlyMap<string, number> } | { readonly ok: false; readonly failureCode: 'missing-event' | 'direction-violation' | 'range-violation'; readonly detail: string } {
  const resolved = new Map<string, number>();
  for (const target of targets) {
    if (!Object.prototype.hasOwnProperty.call(pitches, target.eventId)) {
      return { ok: false, failureCode: 'missing-event', detail: `Missing pitch for event ${target.eventId} (${target.staffLabel}, bar ${target.measureNumber}).` };
    }
    const midi = pitches[target.eventId];
    if (typeof midi !== 'number' || !Number.isInteger(midi)) {
      return { ok: false, failureCode: 'range-violation', detail: `Non-integer MIDI value ${String(midi)} for event ${target.eventId}.` };
    }
    if (target.prevMainMidi !== null) {
      if (target.direction === 'higher' && midi <= target.prevMainMidi) {
        return { ok: false, failureCode: 'direction-violation', detail: `Event ${target.eventId} requires higher than ${target.prevMainMidi}, got ${midi}.` };
      }
      if (target.direction === 'lower' && midi >= target.prevMainMidi) {
        return { ok: false, failureCode: 'direction-violation', detail: `Event ${target.eventId} requires lower than ${target.prevMainMidi}, got ${midi}.` };
      }
      if (target.direction === 'same' && midi !== target.prevMainMidi) {
        return { ok: false, failureCode: 'direction-violation', detail: `Event ${target.eventId} requires same pitch ${target.prevMainMidi}, got ${midi}.` };
      }
    }
    if (midi < target.liveLo || midi > target.liveHi) {
      return { ok: false, failureCode: 'range-violation', detail: `Event ${target.eventId} MIDI ${midi} is outside feasible bounds [${target.liveLo}, ${target.liveHi}].` };
    }
    resolved.set(target.eventId, midi);
  }
  return { ok: true, resolved };
}

export class DeterministicMockProvider implements RealizationProvider {
  readonly id = 'mock' as const;

  async realizeBatch(request: BatchRequest): Promise<BatchResult> {
    const pitches: Record<string, number> = {};
    for (const target of request.targets) {
      pitches[target.eventId] = Math.round((target.liveLo + target.liveHi) / 2);
    }
    return { pitches, rawResponse: JSON.stringify({ pitches }), httpStatus: null, latencyMs: 0, questionCount: request.targets.length };
  }
}

export function computeBatchTargets(
  batch: OnsetBatch,
  lastMainByVoice: ReadonlyMap<string, number>,
): readonly BatchTarget[] {
  return batch.attacks.map(attack => {
    const key = voiceKey(attack.staffId, attack.voiceIndex);
    const prevMainMidi = lastMainByVoice.get(key) ?? null;
    let liveLo = attack.backwardLo;
    let liveHi = attack.backwardHi;
    if (prevMainMidi !== null) {
      if (attack.direction === 'higher') liveLo = Math.max(liveLo, prevMainMidi + 1);
      else if (attack.direction === 'lower') liveHi = Math.min(liveHi, prevMainMidi - 1);
      else { liveLo = prevMainMidi; liveHi = prevMainMidi; }
    }
    return {
      eventId: attack.eventId,
      staffId: attack.staffId,
      staffLabel: attack.staffLabel,
      voiceIndex: attack.voiceIndex,
      measureNumber: attack.measureNumber,
      direction: attack.direction,
      prevMainMidi,
      liveLo,
      liveHi,
      intervalOffsets: attack.intervalOffsets,
    };
  });
}

export function buildLookahead(
  batch: OnsetBatch,
  voiceDirections: ReadonlyMap<string, readonly PitchDirection[]>,
): readonly LookaheadEntry[] {
  return batch.attacks.map(attack => {
    const key = voiceKey(attack.staffId, attack.voiceIndex);
    const all = voiceDirections.get(key) ?? [];
    return {
      staffId: attack.staffId,
      voiceIndex: attack.voiceIndex,
      directions: all.slice(attack.voiceAttackIndex + 1, attack.voiceAttackIndex + 1 + LOOKAHEAD_WINDOW),
    };
  });
}

export function applyResolvedBatch(
  batch: OnsetBatch,
  resolved: ReadonlyMap<string, number>,
  overlay: Map<string, number>,
  lastMainByVoice: Map<string, number>,
  tieChains: ReadonlyMap<string, readonly string[]>,
  history: HistoryEntry[],
  resolvedPerformance?: ResolvedPerformanceEntry[],
): void {
  const notes: { staffId: string; voiceIndex: number; mainMidi: number }[] = [];
  for (const attack of batch.attacks) {
    const mainMidi = resolved.get(attack.eventId)!;
    overlay.set(attack.eventId, mainMidi);
    const colon = attack.eventId.indexOf(':');
    const rawId = colon > 0 ? attack.eventId.slice(colon + 1) : attack.eventId;
    if (!overlay.has(rawId)) overlay.set(rawId, mainMidi);
    if (batch.stepIndex !== undefined) overlay.set(realizationStepKey(batch.stepIndex, rawId), mainMidi);
    lastMainByVoice.set(voiceKey(attack.staffId, attack.voiceIndex), mainMidi);
    for (const continuationId of tieChains.get(attack.eventId) ?? []) {
      overlay.set(continuationId, mainMidi);
      const cColon = continuationId.indexOf(':');
      const rawContId = cColon > 0 ? continuationId.slice(cColon + 1) : continuationId;
      if (!overlay.has(rawContId)) overlay.set(rawContId, mainMidi);
      if (batch.stepIndex !== undefined) overlay.set(realizationStepKey(batch.stepIndex, rawContId), mainMidi);
    }
    notes.push({ staffId: attack.staffId, voiceIndex: attack.voiceIndex, mainMidi });
    if (resolvedPerformance) {
      resolvedPerformance.push({
        eventId: attack.eventId,
        staffId: attack.staffId,
        staffLabel: attack.staffLabel,
        voiceIndex: attack.voiceIndex,
        measureNumber: attack.measureNumber,
        onset: attack.onset,
        end: attack.end,
        onsetRational: attack.onsetKey,
        mainMidi,
        pitchName: midiToPitchName(mainMidi),
        harmonyMidis: attack.intervalOffsets.map(offset => mainMidi + offset),
      });
    }
  }
  history.push({ onsetRational: batch.onsetKey, notes });
  if (history.length > HISTORY_WINDOW) history.splice(0, history.length - HISTORY_WINDOW);
}
