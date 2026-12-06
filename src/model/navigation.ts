import type { NavigationJump, NavigationMarker } from './types.js';

export const NAVIGATION_MARKERS: readonly NavigationMarker[] = Object.freeze(['segno', 'coda']);

export const NAVIGATION_JUMPS: readonly NavigationJump[] = Object.freeze([
  'fine',
  'to-coda',
  'dc',
  'dc-al-fine',
  'dc-al-coda',
  'ds',
  'ds-al-fine',
  'ds-al-coda',
]);

/**
 * Parse a volta ending label such as "1", "2", "1, 2", or "1-3" into sorted
 * unique 1-based pass numbers. Returns null when the syntax is invalid.
 */
export function parseEndingPasses(raw: string): readonly number[] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const passes = new Set<number>();
  for (const part of trimmed.split(',')) {
    const token = part.trim();
    if (!token) return null;
    const range = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (range) {
      const start = Number(range[1]);
      const end = Number(range[2]);
      if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start || end > 99) return null;
      for (let n = start; n <= end; n++) passes.add(n);
      continue;
    }
    if (!/^\d+$/.test(token)) return null;
    const value = Number(token);
    if (!Number.isInteger(value) || value < 1 || value > 99) return null;
    passes.add(value);
  }
  return passes.size ? [...passes].sort((a, b) => a - b) : null;
}

export function isValidRepeatCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 99;
}
