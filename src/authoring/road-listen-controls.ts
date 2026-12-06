import { css, html, LitElement } from 'lit';
import type { PropertyValues } from 'lit';
import '@en-reve/elements/define/alert.js';
import '@en-reve/elements/define/button.js';
import '@en-reve/elements/define/progress-bar.js';
import '@en-reve/elements/define/select.js';
import '@en-reve/elements/define/text-field.js';
import {
  DEFAULT_REALIZATION_STRATEGY,
  DEFAULT_STAFF_RANGE,
  midiToPitchName,
  REALIZATION_STRATEGIES,
  strategyInfoOf,
} from './road-realization-engine.js';
import type {
  ListenState,
  RealizationConfig,
  RealizationRunRecord,
  RealizationStrategy,
  StaffRange,
} from './road-realization-engine.js';
import { DEFAULT_OLLAMA_BASE_URL, DEFAULT_OLLAMA_MODEL, MAX_STYLE_CHARS } from './road-realization-ollama.js';
import { authorPanelBounds } from './panel-bounds.js';
import { createPopoverPositioner } from './popover-position.js';
import type { PopoverPositioner } from './popover-position.js';
import { getAuthorToastRegion } from './ui/toast-region.js';
import { buttonContent } from '../ui/button-content.js';
import { phX } from '../ui/icons/phosphor.js';

const PITCH_OPTIONS = Array.from({ length: 73 }, (_, index) => {
  const midi = 24 + index; // C1..C7
  return { midi, label: midiToPitchName(midi) };
});

/** Lazy-loaded Lit UI for Three Roads Listen preparation, settings panel, admin comparison lab, and recovery. */
export class RoadListenControls extends LitElement {
  static override properties = {
    state: { attribute: false },
    config: { attribute: false },
    staves: { attribute: false },
    evalCount: { type: Number },
    onsetWarning: { attribute: false },
    nonLoopbackWarning: { type: Boolean },
    settingsOpen: { type: Boolean },
    adminOpen: { type: Boolean },
    runs: { attribute: false },
    activeRunId: { attribute: false },
    currentPartId: { type: String },
  };

