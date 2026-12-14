import './index.js';

/**
 * Importing `music-notes/define` registers all Music Notes custom elements
 * when running in a browser (and is a safe no-op during SSR).
 */
export function defineMusicElements(): void {
  // Elements register idempotently via `registerElement()` when imported in a browser.
}
