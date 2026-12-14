import { formatRational } from './rational.js';
import { harmonyIntervalDescription, harmonyIntervalText } from './event-markings.js';
import { pitchDescription } from './pitch.js';
import type { Clef, Diagnostic, Duration, EventMarking, Measure, MusicEvent, PitchDirection, Score, Staff, TiePolicy } from './types.js';

export interface ScoreDescriptionMessages {
  readonly defaultScoreLabel: string;
  readonly defaultStaffLabel: string;
  readonly clef: (clef: Clef) => string;
  readonly rhythmStaff: string;
  readonly threeRoadsStaff: string;
  readonly threeRoadsRules: string;
  readonly transpose: (semitones: number) => string;
  readonly measureHeader: (measure: Measure, includePitchContext: boolean) => string;
  readonly voiceLine: (voiceNumber: number, content: string) => string;
  readonly emptyVoice: (incompleteDraft: boolean) => string;
  readonly fullMeasureRest: string;
  readonly rest: string;
  readonly rhythmicSlash: string;
  readonly improvisedSlash: string;
  readonly rhythmNote: string;
  readonly roadDirection: (direction: PitchDirection, sustained: boolean) => string;
  readonly duration: (duration: Duration, dots: number) => string;
  readonly tuplet: (ratios: string) => string;
  readonly tie: (role: Exclude<TiePolicy, 'none'>) => string;
  readonly slur: (role: Exclude<TiePolicy, 'none'>) => string;
  readonly timing: (onset: string, duration: string) => string;
  readonly marking: (marking: EventMarking) => string;
  readonly breakBefore: (kind: 'line' | 'page') => string;
  readonly preparingNotation: string;
  readonly readScoreAsText: string;
  readonly diagnosticsErrors: (count: number) => string;
  readonly diagnosticsNotices: (count: number) => string;
}

export type DiagnosticFormatter = (diagnostic: Diagnostic) => string;

export interface DescribeScoreOptions {
  /** BCP 47 language tag (e.g. 'en', 'ja', 'ja-JP'). Defaults to 'en'. */
  readonly locale?: string;
  /** Partial or full overrides for any score description template. */
  readonly messages?: Partial<ScoreDescriptionMessages>;
}

const EN_MESSAGES: ScoreDescriptionMessages = {
  defaultScoreLabel: 'Music score',
  defaultStaffLabel: 'Staff',
  clef: clef => `${clef} clef`,
  rhythmStaff: 'single-line rhythm staff; pitch unspecified',
  threeRoadsStaff: '3 roads music; top higher, middle same, bottom lower; pitch chosen by the performer',
  threeRoadsRules: 'Choose a starting reference pitch for each voice. Each attack compares with the last main pitch in that voice; rests preserve the reference. Harmony tones and ornament auxiliaries do not change that reference. A tied road note stays on the same line and sustains the main pitch and its harmonies without a new attack.',
  transpose: semitones => `transposes ${semitones > 0 ? `+${semitones}` : semitones} semitones`,
  measureHeader: (measure, includePitchContext) =>
    `Measure ${measure.number}; ${measure.meter.display}, groups ${measure.meter.groups.join(' + ')}`
    + `${includePitchContext ? `; key ${measure.key}; ${measure.clef} clef` : ''}`
    + `${measure.pickup ? '; pickup' : ''}${measure.incomplete ? '; incomplete draft' : ''}.`,
  voiceLine: (voiceNumber, content) => `  Voice ${voiceNumber}: ${content}.`,
  emptyVoice: incompleteDraft => `${incompleteDraft ? 'empty draft' : 'empty voice'}; rhythm not yet written`,
  fullMeasureRest: 'full-measure rest',
  rest: 'rest',
  rhythmicSlash: 'rhythmic slash',
  improvisedSlash: 'improvised beat slash',
  rhythmNote: 'rhythm note; pitch unspecified',
  roadDirection: (direction, sustained) =>
    `${direction}, ${direction === 'higher' ? 'top' : direction === 'lower' ? 'bottom' : 'middle'} road${sustained ? '; sustain without a new attack' : ''}`,
  duration: (duration, dots) => `${dots ? `${dots} dot${dots > 1 ? 's' : ''} ` : ''}${duration}`,
  tuplet: ratios => ` in ${ratios} tuplet`,
  tie: role => `, tie ${role}`,
  slur: role => `, slur ${role}`,
  timing: (onset, duration) => ` (at ${onset}, duration ${duration} whole notes)`,
  marking: marking => {
    if (marking.kind === 'interval') {
      return `harmony ${harmonyIntervalText(marking.interval)}: ${harmonyIntervalDescription(marking.interval)} ${marking.placement} the main pitch`;
    }
    if (marking.kind === 'lyric') {
      return `lyric${marking.verse > 1 ? ` verse ${marking.verse}` : ''}: ${marking.text}`;
    }
    if (marking.kind === 'fingering') {
      return `fingering ${marking.text}`;
    }
    return marking.type.replaceAll('-', ' ');
  },
  breakBefore: kind => `  Starts a new ${kind}.`,
  preparingNotation: 'Preparing notation…',
  readScoreAsText: 'Read score as text',
  diagnosticsErrors: count => `Notation needs attention (${count} error${count === 1 ? '' : 's'})`,
  diagnosticsNotices: count => `${count} notation notice${count === 1 ? '' : 's'}`,
};