  static override styles = css`
    :host { display: block; margin: 0; }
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
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .admin-panel {
      width: min(520px, calc(100vw - 24px));
    }
    .admin-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .runs-list {
      display: grid;
      gap: 10px;
    }
    .run-card {
      padding: 10px 12px;
      border: 1px solid var(--author-divider, #d8dde3);
      border-radius: 8px;
      background: var(--paper, #fff);
      display: grid;
      gap: 8px;
    }
    .run-card[data-active="true"] {
      border-color: var(--author-border, #8d99a6);
      background: var(--accent-soft, #eef3f8);
    }
    .run-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .run-card-title {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 0.84rem;
    }
    .run-badge {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      border-radius: 999px;
      font-size: 0.72rem;
      font-weight: 600;
      background: var(--author-surface, #f2f4f7);
      border: 1px solid var(--author-divider, #d8dde3);
      color: var(--author-ink, #20252b);
    }
    .run-metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px 10px;
      font-size: 0.76rem;
      color: var(--author-muted, #55606e);
    }
    .run-metrics strong {
      display: block;
      font-size: 0.82rem;
      color: var(--author-ink, #20252b);
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 640px) {
      .settings-panel {
        inset: auto 8px calc(8px + var(--music-ui-safe-bottom, 0px)) 8px;
        width: auto;
        max-height: min(72dvh, calc(100dvh - 80px));
      }
      .run-metrics {
        grid-template-columns: repeat(2, minmax(0, 1fr));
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
    strategy: DEFAULT_REALIZATION_STRATEGY,
  };
  staves: readonly { readonly id: string; readonly label: string }[] = [];
  evalCount = 0;
  onsetWarning: string | null = null;
  nonLoopbackWarning = false;
  settingsOpen = false;
  adminOpen = false;
  runs: readonly RealizationRunRecord[] = [];
  activeRunId: string | null = null;
  currentPartId = 'score';
  private positioner?: PopoverPositioner;
  private adminPositioner?: PopoverPositioner;

  override disconnectedCallback(): void {
    this.positioner?.dispose();
    this.positioner = undefined;
    this.adminPositioner?.dispose();
    this.adminPositioner = undefined;
    getAuthorToastRegion(this.ownerDocument)?.clearScope('road-listen');
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('staves')) {
      this.hidden = this.staves.length === 0;
      if (this.hidden && this.settingsOpen) this.closePanel();
      if (this.hidden && this.adminOpen) this.closeAdminPanel();
    }
  }

  protected override updated(): void {
    this.syncToasts();
  }

  private syncToasts(): void {
    const region = getAuthorToastRegion(this.ownerDocument);
    if (!region) return;
    if (this.hidden) {
      region.clearScope('road-listen');
      return;
    }
    const preparing = this.state.kind === 'preparing';
    const isOllama = this.config.provider === 'ollama';
    if (this.onsetWarning && isOllama && !preparing) {
      region.show({
        id: 'road-listen-notice',
        scope: 'road-listen',
        variant: 'warning',
        message: this.onsetWarning,
      });
    } else {
      region.dismiss('road-listen-notice');
    }
    if (this.state.kind === 'failed') {
      const actions = [];
      if (this.state.cause === 'infeasible') {
        actions.push({ id: 'road-adjust-range', label: 'Adjust range', onClick: () => this.openPanel() });
      }
      if (this.state.canSwitchToMock) {
        actions.push({ id: 'road-use-mock', label: 'Use built-in realizer', onClick: () => this.emit('road-use-mock') });
      }
      actions.push({ id: 'road-retry', label: 'Restart', onClick: () => this.emit('road-restart') });
      region.show({
        id: 'road-listen-error',
        scope: 'road-listen',
        variant: 'danger',
        announcement: 'assertive',
        message: this.state.message,
        actions,
      });
    } else {
      region.dismiss('road-listen-error');
    }
  }

  private panelElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('#road-settings-panel') ?? null;
  }

  private triggerElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('#road-settings-trigger') ?? null;
  }

  private adminPanelElement(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('#road-admin-panel') ?? null;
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

  private ensureAdminPositioner(panel: HTMLElement): PopoverPositioner {
    if (!this.adminPositioner) {
      this.adminPositioner = createPopoverPositioner({
        panel,
        getBounds: invoker => authorPanelBounds(this.ownerDocument, invoker),
        allowUnanchored: true,
      });
    }
    return this.adminPositioner;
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

  openAdminPanel(): void {
    this.closePanel();
    this.adminOpen = true;
    this.requestUpdate();
    void this.updateComplete.then(() => {
      const panel = this.adminPanelElement();
      if (!panel) return;
      try {
        if (typeof panel.showPopover === 'function' && !panel.matches(':popover-open')) {
          panel.showPopover();
        }
        this.ensureAdminPositioner(panel).open(this.triggerElement());
      } catch {
        // Fallback: data-open="true" displays the fixed panel without native top-layer support.
      }
    });
  }

  closeAdminPanel(): void {
    const panel = this.adminPanelElement();
    this.adminOpen = false;
    this.adminPositioner?.close();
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

  private onAdminPanelToggle(event: Event): void {
    const toggle = event as Event & { newState?: string };
    if (toggle.newState === 'open' || toggle.newState === 'closed') {
      this.adminOpen = toggle.newState === 'open';
      if (this.adminOpen) {
        const panel = this.adminPanelElement();
        if (panel) this.ensureAdminPositioner(panel).open(this.triggerElement());
      } else {
        this.adminPositioner?.close();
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

  private onStrategyChange(event: Event): void {
    const raw = (event.target as HTMLSelectElement).value;
    const matched = REALIZATION_STRATEGIES.find(item => item.id === raw);
    const strategy: RealizationStrategy = matched ? matched.id : DEFAULT_REALIZATION_STRATEGY;
    this.emit('road-config-change', { strategy });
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
    const currentStrategy = this.config.strategy ?? DEFAULT_REALIZATION_STRATEGY;
    const activeStrategyInfo = strategyInfoOf(currentStrategy);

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

      ${!getAuthorToastRegion(this.ownerDocument) && this.onsetWarning && isOllama && !preparing ? html`<en-alert class="notice" variant="warning" open>${this.onsetWarning}</en-alert>` : ''}

      ${!getAuthorToastRegion(this.ownerDocument) && state.kind === 'failed'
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
          <en-button id="road-settings-close" variant="ghost" class="quiet" aria-label="Close Three Roads playback settings" @click=${this.closePanel}>${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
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
          <en-button
            id="road-admin-trigger"
            variant="ghost"
            class="quiet"
            aria-expanded=${String(this.adminOpen)}
            aria-controls="road-admin-panel"
            @click=${this.openAdminPanel}
          >Lab / Compare${this.runs.length > 0 ? ` (${this.runs.length})` : ''}</en-button>
        </div>
      </aside>

      <aside
        id="road-admin-panel"
        class="settings-panel admin-panel"
        popover="auto"
        data-open=${String(this.adminOpen)}
        aria-labelledby="road-admin-heading"
        @toggle=${this.onAdminPanelToggle}
      >
        <div class="panel-header">
          <h2 id="road-admin-heading">Three Roads Realization Lab</h2>
          <en-button id="road-admin-close" variant="ghost" class="quiet" aria-label="Close Three Roads Realization Lab" @click=${this.closeAdminPanel}>${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="panel-body">
          <en-select id="road-strategy" label="System 1 strategy" .value=${currentStrategy} ?disabled=${preparing} @en-change=${this.onStrategyChange}>
            ${REALIZATION_STRATEGIES.map(item => html`<en-select-option value=${item.id}>${item.label}</en-select-option>`)}
          </en-select>
          <p class="help">${activeStrategyInfo.description}</p>
          <div class="admin-actions">
            <en-button id="road-admin-run" variant="secondary" ?disabled=${preparing} @click=${() => this.emit('road-restart')}>
              ${preparing ? 'Preparing…' : 'Run selected strategy'}
            </en-button>
          </div>
          <h3 class="section-heading">Recorded runs (${this.runs.length})</h3>
          ${this.runs.length === 0
            ? html`<p class="help">Prepare playback with one or more strategies to compare latency, request counts, and musical quality side by side.</p>`
            : html`
              <div id="road-runs-list" class="runs-list">
                ${this.runs.map(run => {
                  const m = run.metrics;
                  const isActive = run.id === this.activeRunId;
                  const compatible = run.partId === 'score' || run.partId === this.currentPartId;
                  const strategyLabel = strategyInfoOf(m.strategy).shortLabel;
                  return html`
                    <div class="run-card" data-run-id=${run.id} data-active=${String(isActive)}>
                      <div class="run-card-header">
                        <div class="run-card-title">
                          <strong>${strategyLabel}</strong>
                          <span class="run-badge">${m.provider === 'ollama' ? m.model : 'mock'}</span>
                          <span class="run-badge">${run.partLabel}</span>
                          ${isActive ? html`<span class="run-badge">Active</span>` : ''}
                        </div>
                        <en-button
                          variant="secondary"
                          ?disabled=${isActive || preparing || !compatible}
                          title=${compatible ? 'Load this realization into Listen for A/B playback' : `Recorded for ${run.partLabel}; switch to that part to load`}
                          @click=${() => this.emit('road-load-run', { runId: run.id })}
                        >${isActive ? 'Loaded' : 'Load'}</en-button>
                      </div>
                      <div class="run-metrics">
                        <div>Total<strong>${m.totalDurationMs} ms</strong></div>
                        <div>Bar 1 ready<strong>${m.firstMeasureReadyMs} ms</strong></div>
                        <div>Requests<strong>${m.requestCount} (${m.questionCount} q)</strong></div>
                        <div>Avg req<strong>${m.avgRequestMs} ms</strong></div>
                        <div>Avg payload<strong>${(m.avgPayloadBytes / 1024).toFixed(1)} KB</strong></div>
                        <div>Retries / Clamps<strong>${m.retryCount} / ${m.clampedCount}</strong></div>
                      </div>
                    </div>
                  `;
                })}
              </div>
            `}
        </div>
        <div class="panel-footer">
          <en-button id="road-export-comparison" variant="ghost" class="quiet" ?disabled=${this.runs.length === 0} @click=${() => this.emit('road-export-comparison')}>
            Export comparison (JSON)
          </en-button>
          <en-button id="road-clear-runs" variant="ghost" class="quiet" ?disabled=${this.runs.length === 0} @click=${() => this.emit('road-clear-runs')}>
            Clear runs
          </en-button>
        </div>
      </aside>
    `;
  }
}

if (!customElements.get('music-road-listen-controls')) {
  customElements.define('music-road-listen-controls', RoadListenControls);
}
