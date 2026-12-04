import { css, html, LitElement } from 'lit';

export interface OfflineState {
  message: string;
  updateReady: boolean;
  applying: boolean;
  dismissed: boolean;
}

type Listener = (state: OfflineState) => void;

const listeners = new Set<Listener>();
let state: OfflineState = {
  message: import.meta.env.PROD ? 'Preparing this device for offline use…' : 'Offline setup is available in the production app.',
  updateReady: false,
  applying: false,
  dismissed: false,
};
let started = false;
let waitingWorker: ServiceWorker | null = null;
let lastDismissedWorker: ServiceWorker | null = null;
let reloadFn: () => void = () => window.location.reload();

function notify(): void {
  const snapshot = { ...state };
  for (const listener of listeners) listener(snapshot);
}

function setState(patch: Partial<OfflineState>): void {
  state = { ...state, ...patch };
  notify();
}

function setWaiting(worker: ServiceWorker | null): void {
  waitingWorker = worker;
  if (worker && worker !== lastDismissedWorker) {
    setState({ updateReady: true, dismissed: false });
  } else if (!worker) {
    setState({ updateReady: false, applying: false });
  }
}

function watchInstalling(worker: ServiceWorker | null, container: ServiceWorkerContainer): void {
  if (!worker) return;
  const check = (): void => {
    if (worker.state === 'installed' && container.controller) {
      worker.removeEventListener('statechange', check);
      setWaiting(worker);
    } else if (worker.state === 'redundant') {
      worker.removeEventListener('statechange', check);
    }
  };
  worker.addEventListener('statechange', check);
  check();
}

async function prepareOffline(container: ServiceWorkerContainer): Promise<void> {
  try {
    const registration = await container.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL, updateViaCache: 'none',
    });
    if (registration.waiting && container.controller) setWaiting(registration.waiting);
    registration.addEventListener('updatefound', () => watchInstalling(registration.installing, container));
    container.addEventListener('controllerchange', () => {
      if (state.applying) reloadFn();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') void registration.update().catch(() => {});
    });
    const worker = registration.installing;
    if (!registration.active && worker) {
      await new Promise<void>((resolve, reject) => {
        const check = (): void => {
          if (worker.state === 'activated') { worker.removeEventListener('statechange', check); resolve(); }
          if (worker.state === 'redundant') { worker.removeEventListener('statechange', check); reject(new Error('Setup failed')); }
        };
        worker.addEventListener('statechange', check); check();
      });
    }
    if (!registration.active) throw new Error('No active worker');
    // Storage may have been evicted independently of the registration.
    // Verify (and, online, repair) this release before claiming readiness.
    await new Promise<void>((resolve, reject) => {
      const channel = new MessageChannel();
      const finish = (ready: boolean): void => {
        clearTimeout(timeout); channel.port1.close();
        if (ready) resolve(); else reject(new Error('Offline files unavailable'));
      };
      const timeout = setTimeout(() => finish(false), 30_000);
      channel.port1.onmessage = event => finish(event.data === true);
      registration.active!.postMessage('prepare-offline', [channel.port2]);
    });
    setState({ message: 'Ready for offline use. Updates apply when you choose Reload to update or reopen Music Notes.' });
  } catch {
    setState({ message: 'Offline setup is unavailable. Keep a connection and reopen the app to try again.' });
  }
}

function ensureStarted(): void {
  if (started || !import.meta.env.PROD) return;
  started = true;
  if (!('serviceWorker' in navigator)) {
    setState({ message: 'Offline setup is unavailable. Keep a connection and reopen the app to try again.' });
    return;
  }
  void prepareOffline(navigator.serviceWorker);
}

export function applyWaitingUpdate(): void {
  if (!waitingWorker || state.applying) return;
  setState({ applying: true });
  waitingWorker.postMessage('apply-update');
}

export function dismissWaitingUpdate(): void {
  lastDismissedWorker = waitingWorker;
  setState({ dismissed: true });
}

