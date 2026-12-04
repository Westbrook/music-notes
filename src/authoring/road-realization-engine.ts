import { add, compare, formatRational, harmonyIntervalOffset, meterTime, rational, validateScore } from '../model/index.js';
import type { MusicEvent, PitchDirection, Rational, Score } from '../model/types.js';
import { pitchToMidi } from './playback-plan.js';

export interface StaffRange {
  readonly minMidi: number;
  readonly maxMidi: number;
}

export const DEFAULT_STAFF_RANGE: StaffRange = Object.freeze({ minMidi: 36, maxMidi: 72 }); // C2–C5
export const SOFT_HEADSPACE_SEMITONES = 3;
export const HISTORY_WINDOW = 16;
export const LOOKAHEAD_WINDOW = 8;

export interface RealizationConfig {
  readonly provider: 'mock' | 'ollama';
  readonly baseUrl: string;
  readonly model: string;
  readonly styleText: string;
  readonly staffRanges: ReadonlyMap<string, StaffRange>;
}

export type RealizationOverlay = ReadonlyMap<string, number>;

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
  readonly onsetKey: string;
  readonly direction: PitchDirection;
  readonly intervalOffsets: readonly number[];
  readonly backwardLo: number;
  readonly backwardHi: number;
  readonly voiceAttackIndex: number;
}

export interface OnsetBatch {
  readonly batchIndex: number;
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
  readonly sampling?: { readonly temperature: number; readonly seed: number };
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
  readonly onsetKey: string;
  readonly direction: PitchDirection;
  readonly intervalOffsets: readonly number[];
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
 * Validates the score, computes exact-Rational chronological onset batches,
 * and runs the mandatory O(N) backward feasible-range pass per voice.
 */
export function prepareRoadPlan(score: Score, staffRanges: ReadonlyMap<string, StaffRange> = new Map()): RoadPreparationPlan {
  const diagnostics = validateScore(score);
  const error = diagnostics.find(item => item.severity === 'error');
  if (error) throw new Error(`Correct the music before listening. ${error.message}`);
  const reference = score.staves[0];
  if (!reference?.measures.length) throw new Error('Write some music before listening.');

  // Compute exact Rational measure offsets from the reference staff.
  const measureOffsets: Rational[] = [];
  let cursor = rational(0);
  for (const measure of reference.measures) {
    measureOffsets.push(cursor);
    const length = measure.pickup
      ? measure.voices[0].events.reduce((sum, event) => add(sum, event.time), rational(0))
      : meterTime(measure.meter);
    cursor = add(cursor, length);
  }

  const voiceAttacks = new Map<string, RawVoiceAttack[]>();
  const tieChains = new Map<string, string[]>();
  const pitchedByOnset = new Map<string, Map<string, { staffId: string; staffLabel: string; midis: Set<number> }>>();
  const staffLabels = new Map<string, string>();

  score.staves.forEach((staff, staffIndex) => {
    const label = staff.label || `Staff ${staffIndex + 1}`;
    staffLabels.set(staff.id, label);
    const activeTieStart = new Map<number, string>();
    staff.measures.forEach((measure, measureIndex) => {
      const barOffset = measureOffsets[measureIndex];
      measure.voices.forEach((voice, voiceIndex) => {
        for (const event of voice.events) {
          if (event.kind === 'rest') continue;
          if (event.kind === 'rhythm' || event.kind === 'slash') {
            throw new Error('Listen needs written pitches or 3 roads notation. Rhythm and slash staves do not have a playback interpretation.');
          }
          const onset = add(barOffset, event.onset);
          const onsetKey = formatRational(onset);
          if (event.kind === 'note' || event.kind === 'chord') {
            let atOnset = pitchedByOnset.get(onsetKey);
            if (!atOnset) { atOnset = new Map(); pitchedByOnset.set(onsetKey, atOnset); }
            let entry = atOnset.get(staff.id);
            if (!entry) { entry = { staffId: staff.id, staffLabel: label, midis: new Set() }; atOnset.set(staff.id, entry); }
            for (const pitch of event.pitches) entry.midis.add(pitchToMidi(pitch));
            continue;
          }
          if (event.kind === 'road') {
            if (event.tie === 'continue' || event.tie === 'end') {
              const startId = activeTieStart.get(voiceIndex);
              if (startId) {
                const chain = tieChains.get(startId) ?? [];
                chain.push(event.id);
                tieChains.set(startId, chain);
              }
              if (event.tie === 'end') activeTieStart.delete(voiceIndex);
              continue;
            }
            if (event.tie === 'start') {
              activeTieStart.set(voiceIndex, event.id);
              tieChains.set(event.id, []);
            } else {
              activeTieStart.delete(voiceIndex);
            }
            const key = voiceKey(staff.id, voiceIndex);
            let list = voiceAttacks.get(key);
            if (!list) { list = []; voiceAttacks.set(key, list); }
            list.push({
              eventId: event.id,
              staffId: staff.id,
              staffLabel: label,
              voiceIndex,
              measureNumber: measure.number,
              onset,
              onsetKey,
              direction: event.pitchDirection ?? 'same',
              intervalOffsets: intervalOffsetsOf(event),
            });
          }
        }
      });
    });
  });

  const notices = new Set<string>();
  const voiceDirections = new Map<string, readonly PitchDirection[]>();
  const batchesByKey = new Map<string, { onset: Rational; measureNumber: string; attacks: PlannedAttack[] }>();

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
        bucket = { onset: attack.onset, measureNumber: attack.measureNumber, attacks: [] };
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
      onset: bucket.onset,
      onsetKey,
      measureNumber: bucket.measureNumber,
      attacks: bucket.attacks,
      simultaneousPitched,
    };
  });

  return { batches, tieChains, voiceDirections, notices: [...notices], totalOnsets: batches.length };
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
    return { pitches, rawResponse: JSON.stringify({ pitches }), httpStatus: null, latencyMs: 0 };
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
): void {
  const notes: { staffId: string; voiceIndex: number; mainMidi: number }[] = [];
  for (const attack of batch.attacks) {
    const mainMidi = resolved.get(attack.eventId)!;
    overlay.set(attack.eventId, mainMidi);
    lastMainByVoice.set(voiceKey(attack.staffId, attack.voiceIndex), mainMidi);
    for (const continuationId of tieChains.get(attack.eventId) ?? []) {
      overlay.set(continuationId, mainMidi);
    }
    notes.push({ staffId: attack.staffId, voiceIndex: attack.voiceIndex, mainMidi });
  }
  history.push({ onsetRational: batch.onsetKey, notes });
  if (history.length > HISTORY_WINDOW) history.splice(0, history.length - HISTORY_WINDOW);
}
