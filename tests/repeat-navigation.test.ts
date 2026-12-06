// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { readScore, serializeScore } from '../src/dom/index.js';
import { parseEndingPasses } from '../src/model/index.js';
import {
  createPlaybackPlan,
  expandNavigationOrder,
  expandRepeatOrder,
  expandScorePlaybackOrder,
  realizationStepKey,
} from '../src/authoring/playback-plan.js';
import {
  DeterministicMockProvider,
  prepareRoadPlan,
} from '../src/authoring/road-realization-engine.js';
import { realizeScoreWithProvider } from '../src/authoring/road-realization-ollama.js';
import { applyCommand } from '../src/authoring/commands.js';

function parseHtml(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html.trim();
  const root = host.firstElementChild!;
  return { root, result: readScore(root) };
}

describe('repeat counts, volta endings, and D.C./D.S./Segno/Coda/Fine navigation', () => {
  it('parses, validates, and serializes repeat-count, ending, nav-marker, and nav-jump', () => {
    const html = `
      <music-system id="sys">
        <music-staff id="s1" clef="treble" key="C" meter="4/4">
          <music-measure id="m1" number="1" repeat-start nav-marker="segno">
            <music-note id="n1" pitch="C4" duration="whole"></music-note>
          </music-measure>
          <music-measure id="m2" number="2" ending="1, 2" end-bar="repeat-end" repeat-count="2" nav-jump="to-coda">
            <music-note id="n2" pitch="D4" duration="whole"></music-note>
          </music-measure>
          <music-measure id="m3" number="3" ending="3" nav-jump="ds-al-coda">
            <music-note id="n3" pitch="E4" duration="whole"></music-note>
          </music-measure>
          <music-measure id="m4" number="4" nav-marker="coda" end-bar="final">
            <music-note id="n4" pitch="G4" duration="whole"></music-note>
          </music-measure>
        </music-staff>
      </music-system>`;
    const { result } = parseHtml(html);
    expect(result.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
    const measures = result.score.staves[0].measures;
    expect(measures[0].repeatStart).toBe(true);
    expect(measures[0].navMarker).toBe('segno');
    expect(measures[1].endBar).toBe('repeat-end');
    expect(measures[1].repeatCount).toBe(2);
    expect(measures[1].ending).toBe('1, 2');
    expect(measures[1].navJump).toBe('to-coda');
    expect(measures[2].ending).toBe('3');
    expect(measures[2].navJump).toBe('ds-al-coda');
    expect(measures[3].navMarker).toBe('coda');

    const serialized = serializeScore(result.score);
    expect(serialized).toContain('repeat-count="2"');
    expect(serialized).toContain('ending="1, 2"');
    expect(serialized).toContain('nav-marker="segno"');
    expect(serialized).toContain('nav-jump="to-coda"');
    expect(serialized).toContain('nav-jump="ds-al-coda"');
    expect(serialized).toContain('nav-marker="coda"');

    // Roundtrip cleanly
    const roundtrip = parseHtml(serialized).result;
    expect(roundtrip.diagnostics.filter(d => d.severity === 'error')).toEqual([]);
    expect(roundtrip.score.staves[0].measures[1].repeatCount).toBe(2);
    expect(roundtrip.score.staves[0].measures[1].ending).toBe('1, 2');
  });

  it('rejects repeat-count without repeat-end and invalid ending syntax', () => {
    const badCount = parseHtml(`
      <music-system id="sys"><music-staff id="s1" meter="4/4">
        <music-measure id="m1" number="1" repeat-count="2"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure>
      </music-staff></music-system>`).result;
    expect(badCount.diagnostics.some(d => d.code === 'repeat-count-without-repeat-end')).toBe(true);

    const badEnding = parseHtml(`
      <music-system id="sys"><music-staff id="s1" meter="4/4">
        <music-measure id="m1" number="1" ending="abc"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure>
      </music-staff></music-system>`).result;
    expect(badEnding.diagnostics.some(d => d.code === 'invalid-ending')).toBe(true);
    expect(parseEndingPasses('1, 2')).toEqual([1, 2]);
    expect(parseEndingPasses('1-3')).toEqual([1, 2, 3]);
    expect(parseEndingPasses('0')).toBeNull();
  });

  it('treats repeat-count="2" (2x notation) as repeating twice (playing 3 times total)', () => {
    // 3 measures: m0, m1 (repeat-end, repeatCount=2), m2
    expect(expandRepeatOrder(3, () => false, i => i === 1, i => (i === 1 ? 2 : 1)))
      .toEqual([0, 1, 0, 1, 0, 1, 2]);
    // Standard repeat (repeatCount=1) plays 2 times
    expect(expandRepeatOrder(3, () => false, i => i === 1))
      .toEqual([0, 1, 0, 1, 2]);
    // Repeat-start anchor in middle of piece
    expect(expandRepeatOrder(4, i => i === 1, i => i === 2, i => (i === 2 ? 2 : 1)))
      .toEqual([0, 1, 2, 1, 2, 1, 2, 3]);
  });

  it('expands 1st and 2nd endings and multi-pass volta endings', () => {
    const seq = expandNavigationOrder([
      { repeatStart: true, repeatEnd: false, repeatCount: 0, endingPasses: null },
      { repeatStart: false, repeatEnd: true, repeatCount: 1, endingPasses: [1] },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: [2] },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null },
    ]);
    expect(seq).toEqual([0, 1, 0, 2, 3]);

    const multi = expandNavigationOrder([
      { repeatStart: true, repeatEnd: false, repeatCount: 0, endingPasses: null },
      { repeatStart: false, repeatEnd: true, repeatCount: 2, endingPasses: [1, 2] },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: [3] },
    ]);
    expect(multi).toEqual([0, 1, 0, 1, 0, 2]);
  });

  it('expands D.C. al Fine, D.S. al Fine, and D.S. al Coda', () => {
    // D.C. al Fine: m0, m1 (Fine), m2 (D.C. al Fine) -> [0, 1, 2, 0, 1]
    expect(expandNavigationOrder([
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navJump: 'fine' },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navJump: 'dc-al-fine' },
    ])).toEqual([0, 1, 2, 0, 1]);

    // D.S. al Coda: m0, m1 (Segno), m2 (To Coda), m3 (D.S. al Coda), m4 (Coda) -> [0, 1, 2, 3, 1, 2, 4]
    expect(expandNavigationOrder([
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navMarker: 'segno' },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navJump: 'to-coda' },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navJump: 'ds-al-coda' },
      { repeatStart: false, repeatEnd: false, repeatCount: 0, endingPasses: null, navMarker: 'coda' },
    ])).toEqual([0, 1, 2, 3, 1, 2, 4]);
  });

  it('realizes fresh Three Roads notes on each repeated pass using expanded history', async () => {
    // One 2-beat measure with two "higher" road notes, repeated twice (repeat-count="2" -> 3 passes = 6 notes, strictly ascending!)
    const { result } = parseHtml(`
      <music-system id="sys">
        <music-staff id="s1" notation="three-roads" meter="2/4">
          <music-measure id="m1" number="1" repeat-start end-bar="repeat-end" repeat-count="2">
            <music-road id="r1" direction="higher" duration="quarter"></music-road>
            <music-road id="r2" direction="higher" duration="quarter"></music-road>
          </music-measure>
        </music-staff>
      </music-system>`);
    expect(result.diagnostics).toEqual([]);
    expect(expandScorePlaybackOrder(result.score).sequence).toEqual([0, 0, 0]);

    const plan = prepareRoadPlan(result.score);
    // 3 passes * 2 quarter notes = 6 distinct chronological onset batches
    expect(plan.totalOnsets).toBe(6);

    const realized = await realizeScoreWithProvider(
      plan,
      { provider: 'mock', baseUrl: '', model: 'mock', styleText: '', staffRanges: new Map() },
      new DeterministicMockProvider(),
      { runId: 'test-repeat-run', signal: new AbortController().signal },
    );

    const p0r1 = realized.overlay.get(realizationStepKey(0, 'r1'))!;
    const p0r2 = realized.overlay.get(realizationStepKey(0, 'r2'))!;
    const p1r1 = realized.overlay.get(realizationStepKey(1, 'r1'))!;
    const p1r2 = realized.overlay.get(realizationStepKey(1, 'r2'))!;
    const p2r1 = realized.overlay.get(realizationStepKey(2, 'r1'))!;
    const p2r2 = realized.overlay.get(realizationStepKey(2, 'r2'))!;

    // Every note must be strictly higher than the previous note across all 3 passes!
    expect(p0r2).toBeGreaterThan(p0r1);
    expect(p1r1).toBeGreaterThan(p0r2);
    expect(p1r2).toBeGreaterThan(p1r1);
    expect(p2r1).toBeGreaterThan(p1r2);
    expect(p2r2).toBeGreaterThan(p2r1);

    // Playback plan uses the 6 distinct step-scoped pitches
    const playback = createPlaybackPlan(result.score, 120, realized.overlay);
    expect(playback.notes).toHaveLength(6);
    const freqs = playback.notes.map(n => n.frequency);
    for (let i = 1; i < freqs.length; i++) {
      expect(freqs[i]).toBeGreaterThan(freqs[i - 1]);
    }
  });

  it('applies set-measure repeat-count, ending, nav-marker, and nav-jump commands and clears repeat-count when leaving repeat-end', () => {
    const { root } = parseHtml(`<music-system id="sys"><music-staff id="s1" meter="4/4"><music-measure id="m1" number="1"><music-note id="n1" pitch="C4" duration="whole"></music-note></music-measure></music-staff></music-system>`);
    applyCommand(root, {
      type: 'set-measure',
      measureId: 'm1',
      values: {
        endBar: 'repeat-end',
        repeatCount: 3,
        ending: '1',
        navMarker: 'segno',
        navJump: 'to-coda',
      },
    });
    const m1 = root.querySelector('#m1')!;
    expect(m1.getAttribute('end-bar')).toBe('repeat-end');
    expect(m1.getAttribute('repeat-count')).toBe('3');
    expect(m1.getAttribute('ending')).toBe('1');
    expect(m1.getAttribute('nav-marker')).toBe('segno');
    expect(m1.getAttribute('nav-jump')).toBe('to-coda');

    applyCommand(root, {
      type: 'set-measure',
      measureId: 'm1',
      values: { endBar: 'single' },
    });
    expect(m1.hasAttribute('repeat-count')).toBe(false);
  });
});
