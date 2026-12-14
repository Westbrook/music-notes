import {
  defaultTransposeForInstrument, durationTime, harmonyIntervalOffset,
  meterTime, midiToFrequency, parseEndingPasses, pitchToMidi, toNumber, validateScore,
} from '../model/index.js';
import type { InstrumentId, MusicEvent, NavigationJump, NavigationMarker, Score } from '../model/types.js';

export { pitchToMidi };

export interface PlaybackNote {
  readonly frequency: number;
  readonly start: number;
  readonly end: number;
  readonly gain: number;
  readonly instrument?: InstrumentId;
  readonly staffIndex?: number;
  /** True when the note continues/ends a slur and should use a connected legato attack. */
  readonly slurred?: boolean;
}
export interface PlaybackCue { readonly id: string; readonly start: number; readonly end: number }
export interface PlaybackClick { readonly time: number; readonly accent: boolean }
export interface PlaybackPlanOptions {
  /** Staff IDs whose sounding notes are muted for play-along while keeping cues and tempos. */
  readonly excludedStaffIds?: ReadonlySet<string>;
  /** Include a beat-accurate metronome click track following meter, groups, pickups, repeats, and tempo. */
  readonly metronome?: boolean;
  /** Reference concert A4 frequency in Hz (defaults to 440, e.g. 442 for Japanese/European ensembles). */
  readonly referenceA4Hz?: number;
  /** When true, staves without an explicit transpose attribute use defaultTransposeForInstrument(staff.instrument). */
  readonly useInstrumentDefaultTranspose?: boolean;
}
export interface PlaybackPlan {
  readonly notes: readonly PlaybackNote[];
  readonly cues: readonly PlaybackCue[];
  readonly clicks?: readonly PlaybackClick[];
  readonly duration: number;
  readonly baseBpm: number;
  readonly startBpm: number;
  readonly notices: readonly string[];
  readonly staffCount?: number;
}
interface RawNote { midi: number; start: number; end: number; off: number; gain: number; instrument?: InstrumentId; staffIndex: number; slurred?: boolean }
const dynamics: Record<string, number> = { pppp: .2, ppp: .3, pp: .4, p: .5, mp: .65, mf: .8, f: .95, ff: 1.1, fff: 1.2, ffff: 1.3, sfz: 1.15, sf: 1.1, fp: .8 };
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-8;

/** Step-scoped key so repeated passes of Three Roads measures can hold distinct realized pitches. */
export function realizationStepKey(step: number, eventId: string): string {
  return `${step}:${eventId}`;
}

function attack(event: MusicEvent): { gate: number; gain: number } {
  const marks = new Set(event.markings?.filter(mark => mark.kind === 'articulation').map(mark => mark.type));
  const slurredOut = event.slur === 'start' || event.slur === 'continue';
  let gate = marks.has('staccatissimo') ? .25
    : marks.has('staccato') ? .5
      : (marks.has('tenuto') || slurredOut) ? 1
        : marks.has('marcato') ? .75
          : .94;
  if (marks.has('breath')) gate = Math.min(gate, .82);
  return { gate, gain: marks.has('marcato') ? 1.3 : marks.has('accent') ? 1.2 : 1 };
}

export interface PlaybackMeasureNavigation {
  readonly repeatStart: boolean;
  readonly repeatEnd: boolean;
  /** Number of times to jump back at repeat-end (1 = play twice; 2 = show "2×" and play 3 times). */
  readonly repeatCount: number;
  readonly endingPasses: readonly number[] | null;
  readonly navMarker?: NavigationMarker;
  readonly navJump?: NavigationJump;
}

/** Expand repeat-start / repeat-end barlines into the played measure-index sequence. */
export function expandRepeatOrder(
  measureCount: number,
  isRepeatStart: (index: number) => boolean,
  isRepeatEnd: (index: number) => boolean,
  getRepeatCount: (index: number) => number = () => 1,
): number[] {
  return expandNavigationOrder(Array.from({ length: measureCount }, (_, i) => ({
    repeatStart: isRepeatStart(i),
    repeatEnd: isRepeatEnd(i),
    repeatCount: isRepeatEnd(i) ? Math.max(1, getRepeatCount(i)) : 0,
    endingPasses: null,
  })));
}

/**
 * Expand repeats (with repeat counts), volta endings (1st/2nd/Nth), and
 * Da Capo / Dal Segno / Segno / Coda / Fine navigation into the played
 * measure-index sequence. Bounded by a safety cap against circular jumps.
 */
