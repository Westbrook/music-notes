import { phPencilSimple } from '../../ui/icons/phosphor.js';
import { bravuraDynamicForte, bravuraNoteQuarterUp } from '../../ui/icons/bravura.js';
import { css, html, LitElement, nothing, render } from 'lit';
import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '@en-reve/elements/define/button.js';
import { buttonContent } from '../../ui/button-content.js';
import { eventIcon, markingIcon } from '../../ui/notation-icons.js';
import { formatRational } from '../../model/index.js';
import type { Measure } from '../../model/types.js';
import { eventLabel, markingLabel } from '../event-label.js';
import '../../ui/design-tokens.css';

export interface EventNavigatorState {
  readonly measure: Measure;
  readonly voiceIndex: number;
  readonly selectedIds: readonly string[];
  readonly activeMarkingId?: string;
}

/** An input intent; the owning workspace decides how selection should change. */
export interface NavigateRequestDetail {
  readonly sourceId: string;
  readonly shiftKey: boolean;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
}

const DEFAULT_NAVIGATION_LABEL = 'Staff, measure, voice, and event navigation';

function eventNavigatorTemplate(state: EventNavigatorState): TemplateResult {
  const selectedIds = new Set(state.selectedIds);
  return html`
    ${repeat(state.measure.voices, voice => voice.id, (voice, index) => html`
      <div class="event-voice-group">
        <p class="field-help">Voice ${index + 1}</p>
        ${repeat(voice.events, event => event.id, event => html`
          <en-button variant="secondary" data-source-id=${event.id}
            aria-pressed=${String(selectedIds.has(event.id))}
            class=${index === state.voiceIndex ? 'active-voice' : ''}>${buttonContent(eventIcon(event), `${eventLabel(event)} · at ${formatRational(event.onset)}`, { layout: 'inline' })}</en-button>
          ${repeat(event.markings ?? [], marking => marking.id, marking => html`
            <en-button variant="secondary" class="event-marking-link" data-source-id=${marking.id}
              aria-current=${state.activeMarkingId === marking.id ? 'true' : nothing}>${buttonContent(markingIcon(marking), `${markingLabel(marking)} · attached to ${eventLabel(event)}`, { layout: 'inline' })}</en-button>
          `)}
        `)}
      </div>
    `)}
    ${repeat(state.measure.annotations, annotation => annotation.id, annotation => html`
      <en-button variant="secondary" data-source-id=${annotation.id}>${buttonContent(annotation.kind === 'dynamics' ? bravuraDynamicForte : annotation.kind === 'tempo' ? bravuraNoteQuarterUp : phPencilSimple, `${annotation.kind}: ${annotation.text || annotation.bpm} · at ${formatRational(annotation.onset)}`, { layout: 'inline' })}</en-button>
    `)}
  `;
}

interface NavigatorFocus { element: HTMLElement; sourceId: string }
type NavigatorRoot = HTMLElement | ShadowRoot;

function activeElement(root: NavigatorRoot): Element | null {
  if (!root.isConnected) return null;
  const tree = root.getRootNode() as Document | ShadowRoot;
  // Focus crosses a shadow boundary through its host. Checking the containing
  // tree first also avoids treating a sibling component's focus as our own.
  if ('host' in tree && activeElement(tree.host as HTMLElement) !== tree.host) return null;
  return tree.activeElement ?? null;
}

function captureFocus(root: NavigatorRoot): NavigatorFocus | undefined {
  const focused = activeElement(root) as HTMLElement | null;
  return focused && root.contains(focused) && focused.dataset.sourceId
    ? { element: focused, sourceId: focused.dataset.sourceId } : undefined;
}

function restoreFocus(root: NavigatorRoot, focused: NavigatorFocus | undefined, fallbackFocus: HTMLElement | undefined): void {
  if (!focused || !root.isConnected) return;
  if (root.contains(focused.element)) {
    // Moving an existing node can blur it in some browsers. Do not refocus on
    // ordinary updates, which would interfere with native keyboard behavior.
    if (activeElement(root) !== focused.element) focused.element.focus({ preventScroll: true });
    return;
  }
  const replacement = [...root.querySelectorAll<HTMLElement>('en-button[data-source-id], button[data-source-id]')]
    .find(button => button.dataset.sourceId === focused.sourceId);
  (replacement ?? root.querySelector<HTMLElement>('en-button, button') ?? fallbackFocus)?.focus({ preventScroll: true });
}

/**
 * A self-contained measure navigator. The component owns its labelled native
 * controls and focus repair; its input state stays owned by the caller. Source
 * identities retain controls across changes to labels, ordering and selection.
 */
export class MusicEventNavigator extends LitElement {
  static override properties = {
    state: { attribute: false },
    navigationLabel: { attribute: 'aria-label' },
  };

