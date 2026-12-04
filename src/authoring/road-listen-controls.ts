import { css, html, LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import '@en-reve/elements/define/alert.js';
import '@en-reve/elements/define/button.js';
import '@en-reve/elements/define/progress-bar.js';
import '@en-reve/elements/define/select.js';
import '@en-reve/elements/define/text-field.js';
import { DEFAULT_STAFF_RANGE, midiToPitchName } from './road-realization-engine.js';
import type { ListenState, RealizationConfig, StaffRange } from './road-realization-engine.js';
import { DEFAULT_OLLAMA_BASE_URL, DEFAULT_OLLAMA_MODEL, MAX_STYLE_CHARS } from './road-realization-ollama.js';
import { authorPanelBounds } from './panel-bounds.js';
import { createPopoverPositioner } from './popover-position.js';
import type { PopoverPositioner } from './popover-position.js';

const PITCH_OPTIONS = Array.from({ length: 73 }, (_, index) => {
  const midi = 24 + index; // C1..C7
  return { midi, label: midiToPitchName(midi) };
});

/** Lazy-loaded Lit UI for Three Roads Listen preparation, settings panel, and recovery. */
export class RoadListenControls extends LitElement {
  static override properties = {
    state: { attribute: false },
    config: { attribute: false },
    staves: { attribute: false },
    evalCount: { type: Number },
    onsetWarning: { attribute: false },
    nonLoopbackWarning: { type: Boolean },
    settingsOpen: { type: Boolean },
  };

  static override styles = css`
    :host { display: block; margin-top: 8px; }
    :host([hidden]) { display: none !important; }
    .road-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .road-progress { display: inline-flex; align-items: center; gap: 8px; font-size: 0.84rem; color: var(--author-muted, #55606e); }
    en-progress-bar { width: 120px; }
    en-button::part(control) {
      font-size: 0.84rem;
      padding: 8px 13px;
    }
    en-button[aria-expanded="true"]::part(control) {
      border-color: var(--author-border, #c8cdd4);
      background: var(--accent-soft, #e8edf2);
    }
    en-alert.notice {
      display: block;
      margin: 8px 0 0;
      --en-alert-background: var(--author-warning-surface, #fff5df);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    en-alert.error {
      display: block;
      margin: 8px 0 0;
      --en-alert-background: var(--author-error-surface, #fff0f1);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-error, #a32934);
    }
    .error-body {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px; justify-content: space-between; width: 100%;
    }
    .error-actions { display: flex; flex-wrap: wrap; gap: 8px; }

    /* Side panel matching Author's Properties / More panel */
    .settings-panel {
      position: fixed;
      inset: calc(64px + var(--music-ui-safe-top, 0px)) calc(12px + var(--music-ui-safe-right, 0px)) calc(12px + var(--music-ui-safe-bottom, 0px)) auto;
      width: min(380px, calc(100vw - 24px));
      max-height: calc(100dvh - 80px - var(--music-ui-safe-top, 0px) - var(--music-ui-safe-bottom, 0px));
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--author-divider, #d8dde3);
      border-radius: 11px;
      background: var(--paper, #fff);
      color: var(--author-ink, #20252b);
      box-shadow: 0 15px 40px rgba(20, 28, 36, 0.16), 0 2px 5px rgba(20, 28, 36, 0.05);
      overflow: hidden;
      z-index: 40;
    }
    .settings-panel:not(:popover-open)[data-open="false"] { display: none; }
    .panel-header {
      flex: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 14px;
      border-bottom: 1px solid var(--author-divider, #d8dde3);
      background: var(--author-surface, #fff);
    }
    .panel-header h2 { margin: 0; font-size: 1.05rem; font-weight: 600; }
    .panel-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      overscroll-behavior: contain;
      scrollbar-gutter: stable;
      padding: 12px 14px 16px;
      display: grid;
      gap: 12px;
      align-content: start;
    }
    en-select, en-text-field { width: 100%; }
    .section-heading { margin: 4px 0 0; font-size: 0.86rem; font-weight: 600; color: var(--author-control-ink, #20252b); }
    .staff-ranges { display: grid; gap: 10px; }
    .staff-range-row {
      display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
      padding: 10px; border: 1px solid var(--author-divider, #d8dde3); border-radius: 8px;
    }
    .staff-range-row strong { grid-column: 1 / -1; font-size: 0.84rem; font-weight: 600; }
    .help { margin: 0; font-size: 0.78rem; line-height: 1.45; color: var(--author-muted, #55606e); }
    .panel-footer {
      flex: none;
      padding: 8px 14px;
      border-top: 1px solid var(--author-divider, #d8dde3);
      background: var(--author-surface, #fff);
      display: flex;
      justify-content: flex-start;
    }
    @media (max-width: 640px) {
      .settings-panel {
        inset: auto 8px calc(8px + var(--music-ui-safe-bottom, 0px)) 8px;
        width: auto;
        max-height: min(72dvh, calc(100dvh - 80px));
      }
    }
  `;

  state: ListenState = { kind: 'idle', needsPrepare: false };
  config: RealizationConfig = {
    provider: 'mock',
    baseUrl: DEFAULT_OLLAMA_BASE_URL,
    model: DEFAULT_OLLAMA_MODEL,
    styleText: '',
    staffRanges: new Map(),
  };
  staves: readonly { readonly id: string; readonly label: string }[] = [];
  evalCount = 0;
  onsetWarning: string | null = null;
  nonLoopbackWarning = false;
  settingsOpen = false;
  private positioner?: PopoverPositioner;

  override disconnectedCallback(): void {
    this.positioner?.dispose();
    this.positioner = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('staves')) {
      this.hidden = this.staves.length === 0;
      if (this.hidden && this.settingsOpen) this.closePanel();
    }
  }

  private panelElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('#road-settings-panel') ?? null;
  }

  private triggerElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('#road-settings-trigger') ?? null;
  }

  private ensurePositioner(panel: HTMLElement): PopoverPositioner {
    if (!this.positioner) {
      this.positioner = createPopoverPositioner({
        panel,
        getBounds: invoker => authorPanelBounds(this.ownerDocument, invoker),
        allowUnanchored: true,
      });
    }
    return this.positioner;
  }

  openPanel(): void {
    this.settingsOpen = true;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      const panel = this.panelElement();
      if (!panel) return;
      try {
        if (typeof panel.showPopover === 'function' && !panel.matches(':popover-open')) {
          panel.showPopover();
        }
        this.ensurePositioner(panel).open(this.triggerElement());
      } catch {
        // Fallback: data-open="true" displays the fixed panel without native top-layer support.
      }
    });
  }

  closePanel(): void {
    const panel = this.panelElement();
    this.settingsOpen = false;
    this.positioner?.close();
    if (panel) {
      try {
        if (typeof panel.hidePopover === 'function' && panel.matches(':popover-open')) {
          panel.hidePopover();
        }
      } catch {
        // Ignore fallback close errors.
      }
    }
    this.requestUpdate();
  }

  private togglePanel(): void {
    if (this.settingsOpen) this.closePanel();
    else this.openPanel();
  }

  private onPanelToggle(event: Event): void {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState === 'open' || toggle.newState === 'closed') {
      this.settingsOpen = toggle.newState === 'open';
      if (this.settingsOpen) {
        const panel = this.panelElement();
        if (panel) this.ensurePositioner(panel).open(this.triggerElement());
      } else {
        this.positioner?.close();
      }
    }
  }

  private emit(name: string, detail?: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private onProviderChange(event: Event): void {
    const provider = (event.target as HTMLSelectElement).value === 'ollama' ? 'ollama' : 'mock';
    this.emit('road-config-change', { provider });
  }

  private onBaseUrlChange(event: Event): void {
    const baseUrl = (event.target as HTMLInputElement).value;
    this.emit('road-config-change', { baseUrl });
  }

  private onStyleChange(event: Event): void {
    const styleText = (event.target as HTMLInputElement).value.slice(0, MAX_STYLE_CHARS);
    this.emit('road-config-change', { styleText });
  }

  private onRangeChange(staffId: string, bound: 'minMidi' | 'maxMidi', event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    const current = this.config.staffRanges.get(staffId) ?? DEFAULT_STAFF_RANGE;
    const next: StaffRange = bound === 'minMidi'
      ? { minMidi: Math.min(value, current.maxMidi), maxMidi: current.maxMidi }
      : { minMidi: current.minMidi, maxMidi: Math.max(value, current.minMidi) };
    const staffRanges = new Map(this.config.staffRanges);
    staffRanges.set(staffId, next);
    this.emit('road-config-change', { staffRanges });
  }

  protected override render() {
    if (this.staves.length === 0) return html``;
    const state = this.state;
    const preparing = state.kind === 'preparing';
    const hasRealization = state.kind === 'ready' || state.kind === 'playing' || state.kind === 'paused' || state.kind === 'rendering';
    const isOllama = this.config.provider === 'ollama';

    return html`
      <div class="road-bar">
        ${state.kind === 'preparing'
          ? html`
            <en-button id="road-cancel" variant="secondary" @click=${() => this.emit('road-cancel')}>Cancel</en-button>
            <span class="road-progress">
              <en-progress-bar label="Three Roads preparation progress" max=${Math.max(1, state.totalBatches)} value=${state.batchIndex}></en-progress-bar>
              <span>Bar ${state.measureNumber} · ${state.batchIndex}/${state.totalBatches}${state.attempt > 1 ? ` (retry ${state.attempt})` : ''}</span>
            </span>
          `
          : hasRealization
            ? html`<en-button id="road-restart" variant="secondary" @click=${() => this.emit('road-restart')}>Restart</en-button>`
            : html`<en-button id="road-prepare" variant="primary" class="primary" @click=${() => this.emit('road-prepare')}>Prepare</en-button>`}
        <en-button
          id="road-settings-trigger"
          variant="ghost"
          class="quiet"
          aria-expanded=${String(this.settingsOpen)}
          aria-controls="road-settings-panel"
          @click=${this.togglePanel}
        >More</en-button>
      </div>

      ${this.onsetWarning && isOllama && !preparing ? html`<en-alert class="notice" variant="warning" open>${this.onsetWarning}</en-alert>` : ''}

      ${state.kind === 'failed'
        ? html`
          <en-alert class="error" variant="danger" announcement="assertive" open>
            <div class="error-body">
              <span>${state.message}</span>
              <div class="error-actions">
                ${state.cause === 'infeasible'
                  ? html`<en-button id="road-adjust-range" variant="secondary" @click=${this.openPanel}>Adjust range</en-button>`
                  : ''}
                ${state.canSwitchToMock
                  ? html`<en-button id="road-use-mock" variant="secondary" @click=${() => this.emit('road-use-mock')}>Use built-in realizer</en-button>`
                  : ''}
                <en-button id="road-retry" variant="secondary" @click=${() => this.emit('road-restart')}>Restart</en-button>
              </div>
            </div>
          </en-alert>
        `
        : ''}

      <aside
        id="road-settings-panel"
        class="settings-panel"
        popover="auto"
        data-open=${String(this.settingsOpen)}
        aria-labelledby="road-settings-heading"
        @toggle=${this.onPanelToggle}
      >
        <div class="panel-header">
          <h2 id="road-settings-heading">Three Roads playback settings</h2>
          <en-button id="road-settings-close" variant="ghost" class="quiet" aria-label="Hide Three Roads playback settings" @click=${this.closePanel}>Hide</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-provider" label="Realizer" .value=${this.config.provider} ?disabled=${preparing} @en-change=${this.onProviderChange}>
            <en-select-option value="mock">Built-in compliant realizer (offline)</en-select-option>
            <en-select-option value="ollama">Local Ollama (${this.config.model})</en-select-option>
          </en-select>
          ${isOllama
            ? html`
              <en-text-field id="road-base-url" type="url" label="Ollama Base URL" .value=${this.config.baseUrl} ?disabled=${preparing} placeholder=${DEFAULT_OLLAMA_BASE_URL} @en-change=${this.onBaseUrlChange}></en-text-field>
              <en-text-field id="road-style-text" type="text" label="Optional style note" maxlength=${MAX_STYLE_CHARS} .value=${this.config.styleText} ?disabled=${preparing} placeholder="e.g. lyrical tango, angular" @en-change=${this.onStyleChange}></en-text-field>
              ${this.nonLoopbackWarning ? html`<en-alert class="notice" variant="warning" open style="margin:0">This Base URL points to a non-local host. Clicking Prepare sends score context to that server.</en-alert>` : ''}
            `
            : ''}
          <h3 class="section-heading">Practical range per staff</h3>
          <div class="staff-ranges">
            ${this.staves.map(staff => {
              const range = this.config.staffRanges.get(staff.id) ?? DEFAULT_STAFF_RANGE;
              return html`
                <div class="staff-range-row">
                  <strong>${staff.label}</strong>
                  <en-select label="Lowest" aria-label=${`${staff.label} lowest pitch`} .value=${String(range.minMidi)} ?disabled=${preparing} @en-change=${(e: Event) => this.onRangeChange(staff.id, 'minMidi', e)}>
                    ${PITCH_OPTIONS.map(opt => html`<en-select-option value=${String(opt.midi)}>${opt.label}</en-select-option>`)}
                  </en-select>
                  <en-select label="Highest" aria-label=${`${staff.label} highest pitch`} .value=${String(range.maxMidi)} ?disabled=${preparing} @en-change=${(e: Event) => this.onRangeChange(staff.id, 'maxMidi', e)}>
                    ${PITCH_OPTIONS.map(opt => html`<en-select-option value=${String(opt.midi)}>${opt.label}</en-select-option>`)}
                  </en-select>
                </div>
              `;
            })}
          </div>
          <p class="help">Settings apply to this Listen session only and never modify your score. Ranges allow up to ±3 semitones of soft headspace if needed to fit the written contour.</p>
        </div>
        <div class="panel-footer">
          <en-button id="road-download-evals" variant="ghost" class="quiet" ?disabled=${this.evalCount === 0} @click=${() => this.emit('road-download-evals')}>
            Download evals (JSON)${this.evalCount > 0 ? ` (${this.evalCount})` : ''}
          </en-button>
        </div>
      </aside>
    `;
  }
}

if (!customElements.get('music-road-listen-controls')) {
  customElements.define('music-road-listen-controls', RoadListenControls);
}