const localeCatalogs = new Map<string, ScoreDescriptionMessages>([['en', EN_MESSAGES]]);

/** Register a reusable locale catalog (e.g. from music-notes/locales/ja) for describeScore() and MusicSurface. */
export function registerScoreLocale(locale: string, messages: Partial<ScoreDescriptionMessages>): void {
  const key = locale.trim().toLowerCase().split(/[-_]/)[0];
  if (key) localeCatalogs.set(key, { ...EN_MESSAGES, ...messages });
}

export function resolveScoreDescriptionMessages(options?: DescribeScoreOptions): ScoreDescriptionMessages {
  const lang = options?.locale?.trim().toLowerCase().split(/[-_]/)[0] ?? 'en';
  const base = localeCatalogs.get(lang) ?? EN_MESSAGES;
  return options?.messages ? { ...base, ...options.messages } : base;
}

export function defaultScoreAriaLabel(locale?: string): string {
  return resolveScoreDescriptionMessages({ locale }).defaultScoreLabel;
}

function describeEvent(event: MusicEvent, voice: Measure['voices'][number], msg: ScoreDescriptionMessages): string {
  const name = event.kind === 'rest' ? (event.measureRest ? msg.fullMeasureRest : msg.rest)
    : event.kind === 'slash' ? (event.rhythmic ? msg.rhythmicSlash : msg.improvisedSlash)
      : event.kind === 'rhythm' ? msg.rhythmNote
        : event.kind === 'road' ? msg.roadDirection(event.pitchDirection ?? 'same', event.tie === 'continue' || event.tie === 'end')
          : event.pitches.map(pitchDescription).join(' + ');
  const tuplets = event.tupletIds.map(id => voice.tuplets.find(tuplet => tuplet.id === id))
    .filter((tuplet): tuplet is NonNullable<typeof tuplet> => tuplet !== undefined)
    .map(tuplet => `${tuplet.actual}:${tuplet.normal}`).join(' within ');
  const markings = (event.markings ?? []).map(marking => msg.marking(marking));
  const slur = event.slur && event.slur !== 'none' ? msg.slur(event.slur) : '';
  return `${name}, ${msg.duration(event.duration, event.dots)}`
    + `${tuplets ? msg.tuplet(tuplets) : ''}`
    + `${event.tie !== 'none' ? msg.tie(event.tie) : ''}${slur}`
    + `${markings.length ? `; ${markings.join('; ')}` : ''}`
    + msg.timing(formatRational(event.onset), formatRational(event.time));
}

function describeStaffHeader(staff: Staff, msg: ScoreDescriptionMessages): string {
  const rhythm = staff.notation === 'rhythm';
  const roads = staff.notation === 'three-roads';
  const base = roads ? msg.threeRoadsStaff : rhythm ? msg.rhythmStaff : msg.clef(staff.clef);
  const transpose = staff.transpose ? `; ${msg.transpose(staff.transpose)}` : '';
  return `${staff.label || msg.defaultStaffLabel}; ${base}${transpose}.`;
}

/** Plain text performer description, reusable without a component or engraving engine. */
export function describeScore(score: Score, options?: DescribeScoreOptions): string {
  const msg = resolveScoreDescriptionMessages(options);
  const lines = [score.label || msg.defaultScoreLabel];
  for (const staff of score.staves) {
    const rhythm = staff.notation === 'rhythm';
    const roads = staff.notation === 'three-roads';
    lines.push(describeStaffHeader(staff, msg));
    if (roads) lines.push(msg.threeRoadsRules);
    for (const measure of staff.measures) {
      lines.push(msg.measureHeader(measure, !rhythm && !roads));
      for (const [index, voice] of measure.voices.entries()) {
        const events = voice.events.map(event => describeEvent(event, voice, msg));
        const content = events.length ? events.join('; ') : msg.emptyVoice(measure.incomplete && !measure.pickup);
        lines.push(msg.voiceLine(index + 1, content));
      }
      for (const annotation of measure.annotations) {
        lines.push(`  ${annotation.kind} at ${formatRational(annotation.onset)}: ${annotation.text}`
          + (annotation.bpm === undefined ? '' : `; ${annotation.dots ? 'dotted ' : ''}${annotation.beat ?? 'quarter'} = ${annotation.bpm}`));
      }
      if (measure.breakBefore !== 'auto') lines.push(msg.breakBefore(measure.breakBefore));
    }
  }
  return lines.join('\n');
}
