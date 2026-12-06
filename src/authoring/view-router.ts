import type { ViewMode } from './types.js';

export const VIEW_MODES: readonly ViewMode[] = Object.freeze(['write', 'read', 'listen', 'pages']);

const VIEW_TITLES: Readonly<Record<ViewMode, string>> = Object.freeze({
  write: 'Write — Author — Music Notes',
  read: 'Read — Author — Music Notes',
  listen: 'Listen — Author — Music Notes',
  pages: 'Pages — Author — Music Notes',
});

export function isViewMode(value: string | null | undefined): value is ViewMode {
  return value === 'write' || value === 'read' || value === 'listen' || value === 'pages';
}

/**
 * Resolve the active Author view mode from a URL path (/author/write/, /author/read/,
 * /author/listen/, /author/pages/) or ?view= query parameter.
 */
export function readViewFromUrl(url: string | Location, fallback: ViewMode = 'write'): ViewMode {
  try {
    const parsed = typeof url === 'string' ? new URL(url, 'https://example.invalid') : new URL(url.href);
    const match = /\/author\/(write|read|listen|pages)(?:\/index\.html|\/)?$/i.exec(parsed.pathname);
    if (match) {
      const candidate = match[1].toLowerCase();
      if (isViewMode(candidate)) return candidate;
    }
    const query = parsed.searchParams.get('view')?.toLowerCase();
    if (isViewMode(query)) return query;
  } catch {
    // Detached or opaque origins fall back to the provided default.
  }
  return fallback;
}

/**
 * Build the canonical static URL for an Author view mode under the configured Vite BASE_URL
 * (works on both `/` dev server and `/music-notes/` GitHub Pages).
 */
export function buildViewUrl(mode: ViewMode, baseUrl = '/', currentHref?: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let search = '';
  let hash = '';
  if (currentHref) {
    try {
      const parsed = new URL(currentHref, 'https://example.invalid');
      parsed.searchParams.delete('view');
      const qs = parsed.searchParams.toString();
      search = qs ? `?${qs}` : '';
      hash = parsed.hash;
    } catch {
      // Ignore unparseable hrefs.
    }
  }
  return `${normalizedBase}author/${mode}/${search}${hash}`;
}

export function viewDocumentTitle(mode: ViewMode): string {
  return VIEW_TITLES[mode];
}

export function supportsHistoryRouting(win: Window | null | undefined): boolean {
  if (!win || !win.location || typeof win.history?.pushState !== 'function') return false;
  if (win.location.protocol !== 'http:' && win.location.protocol !== 'https:') return false;
  return /(?:\/author\.html|\/author\/(?:write|read|listen|pages)(?:\/index\.html|\/)?)$/i.test(win.location.pathname);
}

/**
 * Wrap a view switch in the native View Transitions API when supported and motion
 * is not reduced. Falls back cleanly to a synchronous DOM update.
 */
export function runViewTransition(doc: Document, update: () => void): void {
  const reducedMotion = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
  const startTransition = (doc as Document & {
    startViewTransition?: (callback: () => void) => { finished: Promise<void> };
  }).startViewTransition;
  if (!reducedMotion && typeof startTransition === 'function') {
    try {
      startTransition.call(doc, update);
      return;
    } catch {
      // Fallback to synchronous update if transition cannot start.
    }
  }
  update();
}

let listenPreloaded = false;
let pagesPreloaded = false;
/** Speculatively preload heavy lazy view modules on pointer/focus intent. */
export function preloadViewAssets(mode: ViewMode): void {
  if (mode === 'listen' && !listenPreloaded) {
    listenPreloaded = true;
    void import('./listen-controller.js').catch(() => { listenPreloaded = false; });
  } else if (mode === 'pages' && !pagesPreloaded) {
    pagesPreloaded = true;
    void import('./page-view.js').catch(() => { pagesPreloaded = false; });
  }
}
