// @vitest-environment happy-dom
/**
 * Smoke test for the built library package (dist-lib/). It imports the built
 * output — never the source — and verifies the package's contract: exports
 * resolve, elements self-register, and a surface renders its shell with the
 * stylesheet embedded. Run with `npm run check:library`.
 */
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const builtEntry = resolve(process.cwd(), 'dist-lib/components/index.js');
const built = existsSync(builtEntry);

describe.skipIf(!built)('built library package', () => {
  it('resolves the package exports', async () => {
    const lib = await import('../dist-lib/components/index.js');
    for (const name of ['MusicNote', 'MusicRest', 'MusicRhythm', 'MusicRoad', 'MusicMeter', 'MusicTempo',
      'MusicDynamics', 'MusicMeasure', 'MusicStaff', 'MusicSystem', 'MusicTuplet', 'MusicVoice', 'MusicChord',
      'MusicSlash', 'MusicDirection', 'MusicHarmony', 'MusicRehearsal', 'MusicSurface',
      'MusicArticulation', 'MusicOrnament', 'MusicInterval', 'MusicLyric', 'MusicFingering',
      'describeScore', 'readScore', 'serializeScore'] as const) {
      expect(lib[name], `missing export: ${name}`).toBeDefined();
    }
  });

  it('resolves the ./model, ./playback, ./define, and ./locales/ja subpath exports', async () => {
    const model = await import('../dist-lib/model/index.js');
    expect(model.parsePitch).toBeTypeOf('function');
    expect(model.validateScore).toBeTypeOf('function');
    expect(model.describeScore).toBeTypeOf('function');
    expect(model.writtenToSoundingMidi).toBeTypeOf('function');
    expect(model.midiToFrequency).toBeTypeOf('function');
    expect(model.defaultTransposeForInstrument).toBeTypeOf('function');

    const playback = await import('../dist-lib/playback/index.js');
    expect(playback.createPlaybackPlan).toBeTypeOf('function');
    expect(playback.renderPlayback).toBeTypeOf('function');
    expect(playback.encodeWav).toBeTypeOf('function');

    const define = await import('../dist-lib/components/define.js');
    expect(define.defineMusicElements).toBeTypeOf('function');

    const ja = await import('../dist-lib/model/locales/ja.js');
    expect(ja.JA_SCORE_DESCRIPTION_MESSAGES.defaultScoreLabel).toBe('楽譜');
  });

  it('imports built ./model, ./playback, ./locales/ja, and root safely in pure Node SSR without DOM globals', () => {
    const modelUrl = pathToFileURL(resolve(process.cwd(), 'dist-lib/model/index.js')).href;
    const playbackUrl = pathToFileURL(resolve(process.cwd(), 'dist-lib/playback/index.js')).href;
    const jaUrl = pathToFileURL(resolve(process.cwd(), 'dist-lib/model/locales/ja.js')).href;
    const rootUrl = pathToFileURL(resolve(process.cwd(), 'dist-lib/components/index.js')).href;
    const script = `
      const model = await import(${JSON.stringify(modelUrl)});
      const playback = await import(${JSON.stringify(playbackUrl)});
      const ja = await import(${JSON.stringify(jaUrl)});
      const root = await import(${JSON.stringify(rootUrl)});
      if (typeof HTMLElement !== 'undefined') throw new Error('Expected pure Node SSR without HTMLElement');
      const midi = model.writtenToSoundingMidi(model.parsePitch('C4'), -2);
      const hz = Math.round(model.midiToFrequency(69, 442));
      console.log(JSON.stringify({ midi, hz, hasPlan: typeof playback.createPlaybackPlan === 'function', jaLabel: ja.JA_SCORE_DESCRIPTION_MESSAGES.defaultScoreLabel, hasSurface: typeof root.MusicSurface === 'function' }));
    `;
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8' }).trim();
    expect(JSON.parse(out)).toEqual({ midi: 58, hz: 442, hasPlan: true, jaLabel: '楽譜', hasSurface: true });
  });

  it('registers the elements as a side effect of the import', async () => {
    await import('../dist-lib/components/index.js');
    for (const tag of ['music-note', 'music-rest', 'music-rhythm', 'music-road', 'music-meter',
      'music-tempo', 'music-dynamics', 'music-measure', 'music-staff', 'music-system', 'music-tuplet',
      'music-voice', 'music-chord', 'music-slash', 'music-direction', 'music-harmony', 'music-rehearsal',
      'music-articulation', 'music-ornament', 'music-interval', 'music-lyric', 'music-fingering'] as const) {
      expect(customElements.get(tag), `element not registered: ${tag}`).toBeDefined();
    }
  });

  it('renders a surface shell with the stylesheet embedded as raw CSS', async () => {
    const template = document.createElement('template');
    template.innerHTML = '<music-measure><music-note id="n" pitch="C4" duration="whole"></music-note></music-measure>';
    const root = template.content.firstElementChild as HTMLElement & { renderComplete: Promise<void> };
    document.body.append(root);
    await root.renderComplete;
    const style = root.shadowRoot!.querySelector('style');
    expect(style, 'shadow root has no <style> element').toBeTruthy();
    expect(style!.textContent).toContain('.surface');
    expect(style!.textContent).toContain('@media print');
    expect(style!.textContent).toContain(':host(music-system)');
    expect(style!.textContent).toContain('data-event-state');
    // Raw CSS, never HTML-escaped.
    expect(style!.textContent).not.toContain('&lt;');
    expect(style!.textContent).not.toContain('&amp;');
    expect(root.shadowRoot!.querySelector('.surface'), 'no .surface shell').toBeTruthy();
    root.remove();
  });
});
