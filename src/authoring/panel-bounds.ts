import { composedContains } from '../ui/composed-dom.js';
import type { PopoverPanelBounds } from './popover-position.js';

const BOTTOM_TOOL_SELECTORS = ['#workspace-dock', '#read-tools', '#listen-tools', '#pages-tools'] as const;
const WORK_AREA_GAP = 8;
const SCORE_GUTTER_GAP = 16;

function visibleRect(element: Element | null, view: Window | null): DOMRect | undefined {
  if (!element || !view || !(element instanceof HTMLElement) || !element.isConnected) return undefined;
  const style = view.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return undefined;
  const rect = element.getBoundingClientRect();
  if (![rect.left, rect.top, rect.right, rect.bottom, rect.width, rect.height].every(Number.isFinite)) return undefined;
  return rect.width > 0 && rect.height > 0 ? rect : undefined;
}

/**
 * Compute panel placement bounds for Author's non-menu, non-dialog panels:
 * - Vertically bounded between `.app-header` bottom and the active bottom tools bar top.
 * - Horizontally aware of `#score-editor`'s right edge when the notated music is visible
 *   (Pages view has no `#score-editor`, so callers fall back to trigger/right-edge alignment).
 * - Anchors to the bottom edge when triggered from a bottom tools bar, or top otherwise.
 */
export function authorPanelBounds(doc: Document, invoker: HTMLElement | null): PopoverPanelBounds | undefined {
  const view = doc.defaultView;
  if (!view) return undefined;
  const headerRect = visibleRect(doc.querySelector('.app-header'), view);
  let bottomTools: HTMLElement | null = null;
  let bottomToolsRect: DOMRect | undefined;
  for (const selector of BOTTOM_TOOL_SELECTORS) {
    const candidate = doc.querySelector<HTMLElement>(selector);
    const rect = visibleRect(candidate, view);
    if (rect) {
      bottomTools = candidate;
      bottomToolsRect = rect;
      break;
    }
  }
  const scoreRect = visibleRect(doc.getElementById('score-editor'), view);
  const top = headerRect ? headerRect.bottom + WORK_AREA_GAP : undefined;
  const bottom = bottomToolsRect ? bottomToolsRect.top - WORK_AREA_GAP : undefined;
  const contentRight = scoreRect ? scoreRect.right : undefined;
  const triggeredFromBottom = !!(invoker && bottomTools && composedContains(bottomTools, invoker));
  return {
    top,
    bottom,
    contentRight,
    contentGap: SCORE_GUTTER_GAP,
    gutterEdge: triggeredFromBottom ? 'bottom' : 'top',
  };
}
