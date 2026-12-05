import { describe, expect, it } from 'vitest';
import { readScore } from '../src/dom/index.js';
import { validateScore } from '../src/model/index.js';
import { parseSource } from '../src/authoring/project.js';
import { applyCommand } from '../src/authoring/commands.js';
import { buildScoreContextMenuModel } from '../src/authoring/score-context-menu.js';
import type { ScoreContextMenuSubmenu } from '../src/authoring/score-context-menu.js';

function parse(html: string) {
  const source = parseSource(html);
  return { source, score: readScore(source).score };
}

function assertValid(source: Element) {
  const { score } = readScore(source);
  const errors = validateScore(score).filter(d => d.severity === 'error');
  expect(errors).toEqual([]);
  return score;
}

describe('rebeam-events command', () => {
  const fourSixteenths = `<music-staff id="s1">
    <music-measure meter="4/4">
      <music-note id="n1" pitch="C4" duration="sixteenth"></music-note>
      <music-note id="n2" pitch="D4" duration="sixteenth"></music-note>
      <music-note id="n3" pitch="E4" duration="sixteenth"></music-note>
      <music-note id="n4" pitch="F4" duration="sixteenth"></music-note>
      <music-rest id="r1" duration="half" dots="1"></music-rest>
    </music-measure>
  </music-staff>`;

  it('beams together, groups 2+2, resets to auto, and breaks beams cleanly', () => {
    const { source } = parse(fourSixteenths);

    applyCommand(source, { type: 'rebeam-events', eventIds: ['n1', 'n2', 'n3', 'n4'], mode: 'groups', groups: [4] });
    let score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.slice(0, 4).map(e => e.beam)).toEqual(['start', 'continue', 'continue', 'end']);

    applyCommand(source, { type: 'rebeam-events', eventIds: ['n1', 'n2', 'n3', 'n4'], mode: 'groups', groups: [2, 2] });
    score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.slice(0, 4).map(e => e.beam)).toEqual(['start', 'end', 'start', 'end']);

    applyCommand(source, { type: 'rebeam-events', eventIds: ['n1', 'n2', 'n3', 'n4'], mode: 'none' });
    score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.slice(0, 4).map(e => e.beam)).toEqual(['none', 'none', 'none', 'none']);

    applyCommand(source, { type: 'rebeam-events', eventIds: ['n1', 'n2', 'n3', 'n4'], mode: 'auto' });
    score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.slice(0, 4).map(e => e.beam)).toEqual(['auto', 'auto', 'auto', 'auto']);
  });

  it('supports 2+3 and 3+2 groupings in 5/8 and cleans up outer beams when rebeaming a subrange', () => {
    const fiveEighths = `<music-staff id="s1">
      <music-measure meter="5/8">
        <music-note id="n1" pitch="C4" duration="eighth" beam="start"></music-note>
        <music-note id="n2" pitch="D4" duration="eighth" beam="continue"></music-note>
        <music-note id="n3" pitch="E4" duration="eighth" beam="continue"></music-note>
        <music-note id="n4" pitch="F4" duration="eighth" beam="continue"></music-note>
        <music-note id="n5" pitch="G4" duration="eighth" beam="end"></music-note>
      </music-measure>
    </music-staff>`;
    const { source } = parse(fiveEighths);

    applyCommand(source, { type: 'rebeam-events', eventIds: ['n1', 'n2', 'n3', 'n4', 'n5'], mode: 'groups', groups: [2, 3] });
    let score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.map(e => e.beam)).toEqual(['start', 'end', 'start', 'continue', 'end']);

    // Rebeaming just n3..n4 breaks the old 3-note group cleanly so n5 isn't an orphan beam="end".
    applyCommand(source, { type: 'rebeam-events', eventIds: ['n3', 'n4'], mode: 'groups', groups: [2] });
    score = assertValid(source);
    expect(score.staves[0].measures[0].voices[0].events.map(e => e.beam)).toEqual(['start', 'end', 'start', 'end', 'auto']);
  });
});

