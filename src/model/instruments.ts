import type { InstrumentId } from './types.js';

export interface InstrumentDefinition {
  readonly id: InstrumentId;
  readonly label: string;
}

export const INSTRUMENTS: readonly InstrumentDefinition[] = [
  { id: 'piano', label: 'Piano' },
  { id: 'guitar', label: 'Guitar' },
  { id: 'bass', label: 'Bass' },
  { id: 'trumpet', label: 'Trumpet' },
  { id: 'trombone', label: 'Trombone' },
  { id: 'tenor-sax', label: 'Tenor sax' },
];

export const INSTRUMENT_IDS: readonly InstrumentId[] = INSTRUMENTS.map(item => item.id);

export function isInstrumentId(value: unknown): value is InstrumentId {
  return typeof value === 'string' && INSTRUMENT_IDS.includes(value as InstrumentId);
}
