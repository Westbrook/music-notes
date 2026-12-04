// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { createProject } from '../src/authoring/project.js';
import { EditorSession } from '../src/authoring/editor.js';
import { InspectorForms } from '../src/authoring/inspector-forms.js';
import { mountAuthorFixture, releaseAuthorFixture } from './author-fixture.js';

afterEach(() => { releaseAuthorFixture(); });

function setup(source: string, selection: { selectionId?: string; rangeEventIds?: string[] }) {
  mountAuthorFixture();
  const session = new EditorSession(createProject(source));
  if (selection.selectionId) session.select(selection.selectionId);
  const firstStaff = session.score.staves[0];
  const cursor = session.cursor ?? { staffId: firstStaff.id, measureId: firstStaff.measures[0].id, voiceIndex: 0 };
  const forms = new InspectorForms({
    session,
    context: () => ({ mode: 'write', partId: 'score', cursor, selectionId: selection.selectionId, rangeEventIds: selection.rangeEventIds }),
    select: id => { session.select(id); },
  });
  forms.refresh();
  return {
    forms,
    preview: () => document.getElementById('tuplet-preview')?.textContent ?? '',
    setField: (id: string, value: string) => {
      const el = document.getElementById(id) as HTMLInputElement;
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    },
  };
}

describe('live tuplet unit and duration preview', () => {
  it('reports inferred unit and sounding duration for 5:3 quarter notes and updates live on ratio change', () => {
    const source = `<music-staff notation="three-roads"><music-measure meter="6/4" incomplete>
      <music-road id="r1" direction="lower" duration="quarter"></music-road>
      <music-road id="r2" direction="lower" duration="quarter"></music-road>
      <music-road id="r3" direction="higher" duration="quarter"></music-road>
      <music-road id="r4" direction="lower" duration="quarter"></music-road>
      <music-road id="r5" direction="same" duration="quarter"></music-road>
    </music-measure></music-staff>`;
    const h = setup(source, { selectionId: 'r1', rangeEventIds: ['r1', 'r2', 'r3', 'r4', 'r5'] });
    h.setField('tuplet-actual', '5');
    h.setField('tuplet-normal', '3');
    expect(h.preview()).toBe('5 quarter notes in the time of 3 quarter notes · sounds as dotted half (3/4 whole notes).');

    // Changing actual to 3 on 5 quarters infers non-standard unit 5/12.
    h.setField('tuplet-actual', '3');
    h.setField('tuplet-normal', '2');
    expect(h.preview()).toContain('non-standard unit (5/12)');
    h.forms.dispose();
  });

  it('handles mixed durations (quarter + eighth = 3 eighth-note units in 3:2)', () => {
    const source = `<music-staff><music-measure incomplete>
      <music-note id="n1" pitch="C4" duration="quarter"></music-note>
      <music-note id="n2" pitch="D4" duration="eighth"></music-note>
    </music-measure></music-staff>`;
    const h = setup(source, { selectionId: 'n1', rangeEventIds: ['n1', 'n2'] });
    expect(h.preview()).toBe('3 eighth notes in the time of 2 eighth notes · sounds as quarter (1/4 whole notes).');
    h.forms.dispose();
  });

  it('previews an existing tuplet group accurately', () => {
    const source = `<music-staff><music-measure incomplete>
      <music-tuplet id="t1" actual="5" normal="4">
        <music-note id="n1" pitch="C4" duration="sixteenth"></music-note>
        <music-note id="n2" pitch="D4" duration="sixteenth"></music-note>
        <music-note id="n3" pitch="E4" duration="sixteenth"></music-note>
        <music-note id="n4" pitch="F4" duration="sixteenth"></music-note>
        <music-note id="n5" pitch="G4" duration="sixteenth"></music-note>
      </music-tuplet>
    </music-measure></music-staff>`;
    const h = setup(source, { selectionId: 't1', rangeEventIds: ['n1', 'n2', 'n3', 'n4', 'n5'] });
    expect(h.preview()).toBe('5 sixteenth notes in the time of 4 sixteenth notes · sounds as quarter (1/4 whole notes).');
    h.forms.dispose();
  });
});