describe('restructure-events command', () => {
  it('splits a dotted quarter note into tied segments preserving exact duration and merges back', () => {
    const html = `<music-staff id="s1">
      <music-measure meter="4/4">
        <music-note id="n1" pitch="E4" duration="quarter" dots="1"></music-note>
        <music-rest id="r1" duration="eighth"></music-rest>
        <music-rest id="r2" duration="half"></music-rest>
      </music-measure>
    </music-staff>`;
    const { source } = parse(html);

    applyCommand(source, {
      type: 'restructure-events',
      eventIds: ['n1'],
      segments: [{ duration: 'eighth', dots: 0 }, { duration: 'quarter', dots: 0 }],
    });
    let score = assertValid(source);
    const events = score.staves[0].measures[0].voices[0].events;
    expect(events).toHaveLength(4);
    expect(events[0].id).toBe('n1');
    expect(events[0].duration).toBe('eighth');
    expect(events[0].tie).toBe('start');
    expect(events[1].duration).toBe('quarter');
    expect(events[1].tie).toBe('end');

    // Merge the tied eighth + quarter back into a dotted quarter.
    applyCommand(source, {
      type: 'restructure-events',
      eventIds: [events[0].id, events[1].id],
      segments: [{ duration: 'quarter', dots: 1 }],
    });
    score = assertValid(source);
    const merged = score.staves[0].measures[0].voices[0].events;
    expect(merged).toHaveLength(3);
    expect(merged[0].id).toBe('n1');
    expect(merged[0].duration).toBe('quarter');
    expect(merged[0].dots).toBe(1);
    expect(merged[0].tie).toBe('none');
  });

  it('splits rests without ties and splits Three Roads events on the same line', () => {
    const html = `<music-staff id="s1" notation="three-roads">
      <music-measure meter="4/4">
        <music-road id="rd1" direction="higher" duration="half"></music-road>
        <music-rest id="r1" duration="half"></music-rest>
      </music-measure>
    </music-staff>`;
    const { source } = parse(html);

    applyCommand(source, {
      type: 'restructure-events',
      eventIds: ['rd1'],
      segments: [{ duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }],
    });
    applyCommand(source, {
      type: 'restructure-events',
      eventIds: ['r1'],
      segments: [{ duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }],
    });
    const score = assertValid(source);
    const events = score.staves[0].measures[0].voices[0].events;
    expect(events).toHaveLength(4);
    expect(events[0].pitchDirection).toBe('higher');
    expect(events[1].pitchDirection).toBe('higher');
    expect(events[0].tie).toBe('start');
    expect(events[1].tie).toBe('end');
    expect(events[2].kind).toBe('rest');
    expect(events[2].tie).toBe('none');
    expect(events[3].kind).toBe('rest');
    expect(events[3].tie).toBe('none');
  });

  it('rejects duration-changing splits and untied note merges', () => {
    const html = `<music-staff id="s1">
      <music-measure meter="4/4">
        <music-note id="n1" pitch="C4" duration="quarter"></music-note>
        <music-note id="n2" pitch="C4" duration="quarter"></music-note>
        <music-rest id="r1" duration="half"></music-rest>
      </music-measure>
    </music-staff>`;
    const { source } = parse(html);

    expect(() => applyCommand(source, {
      type: 'restructure-events',
      eventIds: ['n1'],
      segments: [{ duration: 'quarter', dots: 0 }, { duration: 'eighth', dots: 0 }],
    })).toThrow(/preserve the exact total written duration/i);

    expect(() => applyCommand(source, {
      type: 'restructure-events',
      eventIds: ['n1', 'n2'],
      segments: [{ duration: 'half', dots: 0 }],
    })).toThrow(/tied together/i);
  });
});

