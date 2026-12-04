// @vitest-environment happy-dom
/**
 * Smoke test for the built library package (dist-lib/). It imports the built
 * output — never the source — and verifies the package's contract: exports
 * resolve, elements self-register, and a surface renders its shell with the
 * stylesheet embedded. Run with `npm run check:library`.
 */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const builtEntry = resolve(process.cwd(), 'dist-lib/components/index.js');
const built = existsSync(builtEntry);

describe.skipIf(!built)('built library package', () => {
  it('resolves the package exports', async () => {
    const lib = await import('../dist-lib/components/index.js');
    for (const name of ['MusicNote', 'MusicRest', 'MusicRhythm', 'MusicRoad', 'MusicMeter', 'MusicTempo',
      'MusicDynamics', 'MusicMeasure', 'MusicStaff', 'MusicSystem', 'MusicTuplet', 'MusicVoice', 'MusicChord',
      'MusicSlash', 'MusicDirection', 'MusicHarmony', 'MusicRehearsal', 'MusicSurface',
      'MusicArticulation', 'MusicOrnament', 'MusicInterval', 'describeScore', 'readScore', 'serializeScore'] as const) {
      expect(lib[name], `missing export: ${name}`).toBeDefined();
    }
  });

  it('registers the elements as a side effect of the import', async () => {
    await import('../dist-lib/components/index.js');
    for (const tag of ['music-note', 'music-rest', 'music-rhythm', 'music-road', 'music-meter',
      'music-tempo', 'music-dynamics', 'music-measure', 'music-staff', 'music-system', 'music-tuplet',
      'music-voice', 'music-chord', 'music-slash', 'music-direction', 'music-harmony', 'music-rehearsal',
      'music-articulation', 'music-ornament', 'music-interval'] as const) {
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
    // Raw CSS, never HTML-escaped.
    expect(style!.textContent).not.toContain('&lt;');
    expect(style!.textContent).not.toContain('&amp;');
    expect(root.shadowRoot!.querySelector('.surface'), 'no .surface shell').toBeTruthy();
    root.remove();
  });
});