/** Test-only helper to exercise update detection and reload without a build server. */
export function _setOfflineTestHooks(options: { container?: ServiceWorkerContainer; reload?: () => void; reset?: boolean }): Promise<void> | undefined {
  if (options.reset) {
    started = false;
    waitingWorker = null;
    lastDismissedWorker = null;
    reloadFn = () => window.location.reload();
    setState({
      message: import.meta.env.PROD ? 'Preparing this device for offline use…' : 'Offline setup is available in the production app.',
      updateReady: false, applying: false, dismissed: false,
    });
  }
  if (options.reload) reloadFn = options.reload;
  if (options.container) {
    started = true;
    return prepareOffline(options.container);
  }
  return undefined;
}

/** Installation state owns only its own text, independently of musical state. */
class OfflineStatus extends LitElement {
  static override styles = css`
    :host { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    button {
      font: inherit; font-weight: 550; min-height: 36px; padding: 4px 10px;
      border-radius: 6px; border: 1px solid var(--author-border, #c8cdd4);
      background: var(--author-surface, #fff); color: var(--author-control-ink, #20252b);
      cursor: pointer;
    }
    button:hover:not(:disabled) { background: var(--accent-soft, #e8edf2); }
    button:focus-visible { outline: 2px solid var(--author-focus, #175c96); outline-offset: 2px; }
  `;

  private current: OfflineState = { ...state };
  private readonly onState: Listener = next => { this.current = next; this.requestUpdate(); };

  override connectedCallback(): void {
    super.connectedCallback();
    listeners.add(this.onState);
    this.current = { ...state };
    ensureStarted();
  }

  override disconnectedCallback(): void {
    listeners.delete(this.onState);
    super.disconnectedCallback();
  }

  protected override render() {
    return html`<span role="status">${this.current.message}</span>${this.current.updateReady
      ? html`<button type="button" ?disabled=${this.current.applying} @click=${applyWaitingUpdate}>${this.current.applying ? 'Updating…' : 'Reload to update'}</button>`
      : ''}`;
  }
}

/** Non-intrusive top banner shown only when a verified offline update is waiting. */
class UpdateBanner extends LitElement {
  static override styles = css`
    :host { display: block; }
    :host([hidden]) { display: none !important; }
    .banner {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 16px; padding: 8px 16px;
      background: var(--author-warning-surface, #fff5df);
      border-bottom: 1px solid var(--author-divider, #d8dde3);
      color: var(--author-ink, #20252b); font-size: 0.875rem;
    }
    .actions { display: flex; align-items: center; gap: 8px; }
    button {
      font: inherit; font-size: 0.84rem; font-weight: 550; min-height: 44px; padding: 8px 13px;
      border-radius: 6px; border: 1px solid var(--author-border, #c8cdd4); cursor: pointer;
    }
    .primary { background: var(--accent, #20252b); border-color: var(--accent, #20252b); color: #fff; }
    .primary:hover:not(:disabled) { background: var(--accent-hover, #17212b); }
    .quiet { background: transparent; border-color: transparent; color: var(--author-control-ink, #20252b); }
    .quiet:hover:not(:disabled) { background: var(--accent-soft, rgba(0, 0, 0, 0.06)); }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    button:focus-visible { outline: 2px solid var(--author-focus, #175c96); outline-offset: 2px; }
  `;

  private current: OfflineState = { ...state };
  private readonly onState: Listener = next => {
    this.current = next;
    this.hidden = !next.updateReady || next.dismissed;
    this.requestUpdate();
  };

  override connectedCallback(): void {
    super.connectedCallback();
    listeners.add(this.onState);
    this.current = { ...state };
    this.hidden = !this.current.updateReady || this.current.dismissed;
    ensureStarted();
  }

  override disconnectedCallback(): void {
    listeners.delete(this.onState);
    super.disconnectedCallback();
  }

  protected override render() {
    if (!this.current.updateReady || this.current.dismissed) return html``;
    return html`
      <div class="banner" role="status" aria-live="polite">
        <span>A new version of Music Notes is ready.</span>
        <div class="actions">
          <button type="button" class="primary" ?disabled=${this.current.applying} @click=${applyWaitingUpdate}>
            ${this.current.applying ? 'Updating…' : 'Reload to update'}
          </button>
          <button type="button" class="quiet" ?disabled=${this.current.applying} @click=${dismissWaitingUpdate}>Later</button>
        </div>
      </div>
    `;
  }
}

if (!customElements.get('music-offline-status')) customElements.define('music-offline-status', OfflineStatus);
if (!customElements.get('music-update-banner')) customElements.define('music-update-banner', UpdateBanner);
