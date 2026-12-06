// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildViewUrl, readViewFromUrl, viewDocumentTitle } from '../src/authoring/view-router.js';
import '../src/authoring/ui/toast-region.js';
import type { AuthorToastRegion } from '../src/authoring/ui/toast-region.js';
import '../src/authoring/road-listen-controls.js';
import type { RoadListenControls } from '../src/authoring/road-listen-controls.js';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('view-router', () => {
  it('reads view modes from /author/{mode}/ paths and ?view= query params across base paths', () => {
    expect(readViewFromUrl('https://example.com/author/write/')).toBe('write');
    expect(readViewFromUrl('https://example.com/author/read/')).toBe('read');
    expect(readViewFromUrl('https://example.com/music-notes/author/listen/')).toBe('listen');
    expect(readViewFromUrl('https://example.com/music-notes/author/pages/index.html')).toBe('pages');
    expect(readViewFromUrl('https://example.com/author.html?view=listen')).toBe('listen');
    expect(readViewFromUrl('https://example.com/author.html', 'read')).toBe('read');
    expect(readViewFromUrl('https://example.com/author.html?view=unknown')).toBe('write');
  });

  it('builds canonical view URLs preserving safe query params and stripping ?view=', () => {
    expect(buildViewUrl('listen', '/')).toBe('/author/listen/');
    expect(buildViewUrl('pages', '/music-notes/')).toBe('/music-notes/author/pages/');
    expect(buildViewUrl('read', '/music-notes/', 'https://example.com/music-notes/author.html?view=write&progress-report=1#top'))
      .toBe('/music-notes/author/read/?progress-report=1#top');
    expect(viewDocumentTitle('listen')).toBe('Listen — Author — Music Notes');
  });
});

describe('AuthorToastRegion and RoadListenControls toast delivery', () => {
  it('stays empty when idle, upserts by id, and clears by scope', async () => {
    const region = document.createElement('music-toast-region') as AuthorToastRegion;
    region.id = 'author-toast-region';
    document.body.append(region);
    await region.updateComplete;
    expect(region.shadowRoot?.querySelectorAll('en-alert').length).toBe(0);

    const onRetry = vi.fn();
    region.show({
      id: 'road-listen-error',
      scope: 'road-listen',
      variant: 'danger',
      message: 'Ollama unreachable.',
      actions: [{ id: 'road-retry', label: 'Restart', onClick: onRetry }],
    });
    region.show({
      id: 'general-info',
      scope: 'workspace',
      variant: 'info',
      message: 'Saved composition.',
    });
    await region.updateComplete;
    expect(region.shadowRoot?.querySelectorAll('en-alert').length).toBe(2);

    // Upsert same id does not duplicate
    region.show({
      id: 'road-listen-error',
      scope: 'road-listen',
      variant: 'danger',
      message: 'Updated error.',
    });
    await region.updateComplete;
    expect(region.shadowRoot?.querySelectorAll('en-alert').length).toBe(2);

    // clearScope removes only road-listen toasts
    region.clearScope('road-listen');
    await region.updateComplete;
    const remaining = region.shadowRoot?.querySelectorAll('en-alert');
    expect(remaining?.length).toBe(1);
    expect(remaining?.[0]?.getAttribute('data-toast-id')).toBe('general-info');
  });

  it('routes RoadListenControls warning and failure alerts to #author-toast-region instead of inline dock DOM', async () => {
    const region = document.createElement('music-toast-region') as AuthorToastRegion;
    region.id = 'author-toast-region';
    const controls = document.createElement('music-road-listen-controls') as RoadListenControls;
    document.body.append(region, controls);

    controls.staves = [{ id: 's1', label: '3 Roads' }];
    controls.config = {
      provider: 'ollama',
      baseUrl: 'http://127.0.0.1:11434',
      model: 'test',
      styleText: '',
      staffRanges: new Map(),
    };
    controls.onsetWarning = 'Long composition: may take a minute.';
    controls.state = {
      kind: 'failed',
      message: 'Could not reach Ollama.',
      cause: 'cors-or-network',
      canSwitchToMock: true,
    };
    await controls.updateComplete;
    await region.updateComplete;

    // No inline alerts in the Listen dock toolbar
    expect(controls.shadowRoot?.querySelectorAll('en-alert.notice, en-alert.error').length).toBe(0);
    // Both alerts delivered to the fixed bottom-left canvas toast region
    expect(region.has('road-listen-notice')).toBe(true);
    expect(region.has('road-listen-error')).toBe(true);
    expect(region.shadowRoot?.querySelector('#road-use-mock')).not.toBeNull();
  });
});
