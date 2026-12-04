import { describe, expect, it } from 'vitest';
import { readScore } from '../src/dom/index.js';
import { parseSource } from '../src/authoring/project.js';
import {
  applyResolvedBatch,
  buildLookahead,
  computeBatchTargets,
  DEFAULT_STAFF_RANGE,
  DeterministicMockProvider,
  InfeasibleRangeError,
  prepareRoadPlan,
  scoreHasRoadEvents,
  validateBatchPitches,
} from '../src/authoring/road-realization-engine.js';
import { createPlaybackPlan } from '../src/authoring/playback-plan.js';

function parse(html: string) {
  return readScore(parseSource(html)).score;
}

async function realizeWithMock(html: string, staffRanges = new Map<string, { minMidi: number; maxMidi: number }>()) {
  const score = parse(html);
  const plan = prepareRoadPlan(score, staffRanges);
  const provider = new DeterministicMockProvider();
  const overlay = new Map<string, number>();
  const lastMain = new Map<string, number>();
  const history: { onsetRational: string; notes: readonly { staffId: string; voiceIndex: number; mainMidi: number }[] }[] = [];

  for (const batch of plan.batches) {
    const targets = computeBatchTargets(batch, lastMain);
    const result = await provider.realizeBatch({
      runId: 'test-run',
      batchIndex: batch.batchIndex,
      totalBatches: plan.totalOnsets,
      measureNumber: batch.measureNumber,
      onsetRational: batch.onsetKey,
      targets,
      simultaneousPitched: batch.simultaneousPitched,
      recentHistory: history,
      lookahead: buildLookahead(batch, plan.voiceDirections),
      attempt: 1,
      retryNonce: 'nonce-1',
    });
    const validated = validateBatchPitches(targets, result.pitches);
    expect(validated.ok).toBe(true);
    if (!validated.ok) throw new Error(validated.detail);
    applyResolvedBatch(batch, validated.resolved, overlay, lastMain, plan.tieChains, history);
  }
  return { score, plan, overlay };
}

