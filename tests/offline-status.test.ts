// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { _setOfflineTestHooks } from '../src/ui/offline-status.js';

function createWorker(initialState: ServiceWorkerState) {
  const target = new EventTarget();
  const postMessage = vi.fn();
  const worker = Object.assign(target, {
    state: initialState,
    postMessage,
    setState(next: ServiceWorkerState) {
      worker.state = next;
      target.dispatchEvent(new Event('statechange'));
    },
  });
  return worker as unknown as ServiceWorker & { postMessage: ReturnType<typeof vi.fn>; setState(next: ServiceWorkerState): void };
}

function createSwHarness(options: { waiting?: ServiceWorker | null } = {}) {
  const containerTarget = new EventTarget();
  const regTarget = new EventTarget();
  const active = createWorker('activated');
  active.postMessage.mockImplementation((msg: unknown, transfer?: Transferable[]) => {
    const port = transfer?.[0] as { postMessage?: (value: unknown) => void } | undefined;
    if (msg === 'prepare-offline' && port?.postMessage) port.postMessage(true);
  });
  const registration = Object.assign(regTarget, {
    active,
    installing: null as ServiceWorker | null,
    waiting: options.waiting ?? null,
    update: vi.fn().mockResolvedValue(undefined),
  });
  const container = Object.assign(containerTarget, {
    controller: active,
    register: vi.fn().mockResolvedValue(registration),
  });
  return {
    container: container as unknown as ServiceWorkerContainer,
    registration: registration as unknown as ServiceWorkerRegistration & { installing: ServiceWorker | null; waiting: ServiceWorker | null; update: ReturnType<typeof vi.fn> },
    dispatchControllerChange: () => containerTarget.dispatchEvent(new Event('controllerchange')),
    dispatchUpdateFound: (installing: ServiceWorker) => {
      registration.installing = installing;
      regTarget.dispatchEvent(new Event('updatefound'));
    },
  };
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise(resolve => setTimeout(resolve, 0));
}

afterEach(() => {
  document.body.innerHTML = '';
  _setOfflineTestHooks({ reset: true });
});

describe('offline update banner and status', () => {
  it('stays hidden until a new service worker finishes installing, then reveals Reload to update', async () => {
    const reload = vi.fn();
    const harness = createSwHarness();
    const banner = document.createElement('music-update-banner') as HTMLElement & { updateComplete: Promise<boolean> };
    const status = document.createElement('music-offline-status') as HTMLElement & { updateComplete: Promise<boolean> };
    document.body.append(banner, status);
    await _setOfflineTestHooks({ container: harness.container, reload });
    await banner.updateComplete;
    await status.updateComplete;

    expect(banner.hidden).toBe(true);
    expect(status.shadowRoot?.textContent).toContain('Ready for offline use');
    expect(status.shadowRoot?.querySelector('en-button')).toBeNull();

    const nextWorker = createWorker('installing');
    harness.dispatchUpdateFound(nextWorker);
    await flush();
    expect(banner.hidden).toBe(true);

    nextWorker.setState('installed');
    await flush();
    await banner.updateComplete;
    await status.updateComplete;

    expect(banner.hidden).toBe(false);
    expect(banner.shadowRoot?.textContent).toContain('A new version of Music Notes is ready.');
    expect(status.shadowRoot?.querySelector('en-button')?.textContent?.trim()).toBe('Reload to update');

    // Dismissing the banner hides it without applying the update; offline-status still offers Reload.
    const buttons = [...banner.shadowRoot!.querySelectorAll<HTMLElement>('en-button')];
    buttons.find(btn => btn.textContent?.trim() === 'Later')!.click();
    await banner.updateComplete;
    expect(banner.hidden).toBe(true);
    expect(nextWorker.postMessage).not.toHaveBeenCalled();
    expect(status.shadowRoot?.querySelector('en-button')?.textContent?.trim()).toBe('Reload to update');

    // Unrequested controllerchange does not reload the page.
    harness.dispatchControllerChange();
    expect(reload).not.toHaveBeenCalled();

    // Clicking Reload to update posts apply-update and reloads once controllerchange fires.
    status.shadowRoot!.querySelector<HTMLElement>('en-button')!.click();
    await status.updateComplete;
    expect(nextWorker.postMessage).toHaveBeenCalledExactlyOnceWith('apply-update');
    expect(reload).not.toHaveBeenCalled();

    harness.dispatchControllerChange();
    expect(reload).toHaveBeenCalledOnce();
  });

  it('shows the banner immediately when a waiting worker already exists on load', async () => {
    const reload = vi.fn();
    const waiting = createWorker('installed');
    const harness = createSwHarness({ waiting });
    const banner = document.createElement('music-update-banner') as HTMLElement & { updateComplete: Promise<boolean> };
    document.body.append(banner);
    await _setOfflineTestHooks({ container: harness.container, reload });
    await banner.updateComplete;

    expect(banner.hidden).toBe(false);
    const reloadButton = banner.shadowRoot!.querySelector('en-button.primary') as HTMLElement & { disabled: boolean };
    expect(reloadButton.textContent?.trim()).toBe('Reload to update');
    reloadButton.click();
    await banner.updateComplete;
    expect(waiting.postMessage).toHaveBeenCalledExactlyOnceWith('apply-update');
    expect(reloadButton.disabled).toBe(true);

    harness.dispatchControllerChange();
    expect(reload).toHaveBeenCalledOnce();
  });
});
