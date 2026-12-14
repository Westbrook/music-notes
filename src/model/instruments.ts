import type { InstrumentId } from './types.js';

export interface InstrumentDefinition {
  readonly id: InstrumentId;
  readonly label: string;
  /** Signed semitones from written pitch to sounding concert pitch (e.g. -2 for Bb trumpet). */
  readonly defaultTranspose: number;
}

export const INSTRUMENTS: readonly InstrumentDefinition[] = [
  { id: 'piano', label: 'Piano', defaultTranspose: 0 },
  { id: 'guitar', label: 'Guitar', defaultTranspose: -12 },
  { id: 'bass', label: 'Bass', defaultTranspose: -12 },
  { id: 'trumpet', label: 'Trumpet', defaultTranspose: -2 },
  { id: 'trombone', label: 'Trombone', defaultTranspose: 0 },
  { id: 'tenor-sax', label: 'Tenor sax', defaultTranspose: -14 },
];

export const INSTRUMENT_IDS: readonly InstrumentId[] = INSTRUMENTS.map(item => item.id);

export function isInstrumentId(value: unknown): value is InstrumentId {
  return typeof value === 'string' && INSTRUMENT_IDS.includes(value as InstrumentId);
}

/** Default written-to-sounding semitone transposition for an instrument (0 for concert pitch). */
export function defaultTransposeForInstrument(instrument: InstrumentId): number {
  return INSTRUMENTS.find(item => item.id === instrument)?.defaultTranspose ?? 0;
}
