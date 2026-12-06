// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { readScore, serializeScore } from '../src/dom/index.js';
import { INSTRUMENT_IDS, INSTRUMENTS } from '../src/model/index.js';
import { applyCommand } from '../src/authoring/commands.js';
import { createProject, importProject, parseSource, serializeProject } from '../src/authoring/project.js';
import { createPlaybackPlan } from '../src/authoring/playback-plan.js';

describe('part and staff instruments', () => {
  it('defines the six requested instruments and round-trips them through DOM and serialization', () => {
    expect(INSTRUMENT_IDS).toEqual(['piano', 'guitar', 'bass', 'trumpet', 'trombone', 'tenor-sax']);
    expect(INSTRUMENTS).toHaveLength(6);

    for (const id of INSTRUMENT_IDS) {
      const root = parseSource(`<music-staff id="s1" label="Part" instrument="${id}" clef="treble" key="C" meter="4/4">
        <music-measure id="m1"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure>
      </music-staff>`);
      const parsed = readScore(root);
      expect(parsed.diagnostics).toEqual([]);
      expect(parsed.score.staves[0].instrument).toBe(id);
      const serialized = serializeScore(parsed.score);
      expect(serialized).toContain(`instrument="${id}"`);
    }
  });

  it('rejects unknown staff instruments with a diagnostic', () => {
    expect(() => parseSource(`<music-staff id="s1" label="Part" instrument="kazoo" clef="treble" key="C" meter="4/4">
      <music-measure id="m1"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure>
    </music-staff>`)).toThrow(/instrument/i);
  });

  it('sets, updates, and clears staff instrument via set-staff and add-staff commands', () => {
    const root = parseSource(`<music-system id="sys" meter="4/4">
      <music-staff id="s1" label="Horn" clef="treble" key="C">
        <music-measure id="m1"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure>
      </music-staff>
    </music-system>`);
    applyCommand(root, { type: 'set-staff', staffId: 's1', label: 'Trumpet', clef: 'treble', key: 'C', instrument: 'trumpet' });
    expect(readScore(root).score.staves[0].instrument).toBe('trumpet');

    applyCommand(root, { type: 'add-staff', label: 'Bass', clef: 'bass', key: 'C', instrument: 'bass' });
    const afterAdd = readScore(root);
    expect(afterAdd.diagnostics).toEqual([]);
    expect(afterAdd.score.staves).toHaveLength(2);
    expect(afterAdd.score.staves[1].instrument).toBe('bass');

    applyCommand(root, { type: 'set-staff', staffId: 's1', label: 'Trumpet', clef: 'treble', key: 'C', instrument: '' });
    expect(readScore(root).score.staves[0].instrument).toBeUndefined();
  });

  it('persists PartDefinition.instrument across project serialization and import', () => {
    const project = createProject(
      `<music-staff id="s1" label="Tenor" instrument="tenor-sax" clef="treble" key="C" meter="4/4">
        <music-measure id="m1"><music-note id="n1" pitch="D4" duration="whole"></music-note></music-measure>
      </music-staff>`,
      'Sax Etude',
      [{ id: 'p1', label: 'Tenor sax', staffIds: ['s1'], instrument: 'tenor-sax' }],
    );
    const json = serializeProject(project);
    const reimported = importProject(json);
    expect(reimported.parts[0].instrument).toBe('tenor-sax');
  });

  it('passes staff instruments and staff indices into the playback plan for multi-part scores', () => {
    const root = parseSource(`<music-system id="sys" meter="4/4">
      <music-staff id="piano" label="Piano" instrument="piano" clef="treble" key="C">
        <music-measure id="m1">
          <music-chord id="c1" pitches="C4 E4 G4" duration="whole"></music-chord>
        </music-measure>
      </music-staff>
      <music-staff id="bass" label="Bass" instrument="bass" clef="bass" key="C">
        <music-measure id="m2">
          <music-note id="b1" pitch="C2" duration="whole"></music-note>
        </music-measure>
      </music-staff>
    </music-system>`);
    const plan = createPlaybackPlan(readScore(root).score);
    expect(plan.staffCount).toBe(2);
    expect(plan.notes).toHaveLength(4);
    const pianoNotes = plan.notes.filter(n => n.instrument === 'piano');
    const bassNotes = plan.notes.filter(n => n.instrument === 'bass');
    expect(pianoNotes).toHaveLength(3);
    expect(pianoNotes.every(n => n.staffIndex === 0)).toBe(true);
    expect(bassNotes).toHaveLength(1);
    expect(bassNotes[0].staffIndex).toBe(1);
  });
});