describe('buildScoreContextMenuModel', () => {
  it('builds Convert, Restructure splits, and no Beaming for a single dotted quarter note', () => {
    const { score } = parse(`<music-staff id="s1">
      <music-measure meter="4/4">
        <music-note id="n1" pitch="C4" duration="quarter" dots="1"></music-note>
        <music-rest id="r1" duration="eighth"></music-rest>
        <music-rest id="r2" duration="half"></music-rest>
      </music-measure>
    </music-staff>`);

    const model = buildScoreContextMenuModel(score, ['n1']);
    expect(model.map(e => e.label)).toEqual(['Convert to Rest', 'Restructure duration']);
    const restructure = model[1] as ScoreContextMenuSubmenu;
    expect(restructure.items.map(i => i.label)).toEqual([
      'Split: quarter + eighth (tied)',
      'Split: eighth + quarter (tied)',
      'Split: 3 × eighth (tied)',
    ]);
  });

  it('builds Combine merge option for tied eighth + quarter and Convert to Note for rests', () => {
    const { score } = parse(`<music-staff id="s1">
      <music-measure meter="4/4">
        <music-note id="n1" pitch="C4" duration="eighth" tie="start"></music-note>
        <music-note id="n2" pitch="C4" duration="quarter" tie="end"></music-note>
        <music-rest id="r1" duration="eighth"></music-rest>
        <music-rest id="r2" duration="half"></music-rest>
      </music-measure>
    </music-staff>`);

    const tiedModel = buildScoreContextMenuModel(score, ['n1', 'n2']);
    expect(tiedModel.map(e => e.label)).toEqual(['Untie', 'Tuplet…', 'Restructure duration']);
    const restructure = tiedModel[2] as ScoreContextMenuSubmenu;
    expect(restructure.items.map(i => i.label)).toEqual(['Combine into dotted quarter']);

    const restModel = buildScoreContextMenuModel(score, ['r2']);
    expect(restModel[0].label).toBe('Convert to Note');
    const restSplits = restModel[1] as ScoreContextMenuSubmenu;
    expect(restSplits.items[0].label).toBe('Split: 2 × quarter');
  });

  it('builds Beaming submenu with idiomatic groupings for 4 sixteenths and 5 eighths in 5/8', () => {
    const four = parse(`<music-staff id="s1">
      <music-measure meter="4/4">
        <music-note id="n1" pitch="C4" duration="sixteenth"></music-note>
        <music-note id="n2" pitch="C4" duration="sixteenth"></music-note>
        <music-note id="n3" pitch="C4" duration="sixteenth"></music-note>
        <music-note id="n4" pitch="C4" duration="sixteenth"></music-note>
        <music-rest id="r1" duration="half" dots="1"></music-rest>
      </music-measure>
    </music-staff>`).score;

    const fourModel = buildScoreContextMenuModel(four, ['n1', 'n2', 'n3', 'n4']);
    expect(fourModel.map(e => e.label)).toEqual(['Convert to Rest', 'Tie', 'Tuplet…', 'Beaming']);
    const fourBeaming = fourModel[3] as ScoreContextMenuSubmenu;
    expect(fourBeaming.items.map(i => i.label)).toEqual([
      'Beam together (4)',
      'Group 2 + 2',
      'Follow meter (Auto)',
      'Break beams (No beam)',
    ]);

    const five = parse(`<music-staff id="s1">
      <music-measure meter="5/8">
        <music-note id="n1" pitch="C4" duration="eighth"></music-note>
        <music-note id="n2" pitch="D4" duration="eighth"></music-note>
        <music-note id="n3" pitch="E4" duration="eighth"></music-note>
        <music-note id="n4" pitch="F4" duration="eighth"></music-note>
        <music-note id="n5" pitch="G4" duration="eighth"></music-note>
      </music-measure>
    </music-staff>`).score;

    const fiveModel = buildScoreContextMenuModel(five, ['n1', 'n2', 'n3', 'n4', 'n5']);
    const fiveBeaming = fiveModel.find(e => e.label === 'Beaming') as ScoreContextMenuSubmenu;
    expect(fiveBeaming.items.map(i => i.label)).toEqual([
      'Beam together (5)',
      'Group 2 + 3',
      'Group 3 + 2',
      'Follow meter (Auto)',
      'Break beams (No beam)',
    ]);
  });
});