export function expandNavigationOrder(measures: readonly PlaybackMeasureNavigation[]): number[] {
  const measureCount = measures.length;
  if (!measureCount) return [];
  const segnoIndex = measures.findIndex(m => m.navMarker === 'segno');
  const codaIndex = measures.findIndex(m => m.navMarker === 'coda');
  const order: number[] = [];
  const repeatRemaining = new Map<number, number>();
  const jumpTaken = new Set<number>();
  const maxSteps = Math.max(measureCount * 32, 512);
  let repeatAnchor = 0;
  let passNumber = 1;
  let inDaCapoOrSegno = false;
  let dcDsGoal: 'none' | 'fine' | 'coda' = 'none';
  let index = 0;
  let guard = 0;

  while (index >= 0 && index < measureCount && guard < maxSteps) {
    guard++;
    const current = measures[index];
    if (current.endingPasses && !current.endingPasses.includes(passNumber)) {
      index++;
      continue;
    }
    if (current.repeatStart && repeatAnchor !== index) {
      repeatAnchor = index;
      passNumber = 1;
    }
    order.push(index);

    if (inDaCapoOrSegno && dcDsGoal === 'fine' && current.navJump === 'fine') {
      break;
    }
    if (inDaCapoOrSegno && dcDsGoal === 'coda' && current.navJump === 'to-coda' && codaIndex >= 0) {
      index = codaIndex;
      repeatAnchor = codaIndex;
      passNumber = 1;
      continue;
    }
    if (current.repeatEnd) {
      const remaining = repeatRemaining.has(index) ? repeatRemaining.get(index)! : Math.max(1, current.repeatCount);
      if (remaining > 0) {
        repeatRemaining.set(index, remaining - 1);
        passNumber++;
        index = repeatAnchor;
        continue;
      }
      repeatAnchor = index + 1;
      passNumber = 1;
    }
    const jump = current.navJump;
    if (jump && (jump.startsWith('dc') || jump.startsWith('ds')) && !jumpTaken.has(index)) {
      jumpTaken.add(index);
      inDaCapoOrSegno = true;
      dcDsGoal = jump.endsWith('fine') ? 'fine' : jump.endsWith('coda') ? 'coda' : 'none';
      const target = jump.startsWith('ds') && segnoIndex >= 0 ? segnoIndex : 0;
      index = target;
      repeatAnchor = target;
      passNumber = 1;
      continue;
    }
    index++;
  }
  return order;
}

/** Collect score-level repeat/navigation metadata across staves and expand the played measure sequence. */
export function expandScorePlaybackOrder(score: Score): { readonly sequence: readonly number[]; readonly notices: readonly string[] } {
  const reference = score.staves[0];
  const measureCount = reference?.measures.length ?? 0;
  if (!measureCount) return { sequence: [], notices: [] };
  const notices = new Set<string>();
  const nav: PlaybackMeasureNavigation[] = [];
  let repeatMismatch = false;

  for (let i = 0; i < measureCount; i++) {
    const measuresAt = score.staves.map(staff => staff.measures[i]).filter(Boolean);
    const repeatStart = measuresAt.some(m => m.repeatStart);
    const repeatEnd = measuresAt.some(m => m.endBar === 'repeat-end');
    const repeatCounts = measuresAt.filter(m => m.endBar === 'repeat-end').map(m => m.repeatCount ?? 1);
    const repeatCount = repeatCounts.length ? Math.max(...repeatCounts) : 0;
    const endingRaw = measuresAt.find(m => m.ending)?.ending;
    const endingPasses = endingRaw ? parseEndingPasses(endingRaw) : null;
    const navMarker = measuresAt.find(m => m.navMarker)?.navMarker;
    const navJump = measuresAt.find(m => m.navJump)?.navJump;

    if (score.staves.length > 1) {
      if ((repeatStart && measuresAt.some(m => !m.repeatStart))
        || (repeatEnd && measuresAt.some(m => m.endBar !== 'repeat-end'))) {
        repeatMismatch = true;
      }
    }
    nav.push({ repeatStart, repeatEnd, repeatCount, endingPasses, navMarker, navJump });
  }
  if (repeatMismatch) {
    notices.add('Repeat markers differ across staves; playback repeats all staves together at each marked repeat barline.');
  }
  return { sequence: expandNavigationOrder(nav), notices: [...notices] };
}

function measureClickBeats(meter: Score['staves'][number]['measures'][number]['meter'], measureLength: number, pickup: boolean): { beat: number; accent: boolean }[] {
  const clicks: { beat: number; accent: boolean }[] = [];
  const unit = 4 / meter.denominator;
  if (meter.denominator >= 8 && meter.groups.length > 1) {
    let beat = 0;
    for (let i = 0; i < meter.groups.length && beat < measureLength - 1e-8; i++) {
      clicks.push({ beat, accent: !pickup && i === 0 });
      beat += meter.groups[i] * unit;
    }
    return clicks;
  }
  const compound = meter.denominator === 8 && meter.numerator >= 6 && meter.numerator % 3 === 0;
  const step = compound ? unit * 3 : unit;
  if (!(step > 0)) return clicks;
  for (let i = 0; i * step < measureLength - 1e-8; i++) {
    clicks.push({ beat: i * step, accent: !pickup && i === 0 });
  }
  return clicks;
}