describe('road-realization-engine', () => {
  it('detects Three Roads events vs pitched-only scores', () => {
    expect(scoreHasRoadEvents(parse('<music-staff><music-measure><music-note pitch="C4" duration="whole"></music-note></music-measure></music-staff>'))).toBe(false);
    expect(scoreHasRoadEvents(parse('<music-staff notation="three-roads"><music-measure><music-road direction="same" duration="whole"></music-road></music-measure></music-staff>'))).toBe(true);
  });

  it('propagates backward feasible bounds so ascending runs never trap a voice', async () => {
    // 6 consecutive higher attacks inside a 6-semitone range (60..66) has exact 1-semitone steps.
    const html = `<music-staff id="s1" notation="three-roads" label="Lead">
      <music-measure incomplete>
        <music-road id="r1" direction="same" duration="eighth"></music-road>
        <music-road id="r2" direction="higher" duration="eighth"></music-road>
        <music-road id="r3" direction="higher" duration="eighth"></music-road>
        <music-road id="r4" direction="higher" duration="eighth"></music-road>
        <music-road id="r5" direction="higher" duration="eighth"></music-road>
        <music-road id="r6" direction="higher" duration="eighth"></music-road>
        <music-road id="r7" direction="higher" duration="eighth"></music-road>
      </music-measure>
    </music-staff>`;
    const { overlay, plan } = await realizeWithMock(html, new Map([['s1', { minMidi: 60, maxMidi: 66 }]]));
    expect(plan.notices).toEqual([]);
    expect(['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'].map(id => overlay.get(id))).toEqual([60, 61, 62, 63, 64, 65, 66]);
  });

  it('uses per-voice ±3 semitone soft headspace when strict range is slightly too narrow, and fails fast if still impossible', async () => {
    // 8 ascending attacks need 7 semitones; strict range 60..64 (4 semitones) fails, ±3 (57..67 = 10 semitones) succeeds.
    const tight = `<music-staff id="s1" notation="three-roads" label="Flute">
      <music-measure incomplete>
        <music-road id="r1" direction="same" duration="sixteenth"></music-road>
        <music-road id="r2" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r3" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r4" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r5" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r6" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r7" direction="higher" duration="sixteenth"></music-road>
        <music-road id="r8" direction="higher" duration="sixteenth"></music-road>
      </music-measure>
    </music-staff>`;
    const { plan, overlay } = await realizeWithMock(tight, new Map([['s1', { minMidi: 60, maxMidi: 64 }]]));
    expect(plan.notices).toEqual(['Expanded Flute range by ±3 semitones to fit the written contour.']);
    const seq = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8'].map(id => overlay.get(id)!);
    for (let i = 1; i < seq.length; i++) expect(seq[i]).toBeGreaterThan(seq[i - 1]);

    // Impossible even with ±3: wide #13 above (+22) and b13 below (-20) = 42 semitones inside a 10-semitone range.
    const impossible = `<music-staff id="s1" notation="three-roads" label="Flute">
      <music-measure>
        <music-road id="r1" direction="same" duration="whole">
          <music-interval value="#13" placement="above"></music-interval>
          <music-interval value="b13" placement="below"></music-interval>
        </music-road>
      </music-measure>
    </music-staff>`;
    expect(() => prepareRoadPlan(parse(impossible), new Map([['s1', { minMidi: 50, maxMidi: 60 }]]))).toThrow(InfeasibleRangeError);
  });

  it('groups simultaneous cross-staff tuplet onsets with exact Rational keys and attaches pitched context', () => {
    const html = `<music-system>
      <music-staff id="p1" label="Piano">
        <music-measure>
          <music-tuplet actual="3" normal="2">
            <music-note id="p-n1" pitch="C4" duration="quarter"></music-note>
            <music-note id="p-n2" pitch="E4" duration="quarter"></music-note>
            <music-note id="p-n3" pitch="G4" duration="quarter"></music-note>
          </music-tuplet>
          <music-rest duration="half"></music-rest>
        </music-measure>
      </music-staff>
      <music-staff id="r1" notation="three-roads" label="Lead">
        <music-measure>
          <music-tuplet actual="3" normal="2">
            <music-road id="r-n1" direction="same" duration="quarter"></music-road>
            <music-road id="r-n2" direction="higher" duration="quarter"></music-road>
            <music-road id="r-n3" direction="lower" duration="quarter"></music-road>
          </music-tuplet>
          <music-rest duration="half"></music-rest>
        </music-measure>
      </music-staff>
    </music-system>`;
    const plan = prepareRoadPlan(parse(html));
    expect(plan.batches.map(b => b.onsetKey)).toEqual(['0', '1/6', '1/3']);
    expect(plan.batches[0].simultaneousPitched).toEqual([{ staffId: 'p1', staffLabel: 'Piano', midiPitches: [60] }]);
    expect(plan.batches[1].simultaneousPitched).toEqual([{ staffId: 'p1', staffLabel: 'Piano', midiPitches: [64] }]);
    expect(plan.batches[2].simultaneousPitched).toEqual([{ staffId: 'p1', staffLabel: 'Piano', midiPitches: [67] }]);
  });

  it('excludes tied continuations from generation, propagates tie-start pitch, and isolates per-voice references', async () => {
    const html = `<music-staff id="s1" notation="three-roads" label="Duo">
      <music-measure>
        <music-voice>
          <music-road id="v1-a" direction="higher" duration="half" tie="start"><music-interval value="5" placement="above"></music-interval></music-road>
          <music-road id="v1-b" direction="higher" duration="half" tie="end"><music-interval value="5" placement="above"></music-interval></music-road>
        </music-voice>
        <music-voice>
          <music-road id="v2-a" direction="lower" duration="half"></music-road>
          <music-road id="v2-b" direction="lower" duration="half"></music-road>
        </music-voice>
      </music-measure>
    </music-staff>`;
    const { score, plan, overlay } = await realizeWithMock(html);
    expect(plan.batches).toHaveLength(2); // onset 0 (v1-a, v2-a) and onset 1/2 (v2-b only; v1-b is a tie hold)
    expect(overlay.get('v1-b')).toBe(overlay.get('v1-a'));
    expect(overlay.get('v2-b')!).toBeLessThan(overlay.get('v2-a')!);
    const playback = createPlaybackPlan(score, 120, overlay, plan.notices);
    // v1-a + v1-b merge into 2 sustained notes (main + 5th), plus v2-a and v2-b = 4 sounding notes total.
    expect(playback.notes).toHaveLength(4);
  });

  it('rejects missing IDs, non-integer MIDIs, direction violations, and out-of-range pitches in validateBatchPitches', () => {
    const target = {
      eventId: 'r2', staffId: 's1', staffLabel: 'Lead', voiceIndex: 0, measureNumber: '1',
      direction: 'higher' as const, prevMainMidi: 60, liveLo: 61, liveHi: 70, intervalOffsets: [],
    };
    expect(validateBatchPitches([target], {})).toMatchObject({ ok: false, failureCode: 'missing-event' });
    expect(validateBatchPitches([target], { r2: 61.5 })).toMatchObject({ ok: false, failureCode: 'range-violation' });
    expect(validateBatchPitches([target], { r2: 60 })).toMatchObject({ ok: false, failureCode: 'direction-violation' });
    expect(validateBatchPitches([target], { r2: 71 })).toMatchObject({ ok: false, failureCode: 'range-violation' });
    expect(validateBatchPitches([target], { r2: 65 })).toEqual({ ok: true, resolved: new Map([['r2', 65]]) });
    expect(DEFAULT_STAFF_RANGE).toEqual({ minMidi: 36, maxMidi: 72 });
  });

  it('rejects rhythm and slash staves in preflight', () => {
    const slash = '<music-staff><music-measure><music-slash duration="whole"></music-slash></music-measure></music-staff>';
    expect(() => prepareRoadPlan(parse(slash))).toThrow(/Rhythm and slash/);
  });
});
