// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import '../src/components/index.js';
import type { MusicSurface } from '../src/components/index.js';
import { readScore, serializeScore } from '../src/dom/index.js';
import {
  defaultTransposeForInstrument, describeScore, midiToFrequency, parsePitch,
  pitchToMidi, pitchToSoundingFrequency, registerScoreLocale, validateScore, writtenToSoundingMidi,
} from '../src/model/index.js';
import { JA_SCORE_DESCRIPTION_MESSAGES } from '../src/model/locales/ja.js';
import { createPlaybackPlan } from '../src/playback/index.js';

function parseMarkup(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html.trim();
  return readScore(host.firstElementChild!);
}

describe('Issues #9-#13 consumer features', () => {
  describe('#9 transposing instruments & headless playback', () => {
    it('computes sounding MIDI and reference-A4 frequencies for transposing instruments', () => {
      expect(defaultTransposeForInstrument('trumpet')).toBe(-2);
      expect(defaultTransposeForInstrument('tenor-sax')).toBe(-14);
      expect(defaultTransposeForInstrument('trombone')).toBe(0);
      expect(defaultTransposeForInstrument('piano')).toBe(0);

      const writtenC4 = parsePitch('C4');
      expect(pitchToMidi(writtenC4)).toBe(60);
      expect(writtenToSoundingMidi(writtenC4, -2)).toBe(58); // Concert Bb3
      expect(midiToFrequency(69)).toBeCloseTo(440, 6);
      expect(midiToFrequency(69, 442)).toBeCloseTo(442, 6);
      expect(pitchToSoundingFrequency(parsePitch('B4'), -2, 442)).toBeCloseTo(442, 6); // Written B4 on Bb trumpet = Concert A4
    });

    it('round-trips staff transpose and applies transposition + referenceA4Hz in createPlaybackPlan', () => {
      const markup = `
        <music-staff id="tp" instrument="trumpet" transpose="-2" clef="treble" meter="4/4">
          <music-measure id="m1">
            <music-note id="n1" pitch="B4" duration="half"></music-note>
            <music-note id="n2" pitch="C5" duration="half"></music-note>
          </music-measure>
        </music-staff>
      `;
      const result = parseMarkup(markup);
      expect(result.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
      expect(result.score.staves[0].transpose).toBe(-2);

      const html = serializeScore(result.score);
      expect(html).toContain('transpose="-2"');
      expect(parseMarkup(html).score.staves[0].transpose).toBe(-2);

      const plan = createPlaybackPlan(result.score, 120, undefined, [], { referenceA4Hz: 442 });
      expect(plan.notes).toHaveLength(2);
      // Written B4 (-2) = Concert A4 = 442 Hz
      expect(plan.notes[0].frequency).toBeCloseTo(442, 4);
      // Written C5 (-2) = Concert Bb4
      expect(plan.notes[1].frequency).toBeCloseTo(midiToFrequency(70, 442), 4);
    });

    it('supports useInstrumentDefaultTranspose when transpose attribute is omitted', () => {
      const result = parseMarkup(`
        <music-staff id="tp" instrument="trumpet" clef="treble" meter="4/4">
          <music-measure id="m1">
            <music-note id="n1" pitch="C4" duration="whole"></music-note>
          </music-measure>
        </music-staff>
      `);
      expect(result.score.staves[0].transpose).toBeUndefined();
      const untransposed = createPlaybackPlan(result.score, 120);
      expect(untransposed.notes[0].frequency).toBeCloseTo(midiToFrequency(60), 4);

      const transposed = createPlaybackPlan(result.score, 120, undefined, [], { useInstrumentDefaultTranspose: true });
      expect(transposed.notes[0].frequency).toBeCloseTo(midiToFrequency(58), 4);
    });
  });

  describe('#11 phrase slurs & breath marks', () => {
    it('round-trips, validates, and plays phrase slurs across distinct pitches and breath marks', () => {
      const result = parseMarkup(`
        <music-staff id="s1" instrument="trumpet" clef="treble" meter="4/4">
          <music-measure id="m1">
            <music-note id="n1" pitch="C4" duration="quarter" slur="start"></music-note>
            <music-note id="n2" pitch="D4" duration="quarter" slur="continue"></music-note>
            <music-note id="n3" pitch="E4" duration="quarter" slur="end">
              <music-articulation id="br1" type="breath"></music-articulation>
            </music-note>
            <music-note id="n4" pitch="G4" duration="quarter"></music-note>
          </music-measure>
        </music-staff>
      `);
      expect(result.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
      const events = result.score.staves[0].measures[0].voices[0].events;
      expect(events.map(e => e.slur)).toEqual(['start', 'continue', 'end', undefined]);
      expect(events[2].markings?.[0]).toMatchObject({ kind: 'articulation', type: 'breath' });

      const roundTripped = parseMarkup(serializeScore(result.score));
      expect(roundTripped.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
      expect(roundTripped.score.staves[0].measures[0].voices[0].events[0].slur).toBe('start');
      expect(roundTripped.score.staves[0].measures[0].voices[0].events[2].markings?.[0]).toMatchObject({ kind: 'articulation', type: 'breath' });

      const plan = createPlaybackPlan(result.score, 120);
      expect(plan.notes).toHaveLength(4);
      // n1 is slurred out: full legato gate (1.0 * 0.5s = 0.5s)
      expect(plan.notes[0].end - plan.notes[0].start).toBeCloseTo(0.5, 4);
      expect(plan.notes[0].slurred).toBeUndefined();
      // n2 and n3 continue/end slur
      expect(plan.notes[1].slurred).toBe(true);
      expect(plan.notes[2].slurred).toBe(true);
      // n3 has a breath mark: shortens gate to 0.82 * 0.5s = 0.41s
      expect(plan.notes[2].end - plan.notes[2].start).toBeCloseTo(0.41, 4);
    });

    it('rejects orphan, unclosed, and rest slurs', () => {
      const orphan = parseMarkup(`<music-staff><music-measure><music-note id="a" pitch="C4" duration="whole" slur="end"></music-note></music-measure></music-staff>`);
      expect(orphan.diagnostics.some(d => d.code === 'orphan-slur')).toBe(true);

      const unclosed = parseMarkup(`<music-staff><music-measure><music-note id="a" pitch="C4" duration="whole" slur="start"></music-note></music-measure></music-staff>`);
      expect(unclosed.diagnostics.some(d => d.code === 'unclosed-slur')).toBe(true);

      const restSlur = parseMarkup(`<music-staff><music-measure><music-rest id="r" duration="half" slur="start"></music-rest><music-rest id="r2" duration="half" slur="end"></music-rest></music-measure></music-staff>`);
      expect(restSlur.diagnostics.some(d => d.code === 'invalid-slur')).toBe(true);
    });
  });

  describe('#12 <music-lyric> and <music-fingering> lanes', () => {
    it('parses, validates, describes, and round-trips lyrics (attribute and textContent) and fingerings', () => {
      const result = parseMarkup(`
        <music-staff id="s1" clef="treble" meter="4/4">
          <music-measure id="m1">
            <music-note id="n1" pitch="C4" duration="half">
              <music-lyric id="l1" verse="1" syllabic="begin">ド</music-lyric>
              <music-lyric id="l2" verse="2" text="La"></music-lyric>
              <music-fingering id="f1" placement="below">0</music-fingering>
            </music-note>
            <music-note id="n2" pitch="D4" duration="half">
              <music-lyric id="l3" text="レ" syllabic="end"></music-lyric>
              <music-fingering id="f2" text="1-3" placement="above"></music-fingering>
            </music-note>
          </music-measure>
        </music-staff>
      `);
      expect(result.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
      const [n1, n2] = result.score.staves[0].measures[0].voices[0].events;
      expect(n1.markings).toEqual([
        { id: 'l1', kind: 'lyric', text: 'ド', verse: 1, syllabic: 'begin' },
        { id: 'l2', kind: 'lyric', text: 'La', verse: 2, syllabic: 'single' },
        { id: 'f1', kind: 'fingering', text: '0', placement: 'below' },
      ]);
      expect(n2.markings).toEqual([
        { id: 'l3', kind: 'lyric', text: 'レ', verse: 1, syllabic: 'end' },
        { id: 'f2', kind: 'fingering', text: '1-3', placement: 'above' },
      ]);

      const html = serializeScore(result.score);
      expect(html).toContain('<music-lyric');
      expect(html).toContain('<music-fingering');
      const reparsed = parseMarkup(html);
      expect(reparsed.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
      expect(reparsed.score.staves[0].measures[0].voices[0].events[0].markings).toEqual(n1.markings);

      const text = describeScore(result.score);
      expect(text).toContain('lyric: ド');
      expect(text).toContain('lyric verse 2: La');
      expect(text).toContain('fingering 0');
    });

    it('rejects duplicate lyric verse on the same event and lyrics/fingerings on rests', () => {
      const dup = parseMarkup(`
        <music-staff><music-measure>
          <music-note id="n1" pitch="C4" duration="whole">
            <music-lyric id="l1" verse="1" text="do"></music-lyric>
            <music-lyric id="l2" verse="1" text="re"></music-lyric>
          </music-note>
        </music-measure></music-staff>
      `);
      expect(dup.diagnostics.some(d => d.code === 'duplicate-event-marking')).toBe(true);

      const onRest = parseMarkup(`
        <music-staff><music-measure>
          <music-rest id="r1" duration="whole">
            <music-lyric id="l1" text="ah"></music-lyric>
            <music-fingering id="f1" text="0"></music-fingering>
          </music-rest>
        </music-measure></music-staff>
      `);
      expect(onRest.diagnostics.filter(d => d.code === 'invalid-marking-context')).toHaveLength(2);
    });
  });

  describe('#10 non-destructive per-event highlight states & #13 i18n hooks', () => {
    it('applies and clears data-event-state on rendered SVG groups without mutating source HTML', () => {
      const el = document.createElement('music-staff') as MusicSurface;
      el.innerHTML = '<music-measure id="m1"><music-note id="n1" pitch="C4" duration="half"></music-note><music-note id="n2" pitch="D4" duration="half"></music-note></music-measure>';
      document.body.append(el);
      const beforeHtml = el.toHTML();
      const beforeRevision = el.renderRevision;

      // Simulate engraved SVG groups in .screen (happy-dom lacks Bravura font metrics for full VexFlow render)
      const screen = el.shadowRoot!.querySelector<HTMLElement>('.screen')!;
      const g1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g1.setAttribute('class', 'vf-music-event');
      g1.dataset.sourceId = 'n1';
      const g2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g2.setAttribute('class', 'vf-music-event');
      g2.dataset.sourceId = 'n2';
      screen.append(g1, g2);

      el.setEventStates({ n1: 'active', n2: 'sharp' });
      expect(g1.dataset.eventState).toBe('active');
      expect(g2.dataset.eventState).toBe('sharp');
      expect(el.toHTML()).toBe(beforeHtml);
      expect(el.renderRevision).toBe(beforeRevision);

      el.setEventStates(new Map([['n1', 'correct']]));
      expect(g1.dataset.eventState).toBe('correct');
      expect(g2.dataset.eventState).toBeUndefined();

      el.clearEventStates();
      expect(g1.dataset.eventState).toBeUndefined();
      expect(g2.dataset.eventState).toBeUndefined();
      el.remove();
    });

    it('supports localized describeScore() and MusicSurface lang/descriptionOptions + formatDiagnostic', async () => {
      const result = parseMarkup(`
        <music-staff id="tp" instrument="trumpet" transpose="-2" clef="treble" meter="4/4">
          <music-measure id="m1">
            <music-note id="n1" pitch="C4" duration="whole">
              <music-articulation id="br1" type="breath"></music-articulation>
            </music-note>
          </music-measure>
        </music-staff>
      `);
      expect(validateScore(result.score)).toEqual([]);

      // Direct messages override
      const jaDirect = describeScore(result.score, { messages: JA_SCORE_DESCRIPTION_MESSAGES });
      expect(jaDirect).toContain('楽譜');
      expect(jaDirect).toContain('ト音記号');
      expect(jaDirect).toContain('移調 -2半音');
      expect(jaDirect).toContain('ブレス');

      // Registered locale via BCP 47 tag
      registerScoreLocale('ja', JA_SCORE_DESCRIPTION_MESSAGES);
      const jaLocale = describeScore(result.score, { locale: 'ja-JP' });
      expect(jaLocale).toBe(jaDirect);

      // MusicSurface inherits lang="ja" and uses custom formatDiagnostic
      const surface = document.createElement('music-staff') as MusicSurface;
      surface.setAttribute('lang', 'ja');
      surface.descriptionOptions = {
        formatDiagnostic: diag => `【診断:${diag.code}】${diag.message}`,
      };
      surface.innerHTML = '<music-measure id="m1"><music-note id="bad" pitch="C4" duration="whole" slur="end"></music-note></music-measure>';
      document.body.append(surface);
      await surface.renderComplete;

      const shadow = surface.shadowRoot!;
      expect(shadow.querySelector('.surface')?.getAttribute('aria-label')).toBe('楽譜');
      expect(shadow.querySelector('.transcript summary')?.textContent).toBe('楽譜をテキストで読む');
      expect(shadow.querySelector('.diagnostics summary')?.textContent).toContain('楽譜の確認が必要です');
      expect(shadow.querySelector('.diagnostics li')?.textContent).toContain('【診断:orphan-slur】');
      surface.remove();
    });
  });

  describe('Author workspace support for transpose, slurs, breath, lyrics, and fingerings', () => {
    it('supports staff transpose, slur-events/clear-slurs, and lyric/fingering markings through EditorSession with single-step Undo', async () => {
      const { createProject } = await import('../src/authoring/project.js');
      const { EditorSession } = await import('../src/authoring/editor.js');
      const session = new EditorSession(createProject(`
        <music-system id="sys">
          <music-staff id="s1" label="Trumpet" instrument="trumpet" clef="treble" meter="4/4">
            <music-measure id="m1">
              <music-note id="n1" pitch="C4" duration="quarter"></music-note>
              <music-note id="n2" pitch="D4" duration="quarter"></music-note>
              <music-note id="n3" pitch="E4" duration="half"></music-note>
            </music-measure>
          </music-staff>
        </music-system>
      `));

      // 1. Staff transposition via set-staff and add-staff
      session.execute({ type: 'set-staff', staffId: 's1', label: 'B♭ Trumpet', clef: 'treble', key: 'C', notation: 'pitched', instrument: 'trumpet', transpose: -2 });
      expect(session.score.staves[0].transpose).toBe(-2);
      session.execute({ type: 'add-staff', label: 'Tenor Sax', clef: 'treble', key: 'C', notation: 'pitched', instrument: 'tenor-sax', transpose: -14 });
      expect(session.score.staves[1].transpose).toBe(-14);
      session.undo();
      expect(session.score.staves).toHaveLength(1);

      // 2. Phrase slurs via slur-events and clear-slurs
      session.execute({ type: 'slur-events', eventIds: ['n1', 'n2', 'n3'] });
      expect(session.score.staves[0].measures[0].voices[0].events.map(e => e.slur)).toEqual(['start', 'continue', 'end']);
      session.execute({ type: 'clear-slurs', eventIds: ['n2'] });
      expect(session.score.staves[0].measures[0].voices[0].events.map(e => e.slur)).toEqual([undefined, undefined, undefined]);
      session.undo();
      expect(session.score.staves[0].measures[0].voices[0].events.map(e => e.slur)).toEqual(['start', 'continue', 'end']);

      // 3. Breath articulation, lyric, and fingering via edit-event-markings
      session.execute({
        type: 'edit-event-markings',
        eventId: 'n1',
        edits: [
          { type: 'add', value: { kind: 'articulation', type: 'breath', placement: 'auto' } },
          { type: 'add', value: { kind: 'lyric', text: 'ド', verse: 1, syllabic: 'begin' } },
          { type: 'add', value: { kind: 'fingering', text: '1-3', placement: 'below' } },
        ],
      });
      const marks = session.score.staves[0].measures[0].voices[0].events[0].markings ?? [];
      expect(marks).toHaveLength(3);
      expect(marks[0]).toMatchObject({ kind: 'articulation', type: 'breath' });
      expect(marks[1]).toMatchObject({ kind: 'lyric', text: 'ド', verse: 1, syllabic: 'begin' });
      expect(marks[2]).toMatchObject({ kind: 'fingering', text: '1-3', placement: 'below' });

      // Update lyric & fingering in one transaction
      session.execute({
        type: 'edit-event-markings',
        eventId: 'n1',
        edits: [
          { type: 'update', markingId: marks[1].id, value: { kind: 'lyric', text: 'レ', verse: 2, syllabic: 'end' }, fields: ['text', 'verse', 'syllabic'] },
          { type: 'update', markingId: marks[2].id, value: { kind: 'fingering', text: '0', placement: 'above' }, fields: ['text', 'placement'] },
        ],
      });
      const updated = session.score.staves[0].measures[0].voices[0].events[0].markings ?? [];
      expect(updated[1]).toMatchObject({ kind: 'lyric', text: 'レ', verse: 2, syllabic: 'end' });
      expect(updated[2]).toMatchObject({ kind: 'fingering', text: '0', placement: 'above' });

      session.undo();
      expect(session.score.staves[0].measures[0].voices[0].events[0].markings?.[1]).toMatchObject({ kind: 'lyric', text: 'ド', verse: 1, syllabic: 'begin' });
    });
  });
});