/** Musical timing comes from the accepted model, never SVG positions or saved files. */
export function createPlaybackPlan(
  score: Score,
  startingBpm?: number,
  realization?: ReadonlyMap<string, number>,
  extraNotices: readonly string[] = [],
  options?: PlaybackPlanOptions,
): PlaybackPlan {
  if (startingBpm !== undefined && (!Number.isFinite(startingBpm) || startingBpm < 20 || startingBpm > 300)) throw new Error('Choose a starting tempo from 20 to 300 quarter notes per minute.');
  const diagnostics = validateScore(score);
  const error = diagnostics.find(item => item.severity === 'error');
  if (error) throw new Error(`Correct the music before listening. ${error.message}`);
  const reference = score.staves[0];
  if (!reference?.measures.length) throw new Error('Write some music before listening.');
  const expanded = expandScorePlaybackOrder(score);
  const notices = new Set<string>([...extraNotices, ...expanded.notices]);
  const sequence = expanded.sequence;
  const stepOffsets: number[] = [];
  const stepLengths: number[] = [];
  let total = 0;
  for (const measureIndex of sequence) {
    stepOffsets.push(total);
    const measure = reference.measures[measureIndex];
    const length = measure.pickup ? measure.voices[0].events.reduce((sum, event) => sum + toNumber(event.time) * 4, 0) : toNumber(meterTime(measure.meter)) * 4;
    stepLengths.push(length);
    total += length;
  }
  const tempos = new Map<number, number>();
  const notes: RawNote[] = [];
  const cues: PlaybackCue[] = [];
  const excluded = options?.excludedStaffIds;
  const referenceA4Hz = options?.referenceA4Hz ?? 440;
  score.staves.forEach((staff, staffIndex) => {
    const muted = excluded?.has(staff.id) ?? false;
    const transpose = staff.transpose ?? (options?.useInstrumentDefaultTranspose && staff.instrument ? defaultTransposeForInstrument(staff.instrument) : 0);
    let level = .8;
    const ties = new Map<string, RawNote>();
    sequence.forEach((measureIndex, step) => {
      const measure = staff.measures[measureIndex];
      const offset = stepOffsets[step];
      const jumped = step > 0 && measureIndex !== sequence[step - 1] + 1;
      if (jumped) ties.clear();
      const changes: { beat: number; gain: number }[] = [{ beat: 0, gain: level }];
      for (const annotation of [...measure.annotations].sort((a, b) => toNumber(a.onset) - toNumber(b.onset))) {
        const beat = toNumber(annotation.onset) * 4;
        if (annotation.kind === 'tempo' && annotation.bpm !== undefined) {
          const bpm = annotation.bpm * toNumber(durationTime(annotation.beat ?? 'quarter', annotation.dots ?? 0)) * 4;
          const at = offset + beat;
          if (tempos.has(at) && !near(tempos.get(at)!, bpm)) throw new Error('Conflicting tempo marks occur at the same position. Resolve them before listening.');
          if (!Number.isFinite(bpm) || bpm <= 0) throw new Error('Tempo must be positive.');
          tempos.set(at, bpm);
        } else if (annotation.kind === 'tempo') notices.add('Text-only tempo instructions use the starting tempo setting.');
        if (annotation.kind === 'dynamics') {
          const next = dynamics[annotation.text.trim().toLowerCase()];
          if (next !== undefined) { level = next; changes.push({ beat, gain: next }); }
          else notices.add('Unrecognized dynamic text is not interpreted.');
        }
      }
      measure.voices.forEach((voice, voiceIndex) => {
        const written = voice.events.reduce((sum, event) => sum + toNumber(event.time) * 4, 0);
        // Ordinary bar offsets already span the full meter. Scheduling only
        // authored events leaves the unwritten remainder silent in every voice.
        if (!measure.pickup && !near(written, toNumber(meterTime(measure.meter)) * 4)) notices.add('Unwritten beats in incomplete measures play as rests. Your score is unchanged.');
        for (const event of voice.events) {
          const local = toNumber(event.onset) * 4;
          const start = offset + local;
          const length = toNumber(event.time) * 4;
          const end = start + length;
          cues.push({ id: event.id, start, end });
          for (const mark of event.markings ?? []) if (mark.kind === 'ornament' || mark.kind === 'articulation' && mark.type === 'fermata') notices.add('Ornaments and fermatas are shown in the score but are not interpreted in this preview.');
          if (muted || event.kind === 'rest') continue;
          let midis: number[];
          if (event.kind === 'note' || event.kind === 'chord') {
            midis = event.pitches.map(pitch => pitchToMidi(pitch) + transpose);
          } else if (event.kind === 'road') {
            if (!realization) throw new Error('Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.');
            const mainMidi = realization.get(realizationStepKey(step, event.id)) ?? realization.get(event.id);
            if (mainMidi === undefined || !Number.isInteger(mainMidi) || mainMidi < 0 || mainMidi > 127) {
              throw new Error(`Missing or invalid realized pitch for 3 roads event ${event.id}. Prepare the piece before listening.`);
            }
            const expanded = new Set<number>([mainMidi]);
            for (const mark of event.markings ?? []) {
              if (mark.kind !== 'interval') continue;
              const harmonyMidi = mainMidi + harmonyIntervalOffset(mark.interval, mark.placement);
              if (harmonyMidi < 0 || harmonyMidi > 127) {
                throw new Error(`Realized harmony pitch (${harmonyMidi}) for 3 roads event ${event.id} is outside playable MIDI range 0–127.`);
              }
              expanded.add(harmonyMidi);
            }
            midis = [...expanded];
          } else {
            throw new Error('Listen needs written pitches. Rhythm, slash and 3 roads events do not yet have a playback interpretation. Choose a pitched part.');
          }
          const articulation = attack(event);
          const slurred = event.slur === 'continue' || event.slur === 'end';
          const gain = changes.filter(change => change.beat <= local).at(-1)!.gain * articulation.gain;
          for (const midi of midis) {
            const key = `${voiceIndex}:${midi}`;
            if (event.tie === 'continue' || event.tie === 'end') {
              const previous = ties.get(key);
              if (previous && near(previous.end, start)) {
                previous.end = end; previous.off = start + length * articulation.gate;
                if (event.tie === 'end') ties.delete(key);
              } else if (jumped && near(local, 0)) {
                const note: RawNote = { midi, start, end, off: start + length * articulation.gate, gain, instrument: staff.instrument, staffIndex, slurred };
                notes.push(note);
                if (event.tie === 'continue') ties.set(key, note);
              } else {
                throw new Error('A tie cannot be played without its adjacent starting note.');
              }
            } else {
              const note: RawNote = { midi, start, end, off: start + length * articulation.gate, gain, instrument: staff.instrument, staffIndex, slurred };
              notes.push(note);
              if (event.tie === 'start') ties.set(key, note);
            }
          }
        }
      });
    });
    if (ties.size) throw new Error('Finish open ties before listening.');
  });
  const baseBpm = tempos.get(0) ?? 80;
  if (!tempos.has(0)) tempos.set(0, baseBpm);
  const scale = (startingBpm ?? baseBpm) / baseBpm;
  const segments = [...tempos].sort((a, b) => a[0] - b[0]);
  const seconds = (beat: number): number => {
    let result = 0;
    for (let i = 0; i < segments.length && segments[i][0] < beat; i++) {
      const [start, bpm] = segments[i];
      result += (Math.min(beat, segments[i + 1]?.[0] ?? beat) - start) * 60 / (bpm * scale);
    }
    return result;
  };
  const duration = seconds(total);
  if (!Number.isFinite(duration) || duration > 600 || notes.length > 25_000) throw new Error('This preview supports up to 10 minutes and 25,000 sounding notes. Choose a shorter part or a faster tempo.');
  const clicks: PlaybackClick[] | undefined = options?.metronome
    ? sequence.flatMap((measureIndex, step) => {
        const measure = reference.measures[measureIndex];
        return measureClickBeats(measure.meter, stepLengths[step], Boolean(measure.pickup)).map(click => ({
          time: seconds(stepOffsets[step] + click.beat),
          accent: click.accent,
        }));
      })
    : undefined;
  return {
    notes: notes.map(note => ({
      frequency: midiToFrequency(note.midi, referenceA4Hz),
      start: seconds(note.start),
      end: seconds(note.off),
      gain: note.gain,
      ...(note.instrument ? { instrument: note.instrument } : {}),
      staffIndex: note.staffIndex,
      ...(note.slurred ? { slurred: true } : {}),
    })),
    cues: cues.map(cue => ({ ...cue, start: seconds(cue.start), end: seconds(cue.end) })),
    ...(clicks ? { clicks } : {}),
    duration,
    baseBpm,
    startBpm: startingBpm ?? baseBpm,
    notices: [...notices],
    staffCount: score.staves.length,
  };
}
