import { describe, expect, it, vi } from 'vitest';
import { readScore } from '../src/dom/index.js';
import { parseSource } from '../src/authoring/project.js';
import { DEFAULT_STAFF_RANGE, prepareRoadPlan } from '../src/authoring/road-realization-engine.js';
import type { RealizationConfig } from '../src/authoring/road-realization-engine.js';
import {
  buildChoiceCandidates,
  DEFAULT_OLLAMA_BASE_URL,
  DEFAULT_OLLAMA_MODEL,
  EvalRecorder,
  MAX_FIELD_CHARS,
  MAX_SYSTEMONE_CHOICES,
  OllamaProvider,
  RealizationFailureError,
  realizeScoreWithProvider,
  validateOllamaBaseUrl,
} from '../src/authoring/road-realization-ollama.js';
import type { SystemOneRequestBody } from '../src/authoring/road-realization-ollama.js';

function parse(html: string) {
  return readScore(parseSource(html)).score;
}

function config(overrides: Partial<RealizationConfig> = {}): RealizationConfig {
  return {
    provider: 'ollama',
    baseUrl: DEFAULT_OLLAMA_BASE_URL,
    model: DEFAULT_OLLAMA_MODEL,
    styleText: '',
    staffRanges: new Map([['s1', DEFAULT_STAFF_RANGE]]),
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function systemOneAnswer(choices: Record<string, string>) {
  return {
    model: DEFAULT_OLLAMA_MODEL,
    answers: Object.fromEntries(
      Object.entries(choices).map(([key, choice]) => [key, { type: 'choice', choice, confidence: 0.9, probabilities: { [choice]: 0.9 } }]),
    ),
  };
}

describe('validateOllamaBaseUrl', () => {
  it('normalizes origin, strips credentials/path/query, detects loopback, and rejects bad schemes', () => {
    expect(validateOllamaBaseUrl('http://user:pass@localhost:11434/v1/systemone?x=1#hash')).toEqual({ origin: 'http://localhost:11434', isLoopback: true });
    expect(validateOllamaBaseUrl('http://127.0.0.1:11434')).toEqual({ origin: 'http://127.0.0.1:11434', isLoopback: true });
    expect(validateOllamaBaseUrl('https://ollama.example.com/v1')).toEqual({ origin: 'https://ollama.example.com', isLoopback: false });
    expect(() => validateOllamaBaseUrl('file:///etc/passwd')).toThrow(RealizationFailureError);
    expect(() => validateOllamaBaseUrl('not-a-url')).toThrow(RealizationFailureError);
  });
});

describe('buildChoiceCandidates', () => {
  const baseTarget = {
    eventId: 'r1',
    staffId: 's1',
    staffLabel: 'Lead',
    measureNumber: '1',
    voiceIndex: 0,
    intervalOffsets: [],
    preferredLo: 36,
    preferredHi: 72,
    headspaceLo: 33,
    headspaceHi: 75,
  };

  it('caps wide ranges to at most 26 legal choices anchored by direction and returns 1 for exact bounds', () => {
    const opening = buildChoiceCandidates({ ...baseTarget, direction: 'same', prevMainMidi: null, liveLo: 36, liveHi: 72 });
    expect(opening).toHaveLength(MAX_SYSTEMONE_CHOICES);
    expect(opening[0]).toBeGreaterThanOrEqual(36);
    expect(opening[opening.length - 1]).toBeLessThanOrEqual(72);

    const higher = buildChoiceCandidates({ ...baseTarget, direction: 'higher', prevMainMidi: 40, liveLo: 41, liveHi: 72 });
    expect(higher).toHaveLength(MAX_SYSTEMONE_CHOICES);
    expect(higher[0]).toBe(41);
    expect(higher[higher.length - 1]).toBe(66);

    const lower = buildChoiceCandidates({ ...baseTarget, direction: 'lower', prevMainMidi: 70, liveLo: 36, liveHi: 69 });
    expect(lower).toHaveLength(MAX_SYSTEMONE_CHOICES);
    expect(lower[0]).toBe(44);
    expect(lower[lower.length - 1]).toBe(69);

    const exact = buildChoiceCandidates({ ...baseTarget, direction: 'same', prevMainMidi: 60, liveLo: 60, liveHi: 60 });
    expect(exact).toEqual([60]);
  });
});

describe('OllamaProvider and realizeScoreWithProvider', () => {
  const twoNotes = `<music-staff id="s1" notation="three-roads" label="Lead">
    <music-measure incomplete>
      <music-road id="r1" direction="same" duration="quarter"></music-road>
      <music-road id="r2" direction="higher" duration="quarter"></music-road>
    </music-measure>
  </music-staff>`;

  it('verifies exact model tag in /api/tags pre-flight and surfaces CORS/network errors clearly', async () => {
    const missingModelFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({ models: [{ name: 'd1-omni:2b-instruct' }] }));
    const p1 = new OllamaProvider({ baseUrl: DEFAULT_OLLAMA_BASE_URL, fetchImpl: missingModelFetch, pageOrigin: 'https://westbrook.github.io' });
    await expect(p1.preflight(new AbortController().signal)).rejects.toThrow(/ollama pull d1-omni:2b/);

    const corsFetch = vi.fn<typeof fetch>().mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const p2 = new OllamaProvider({ baseUrl: DEFAULT_OLLAMA_BASE_URL, fetchImpl: corsFetch, pageOrigin: 'https://westbrook.github.io' });
    await expect(p2.preflight(new AbortController().signal)).rejects.toThrow(/OLLAMA_ORIGINS=https:\/\/westbrook\.github\.io/);
  });

  it('calls /v1/systemone with compliant state and choice questions, retries invalid answers, and logs evals', async () => {
    const calls: { url: string; body: SystemOneRequestBody & Record<string, unknown> }[] = [];
    const fetchImpl = vi.fn<typeof fetch>(async (input, init) => {
      const url = String(input);
      if (url.endsWith('/api/tags')) return jsonResponse({ models: [{ name: DEFAULT_OLLAMA_MODEL }] });
      const parsed = JSON.parse(String(init?.body ?? '{}')) as SystemOneRequestBody & Record<string, unknown>;
      calls.push({ url, body: parsed });
      // Batch 0 (r1): valid immediately (MIDI 55)
      if (calls.length === 1) return jsonResponse(systemOneAnswer({ r1: '55' }));
      // Batch 1 (r2, must be > 55):
      // Attempt 1: invalid direction (50 <= 55)
      if (calls.length === 2) return jsonResponse(systemOneAnswer({ r2: '50' }));
      // Attempt 2: malformed response (missing answers)
      if (calls.length === 3) return jsonResponse({ invalid: true });
      // Attempt 3: valid (60 > 55)
      return jsonResponse(systemOneAnswer({ r2: '60' }));
    });

    const recorder = new EvalRecorder();
    const provider = new OllamaProvider({ baseUrl: DEFAULT_OLLAMA_BASE_URL, fetchImpl, pageOrigin: 'http://localhost:5173' });
    const plan = prepareRoadPlan(parse(twoNotes));
    const { overlay } = await realizeScoreWithProvider(plan, config({ styleText: 'tango' }), provider, {
      runId: 'run-1',
      signal: new AbortController().signal,
      evalRecorder: recorder,
      now: () => '2026-12-04T00:00:00.000Z',
    });

    expect(overlay.get('r1')).toBe(55);
    expect(overlay.get('r2')).toBe(60);

    // Every realization request targets /v1/systemone with System 1 payload (no System 2 chat/generation fields).
    for (const call of calls) {
      expect(call.url).toBe(`${DEFAULT_OLLAMA_BASE_URL}/v1/systemone`);
      expect(call.body.model).toBe(DEFAULT_OLLAMA_MODEL);
      expect(call.body.state).toBeTypeOf('object');
      expect(call.body.questions).toBeTypeOf('object');
      expect('messages' in call.body).toBe(false);
      expect('stream' in call.body).toBe(false);
      expect('format' in call.body).toBe(false);
      expect('options' in call.body).toBe(false);
    }
    const r1Criteria = Object.keys(calls[0].body.questions.r1.criteria);
    expect(calls[0].body.questions.r1.type).toBe('choice');
    expect(r1Criteria.length).toBeGreaterThanOrEqual(2);
    expect(r1Criteria.length).toBeLessThanOrEqual(MAX_SYSTEMONE_CHOICES);
    expect(calls[0].body.state.untrustedStyleMetadata).toBe('tango');

    // Batch 1 (r2) only offers choices strictly above prevMainMidi (55) and <= 26 options.
    const r2Criteria = Object.keys(calls[1].body.questions.r2.criteria).map(Number);
    expect(r2Criteria.length).toBeGreaterThanOrEqual(2);
    expect(r2Criteria.length).toBeLessThanOrEqual(MAX_SYSTEMONE_CHOICES);
    expect(r2Criteria.every(midi => midi > 55)).toBe(true);
    // Attempt 2 includes validation note in state.
    expect(calls[2].body.state.previousValidationNote).toMatch(/higher/);

    // EvalRecorder captured both failures with model category.
    expect(recorder.count()).toBe(2);
    expect(recorder.entries().map(e => e.failureCode)).toEqual(['direction-violation', 'parse-error']);
    expect(recorder.entries().every(e => e.category === 'model')).toBe(true);
    const exported = JSON.parse(recorder.toExportJson('2026-12-04T01:00:00.000Z'));
    expect(exported).toMatchObject({ schemaVersion: 1, exportedAt: '2026-12-04T01:00:00.000Z', count: 2 });
  });

  it('aborts cleanly via AbortController and handles retry exhaustion with measure info', async () => {
    const controller = new AbortController();
    const fetchImpl = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/tags')) return jsonResponse({ models: [{ name: DEFAULT_OLLAMA_MODEL }] });
      return jsonResponse(systemOneAnswer({ r1: '999' }));
    });
    const recorder = new EvalRecorder();
    const provider = new OllamaProvider({ baseUrl: DEFAULT_OLLAMA_BASE_URL, fetchImpl });
    const plan = prepareRoadPlan(parse(twoNotes));

    await expect(realizeScoreWithProvider(plan, config(), provider, {
      runId: 'run-fail',
      signal: controller.signal,
      evalRecorder: recorder,
    })).rejects.toThrow(/after 3 attempts/);
    expect(recorder.count()).toBe(3);

    controller.abort();
    await expect(realizeScoreWithProvider(plan, config(), provider, {
      runId: 'run-abort',
      signal: controller.signal,
    })).rejects.toThrow(/cancelled/i);
  });

  it('enforces 100-record FIFO eviction and 16,384-char truncation in EvalRecorder', () => {
    const recorder = new EvalRecorder();
    const huge = 'x'.repeat(MAX_FIELD_CHARS + 500);
    for (let i = 0; i < 105; i++) {
      recorder.record({
        schemaVersion: 1,
        category: i % 2 === 0 ? 'model' : 'transport',
        runId: `run-${i}`,
        timestamp: '2026-12-04T00:00:00.000Z',
        provider: 'ollama',
        model: DEFAULT_OLLAMA_MODEL,
        batchIndex: i,
        measureNumber: '1',
        onsetRational: '0',
        attempt: 1,
        retryNonce: `n-${i}`,
        sampling: { temperature: 0.2, seed: 1 },
        constraints: [],
        promptPayload: huge,
        rawResponse: huge,
        httpStatus: 200,
        latencyMs: 12,
        failureCode: 'parse-error',
        validationDetail: 'bad json',
      });
    }
    expect(recorder.count()).toBe(100);
    expect(recorder.entries()[0].runId).toBe('run-5');
    expect(recorder.entries()[99].runId).toBe('run-104');
    expect(recorder.entries()[0].promptPayload.length).toBe(MAX_FIELD_CHARS);
    expect(recorder.entries()[0].promptPayload.endsWith('…[truncated]')).toBe(true);
    expect(recorder.entries()[0].rawResponse.length).toBe(MAX_FIELD_CHARS);
  });
});
