import { css, html, LitElement } from 'lit';
import '@en-reve/elements/define/alert.js';
import '@en-reve/elements/define/button.js';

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
    en-button::part(control) {
      min-height: 36px;
      padding: 4px 10px;
      font-size: 0.84rem;
    }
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
      ? html`<en-button variant="secondary" ?disabled=${this.current.applying} @click=${applyWaitingUpdate}>${this.current.applying ? 'Updating…' : 'Reload to update'}</en-button>`
      : ''}`;
  }
}

/** Non-intrusive top banner shown only when a verified offline update is waiting. */
class UpdateBanner extends LitElement {
  static override styles = css`
    :host { display: block; }
    :host([hidden]) { display: none !important; }
    en-alert {
      --en-alert-background: var(--author-warning-surface, #fff5df);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    en-alert::part(base) {
      border-radius: 0;
      border-inline: 0;
      border-top: 0;
      padding: 8px 16px;
    }
    .banner {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
      gap: 8px 16px; width: 100%; font-size: 0.875rem;
    }
    .actions { display: flex; align-items: center; gap: 8px; }
    en-button::part(control) {
      font-size: 0.84rem;
      padding: 8px 13px;
    }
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
      <en-alert variant="warning" announcement="polite" open>
        <div class="banner">
          <span>A new version of Music Notes is ready.</span>
          <div class="actions">
            <en-button variant="primary" class="primary" ?disabled=${this.current.applying} @click=${applyWaitingUpdate}>
              ${this.current.applying ? 'Updating…' : 'Reload to update'}
            </en-button>
            <en-button variant="ghost" class="quiet" ?disabled=${this.current.applying} @click=${dismissWaitingUpdate}>Later</en-button>
          </div>
        </div>
      </en-alert>
    `;
  }
}

if (!customElements.get('music-offline-status')) customElements.define('music-offline-status', OfflineStatus);
if (!customElements.get('music-update-banner')) customElements.define('music-update-banner', UpdateBanner);
