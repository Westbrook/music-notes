import type { PartDefinition, ViewMode } from './types.js';
import { partLabel } from './part-label.js';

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

export function slugifyPartParam(label: string): string {
  return label
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Compute a stable, human-readable URL parameter for a focused part/instrument.
 * Returns null for Full score ('score') or unknown parts.
 */
export function partUrlParam(partId: string, parts: readonly PartDefinition[]): string | null {
  if (!partId || partId === 'score') return null;
  const part = parts.find(item => item.id === partId);
  if (!part) return null;
  const slug = slugifyPartParam(part.label);
  if (slug && slug !== 'score') {
    const matches = parts.filter(item => slugifyPartParam(item.label) === slug);
    if (matches.length === 1) return slug;
  }
  return part.id;
}

/**
 * Read an optional focused part/instrument parameter from a URL (?part=..., ?instrument=...,
 * or an optional trailing segment on /author/{mode}/{part}).
 */
export function readPartFromUrl(url: string | Location): string | null {
  try {
    const parsed = typeof url === 'string' ? new URL(url, 'https://example.invalid') : new URL(url.href);
    const query = (parsed.searchParams.get('part') ?? parsed.searchParams.get('instrument'))?.trim();
    if (query) return query;
    const match = /\/author\/(?:write|read|listen|pages)\/([^/]+?)(?:\/index\.html|\/)?$/i.exec(parsed.pathname);
    if (match && match[1].toLowerCase() !== 'index.html') {
      return decodeURIComponent(match[1]).trim() || null;
    }
  } catch {
    // Detached or opaque origins fall back to Full score.
  }
  return null;
}

/**
 * Resolve a URL part/instrument parameter to a PartDefinition id in the active project,
 * or 'score' for Full score / unmatched parameters.
 */
export function resolvePartIdFromParam(param: string | null | undefined, parts: readonly PartDefinition[]): string {
  const trimmed = param?.trim();
  if (!trimmed || trimmed.toLowerCase() === 'score') return 'score';
  const exact = parts.find(part => part.id === trimmed);
  if (exact) return exact.id;
  const lower = trimmed.toLowerCase();
  const caseInsensitive = parts.find(part => part.id.toLowerCase() === lower);
  if (caseInsensitive) return caseInsensitive.id;
  const slug = slugifyPartParam(trimmed);
  if (slug) {
    const byLabelSlug = parts.find(part => slugifyPartParam(part.label) === slug || slugifyPartParam(partLabel(part, parts)) === slug);
    if (byLabelSlug) return byLabelSlug.id;
    const byInstrument = parts.find(part => part.instrument && slugifyPartParam(part.instrument) === slug);
    if (byInstrument) return byInstrument.id;
  }
  return 'score';
}

/**
 * Resolve the active Author view mode from a URL path (/author/write/, /author/read/,
 * /author/listen/, /author/pages/, with optional trailing part segment) or ?view= query parameter.
 */
export function readViewFromUrl(url: string | Location, fallback: ViewMode = 'write'): ViewMode {
  try {
    const parsed = typeof url === 'string' ? new URL(url, 'https://example.invalid') : new URL(url.href);
    const match = /\/author\/(write|read|listen|pages)(?:\/[^/]+)?(?:\/index\.html|\/)?$/i.exec(parsed.pathname);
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
 * Build the canonical static URL for an Author view mode (and optional focused part/instrument)
 * under the configured Vite BASE_URL (works on both `/` dev server and `/music-notes/` GitHub Pages).
 */
export function buildViewUrl(mode: ViewMode, baseUrl = '/', currentHref?: string, partParam?: string | null): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let search = '';
  let hash = '';
  if (currentHref) {
    try {
      const parsed = new URL(currentHref, 'https://example.invalid');
      parsed.searchParams.delete('view');
      if (partParam !== undefined) {
        parsed.searchParams.delete('instrument');
        if (partParam && partParam !== 'score') parsed.searchParams.set('part', partParam);
        else parsed.searchParams.delete('part');
      }
      const qs = parsed.searchParams.toString();
      search = qs ? `?${qs}` : '';
      hash = parsed.hash;
    } catch {
      // Ignore unparseable hrefs.
    }
  } else if (partParam && partParam !== 'score') {
    search = `?part=${encodeURIComponent(partParam)}`;
  }
  return `${normalizedBase}author/${mode}/${search}${hash}`;
}

export function viewDocumentTitle(mode: ViewMode): string {
  return VIEW_TITLES[mode];
}

export function supportsHistoryRouting(win: Window | null | undefined): boolean {
  if (!win || !win.location || typeof win.history?.pushState !== 'function') return false;
  if (win.location.protocol !== 'http:' && win.location.protocol !== 'https:') return false;
  return /(?:\/author\.html|\/author\/(?:write|read|listen|pages)(?:\/[^/]+)?(?:\/index\.html|\/)?)$/i.test(win.location.pathname);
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