describe('simultaneous notes on the same staff (chords and multi-voice)', () => {
  it('promotes a note to a chord, sorts pitches low-to-high, and demotes back to a note on removal', () => {
    const root = parseSource(`<music-staff id="guitar" label="Guitar" instrument="guitar" clef="treble" key="C" meter="4/4">
      <music-measure id="m1">
        <music-note id="n1" pitch="G4" duration="quarter" stem="up">
          <music-articulation id="a1" type="accent"></music-articulation>
        </music-note>
        <music-rest id="r1" duration="half" dots="1"></music-rest>
      </music-measure>
    </music-staff>`);

    applyCommand(root, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'C4', mode: 'add' });
    applyCommand(root, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'E4', mode: 'add' });
    let parsed = readScore(root);
    expect(parsed.diagnostics).toEqual([]);
    let event = parsed.score.staves[0].measures[0].voices[0].events[0];
    expect(event.kind).toBe('chord');
    expect(event.id).toBe('n1');
    expect(event.stem).toBe('up');
    expect(event.markings?.map(m => m.id)).toEqual(['a1']);
    expect(event.pitches.map(p => `${p.step}${p.octave}`)).toEqual(['C4', 'E4', 'G4']);

    // Toggle removes E4, leaving C4 G4
    applyCommand(root, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'E4', mode: 'toggle' });
    // Remove G4 -> demotes back to single music-note C4
    applyCommand(root, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'G4', mode: 'remove' });
    parsed = readScore(root);
    expect(parsed.diagnostics).toEqual([]);
    event = parsed.score.staves[0].measures[0].voices[0].events[0];
    expect(event.kind).toBe('note');
    expect(event.id).toBe('n1');
    expect(event.pitches.map(p => `${p.step}${p.octave}`)).toEqual(['C4']);
    expect(event.markings?.map(m => m.id)).toEqual(['a1']);
  });

  it('rejects removing the last pitch of a single note and rejects tied chord pitch changes', () => {
    const root = parseSource(`<music-staff id="piano" label="Piano" instrument="piano" clef="treble" key="C" meter="4/4">
      <music-measure id="m1">
        <music-note id="n1" pitch="C4" duration="half" tie="start"></music-note>
        <music-note id="n2" pitch="C4" duration="half" tie="end"></music-note>
      </music-measure>
    </music-staff>`);
    expect(() => applyCommand(root, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'E4', mode: 'add' }))
      .toThrow(/tied/i);

    const untied = parseSource(`<music-staff id="piano" label="Piano" instrument="piano" clef="treble" key="C" meter="4/4">
      <music-measure id="m1">
        <music-note id="n1" pitch="C4" duration="whole"></music-note>
      </music-measure>
    </music-staff>`);
    expect(() => applyCommand(untied, { type: 'toggle-chord-pitch', eventId: 'n1', pitch: 'C4', mode: 'remove' }))
      .toThrow(/at least one pitch/i);
  });

  it('plays simultaneous notes from both chords and multiple voices on one staff', () => {
    const root = parseSource(`<music-staff id="piano" label="Piano" instrument="piano" clef="treble" key="C" meter="4/4">
      <music-measure id="m1">
        <music-voice id="v1">
          <music-chord id="c1" pitches="E4 G4 C5" duration="half"></music-chord>
          <music-rest id="r1" duration="half"></music-rest>
        </music-voice>
        <music-voice id="v2">
          <music-note id="b1" pitch="C3" duration="whole"></music-note>
        </music-voice>
      </music-measure>
    </music-staff>`);
    const plan = createPlaybackPlan(readScore(root).score);
    expect(plan.notes).toHaveLength(4);
    expect(plan.notes.every(n => n.start === 0 && n.instrument === 'piano')).toBe(true);
  });
});
