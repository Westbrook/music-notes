import { harmonyIntervalText } from '../event-markings.js';
import type { Clef, Duration } from '../types.js';
import type { ScoreDescriptionMessages } from '../describe.js';

const JA_CLEFS: Readonly<Record<Clef, string>> = {
  treble: 'ト音記号',
  bass: 'ヘ音記号',
  alto: 'アルト記号',
  tenor: 'テノール記号',
};

const JA_DURATIONS: Readonly<Record<Duration, string>> = {
  breve: '倍全音符',
  whole: '全音符',
  half: '二分音符',
  quarter: '四分音符',
  eighth: '八分音符',
  sixteenth: '十六分音符',
  'thirty-second': '三十二分音符',
  'sixty-fourth': '六十四分音符',
  '128th': '百二十八分音符',
};

const JA_ARTICULATIONS: Readonly<Record<string, string>> = {
  accent: 'アクセント',
  staccato: 'スタッカート',
  tenuto: 'テヌート',
  marcato: 'マルカート',
  staccatissimo: 'スタッカティッシモ',
  fermata: 'フェルマータ',
  breath: 'ブレス',
  trill: 'トリル',
  turn: 'ターン',
  'inverted-turn': '逆ターン',
  'upper-mordent': '上モルデント',
  'lower-mordent': '下モルデント',
};

/** Japanese (ja) message catalog for describeScore() and MusicSurface.descriptionOptions. */
export const JA_SCORE_DESCRIPTION_MESSAGES: ScoreDescriptionMessages = {
  defaultScoreLabel: '楽譜',
  defaultStaffLabel: '五線',
  clef: clef => JA_CLEFS[clef],
  rhythmStaff: '単線リズム譜（音高指定なし）',
  threeRoadsStaff: '3ローズ記譜（上：高く、中：同じ、下：低く、音高は奏者が選択）',
  threeRoadsRules: '各声部の基準音高を奏者が選択します。各音は直前の主音と比較され、休符は基準音を保持します。和音・装飾音は基準音を変更しません。タイで結ばれた音は同じ線に留まり持続します。',
  transpose: semitones => `移調 ${semitones > 0 ? `+${semitones}` : semitones}半音`,
  measureHeader: (measure, includePitchContext) =>
    `第${measure.number}小節、${measure.meter.display}拍子`
    + `${includePitchContext ? `、調 ${measure.key}、${JA_CLEFS[measure.clef]}` : ''}`
    + `${measure.pickup ? '、弱起' : ''}${measure.incomplete ? '、未完成下書き' : ''}。`,
  voiceLine: (voiceNumber, content) => `  声部${voiceNumber}: ${content}。`,
  emptyVoice: incompleteDraft => `${incompleteDraft ? '未入力の下書き' : '空の声部'}（リズム未記述）`,
  fullMeasureRest: '全小節休符',
  rest: '休符',
  rhythmicSlash: 'リズムスラッシュ',
  improvisedSlash: '即興ビートスラッシュ',
  rhythmNote: 'リズム音符（音高指定なし）',
  roadDirection: (direction, sustained) =>
    `${direction === 'higher' ? '高く（上線）' : direction === 'lower' ? '低く（下線）' : '同じ（中線）'}${sustained ? '・持続' : ''}`,
  duration: (duration, dots) => `${dots ? `付点${dots > 1 ? dots : ''}` : ''}${JA_DURATIONS[duration]}`,
  tuplet: ratios => `（${ratios}連符）`,
  tie: role => `、タイ(${role === 'start' ? '開始' : role === 'end' ? '終了' : '継続'})`,
  slur: role => `、スラー(${role === 'start' ? '開始' : role === 'end' ? '終了' : '継続'})`,
  timing: (onset, duration) => `（開始 ${onset}、長さ ${duration}全音符）`,
  marking: marking => {
    if (marking.kind === 'interval') {
      return `和音 ${harmonyIntervalText(marking.interval)}（${marking.placement === 'above' ? '上' : '下'}）`;
    }
    if (marking.kind === 'lyric') {
      return `歌詞${marking.verse > 1 ? `(${marking.verse}番)` : ''}: ${marking.text}`;
    }
    if (marking.kind === 'fingering') {
      return `運指 ${marking.text}`;
    }
    return JA_ARTICULATIONS[marking.type] ?? marking.type;
  },
  breakBefore: kind => `  新しい${kind === 'page' ? 'ページ' : '段'}を開始。`,
  preparingNotation: '楽譜を準備しています…',
  readScoreAsText: '楽譜をテキストで読む',
  diagnosticsErrors: count => `楽譜の確認が必要です（エラー ${count} 件）`,
  diagnosticsNotices: count => `楽譜の注記（${count} 件）`,
};