  static override styles = css`
    :host {
      display: block;
      min-width: 0;
      max-height: 360px;
      margin: 14px 0 0;
      overflow: auto;
      color: var(--music-ui-color-ink);
      font: inherit;
    }
    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }
    .field-help {
      margin: 0;
      color: var(--music-ui-color-muted);
      font-size: 0.75rem;
      font-weight: 400;
      line-height: 1.5;
    }
    en-button {
      max-width: calc(100% - 6px);
      margin: 3px;
    }
    en-button::part(control) {
      min-width: var(--music-ui-control-size);
      min-height: var(--music-ui-control-size);
      padding: 8px 13px;
      border: var(--music-ui-border-width) solid var(--music-ui-color-border);
      border-radius: var(--music-ui-control-radius);
      background: var(--music-ui-color-surface);
      color: var(--music-ui-color-ink);
      font-size: 0.78rem;
      font-weight: var(--music-ui-control-weight);
      line-height: 1.35;
      text-align: start;
      overflow-wrap: anywhere;
    }
    en-button:hover::part(control) {
      border-color: var(--music-ui-color-border);
      background: var(--music-ui-color-active);
    }
    en-button::part(control):focus-visible, nav:focus-visible {
      outline: var(--music-ui-focus-width) solid var(--music-ui-color-focus);
      outline-offset: calc(-1 * var(--music-ui-focus-width));
    }
    .event-marking-link {
      display: block;
      max-width: calc(100% - 22px);
      margin: 3px 3px 3px 19px;
    }
    .event-marking-link::part(control) {
      padding: 6px 9px;
      border-left-width: 3px;
      color: #596c50;
      background: #f7f9f3;
      font-size: 0.73rem;
      line-height: 1.3;
    }
    en-button[aria-pressed='true']::part(control), en-button[aria-current='true']::part(control) {
      border-color: var(--music-ui-color-border);
      color: var(--music-ui-color-ink);
      background: var(--music-ui-color-active);
    }
    @media (forced-colors: active) {
      en-button[aria-pressed='true']::part(control), en-button[aria-current='true']::part(control) {
        border-color: Highlight;
        color: ButtonText;
        background: Canvas;
        outline: 2px solid Highlight;
        outline-offset: calc(-1 * var(--music-ui-focus-width));
      }
      en-button::part(control):focus-visible, nav:focus-visible {
        outline: var(--music-ui-focus-width) dashed Highlight;
      }
    }
  `;

  state?: EventNavigatorState;
  navigationLabel = DEFAULT_NAVIGATION_LABEL;
  private fallbackFocus?: HTMLElement;
  private focused?: NavigatorFocus;

  /** Preserve the coordinator's synchronous projection and focus contract. */
  renderState(state: EventNavigatorState, fallbackFocus: HTMLElement): void {
    this.fallbackFocus = fallbackFocus;
    this.state = state;
    this.requestUpdate();
    this.performUpdate();
  }

  protected override willUpdate(): void {
    this.focused = captureFocus(this.renderRoot as ShadowRoot);
  }

  protected override updated(): void {
    for (const host of this.renderRoot.querySelectorAll('en-button')) {
      (host as HTMLElement & { performUpdate?: () => void }).performUpdate?.();
    }
    restoreFocus(this.renderRoot as ShadowRoot, this.focused,
      this.fallbackFocus ?? this.renderRoot.querySelector<HTMLElement>('nav') ?? undefined);
    this.focused = undefined;
  }

  private readonly navigate = (event: MouseEvent): void => {
    const button = event.composedPath().find((item): item is HTMLElement =>
      item instanceof Element && (item.localName === 'en-button' || item.localName === 'button') && this.renderRoot.contains(item));
    const sourceId = button?.dataset.sourceId;
    if (!sourceId) return;
    this.dispatchEvent(new CustomEvent<NavigateRequestDetail>('navigate-request', {
      bubbles: true,
      composed: true,
      detail: {
        sourceId,
        shiftKey: event.shiftKey === true,
        metaKey: event.metaKey === true,
        ctrlKey: event.ctrlKey === true,
        altKey: event.altKey === true,
      },
    }));
  };

  protected override render(): TemplateResult {
    return html`<nav role="navigation" aria-label=${this.navigationLabel || DEFAULT_NAVIGATION_LABEL}
      tabindex="-1" @click=${this.navigate}>${this.state ? eventNavigatorTemplate(this.state) : nothing}</nav>`;
  }
}

if (!customElements.get('music-event-navigator')) customElements.define('music-event-navigator', MusicEventNavigator);

const mounted = new WeakSet<HTMLElement>();

/**
 * Compatibility for hosts that supply their own native region. New workspaces
 * use music-event-navigator, which owns the same view inside its shadow root.
 */
export function renderEventNavigator(host: HTMLElement, state: EventNavigatorState, fallbackFocus: HTMLElement): void {
  if (host instanceof MusicEventNavigator) {
    host.renderState(state, fallbackFocus);
    return;
  }
  const focused = captureFocus(host);
  if (!mounted.has(host)) {
    host.replaceChildren();
    mounted.add(host);
  }
  render(eventNavigatorTemplate(state), host);
  for (const child of host.querySelectorAll('en-button')) {
    (child as HTMLElement & { performUpdate?: () => void }).performUpdate?.();
  }
  restoreFocus(host, focused, fallbackFocus);
}

declare global {
  interface HTMLElementTagNameMap { 'music-event-navigator': MusicEventNavigator }
  interface HTMLElementEventMap { 'navigate-request': CustomEvent<NavigateRequestDetail> }
}
