import { MusicDataElement, reflectAttributes, registerElement } from './data-element.js';

export class MusicArticulation extends MusicDataElement {
  declare type: string;
  declare placement: string;
}
reflectAttributes(MusicArticulation, { type: {}, placement: { default: 'auto' } });

export class MusicOrnament extends MusicDataElement {
  declare type: string;
  declare placement: string;
}
reflectAttributes(MusicOrnament, { type: {}, placement: { default: 'above' } });

/** A harmony distance from a road event's chosen main pitch; neither field is implicit. */
export class MusicInterval extends MusicDataElement {
  declare value: string;
  declare placement: string;
}
reflectAttributes(MusicInterval, { value: {}, placement: {} });

/** A lyric syllable or solfege label aligned below a sounding event. */
export class MusicLyric extends MusicDataElement {
  declare text: string;
  declare verse: number;
  declare syllabic: string;
}
reflectAttributes(MusicLyric, { text: {}, verse: { type: 'number', default: 1 }, syllabic: { default: 'single' } });

/** A valve combination, slide position, or fingering label attached to an event. */
export class MusicFingering extends MusicDataElement {
  declare text: string;
  declare placement: string;
}
reflectAttributes(MusicFingering, { text: {}, placement: { default: 'above' } });

registerElement('music-articulation', MusicArticulation);
registerElement('music-ornament', MusicOrnament);
registerElement('music-interval', MusicInterval);
registerElement('music-lyric', MusicLyric);
registerElement('music-fingering', MusicFingering);
declare global {
  interface HTMLElementTagNameMap {
    'music-articulation': MusicArticulation;
    'music-ornament': MusicOrnament;
    'music-interval': MusicInterval;
    'music-lyric': MusicLyric;
    'music-fingering': MusicFingering;
  }
}
