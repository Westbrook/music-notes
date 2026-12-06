import { css, html, LitElement } from 'lit';
import type { TemplateResult } from 'lit';
import '@en-reve/elements/define/alert.js';
import '@en-reve/elements/define/button.js';

export type AuthorToastVariant = 'info' | 'warning' | 'danger' | 'success';

export interface AuthorToastAction {
  readonly id?: string;
  readonly label: string;
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  readonly onClick: () => void;
}

export interface AuthorToastOptions {
  readonly id: string;
  readonly message: string;
  readonly variant?: AuthorToastVariant;
  readonly announcement?: 'polite' | 'assertive';
  readonly scope?: string;
  readonly dismissible?: boolean;
  readonly autoDismissMs?: number;
  readonly actions?: readonly AuthorToastAction[];
}

interface ActiveToast extends AuthorToastOptions {
  readonly variant: AuthorToastVariant;
  readonly announcement: 'polite' | 'assertive';
  readonly dismissible: boolean;
}

/**
 * Fixed bottom-left canvas alert/toast delivery region.
 * Floats above the bottom dock without shifting dock or score layout.
 * Empty when no alerts are active so idle pages carry zero alert DOM.
 */
export class AuthorToastRegion extends LitElement {
  static override styles = css`
    :host {
      position: fixed;
      left: calc(16px + var(--music-ui-safe-left, 0px));
      bottom: calc(var(--author-dock-height, 76px) + 12px + var(--music-ui-safe-bottom, 0px));
      z-index: 35;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(440px, calc(100vw - 32px - var(--music-ui-safe-left, 0px) - var(--music-ui-safe-right, 0px)));
      max-width: 100%;
      pointer-events: none;
    }
    :host([hidden]) { display: none !important; }
    en-alert {
      pointer-events: auto;
      display: block;
      box-shadow: 0 10px 28px rgba(20, 28, 36, 0.16), 0 2px 6px rgba(20, 28, 36, 0.08);
      border-radius: 10px;
    }
    en-alert[data-variant='warning'] {
      --en-alert-background: var(--author-warning-surface, #fff5df);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    en-alert[data-variant='danger'] {
      --en-alert-background: var(--author-error-surface, #fff0f1);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-error, #a32934);
    }
    en-alert[data-variant='info'], en-alert[data-variant='success'] {
      --en-alert-background: var(--paper, #fff);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    .toast-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
      width: 100%;
    }
    .toast-message {
      flex: 1 1 200px;
      font-size: 0.85rem;
      line-height: 1.4;
    }
    .toast-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .toast-actions en-button::part(control) {
      font-size: 0.8rem;
      padding: 5px 10px;
      min-height: 30px;
    }
    @media print { :host { display: none !important; } }
  `;

  private readonly toasts = new Map<string, ActiveToast>();
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  override connectedCallback(): void {
    super.connectedCallback();
    this.hidden = this.toasts.size === 0;
  }

  show(options: AuthorToastOptions): void {
    const existingTimer = this.timers.get(options.id);
    if (existingTimer !== undefined) {
      clearTimeout(existingTimer);
      this.timers.delete(options.id);
    }
    const toast: ActiveToast = {
      ...options,
      variant: options.variant ?? 'info',
      announcement: options.announcement ?? (options.variant === 'danger' ? 'assertive' : 'polite'),
      dismissible: options.dismissible ?? true,
    };
    this.toasts.set(options.id, toast);
    this.hidden = false;
    if (options.autoDismissMs && options.autoDismissMs > 0) {
      this.timers.set(options.id, setTimeout(() => this.dismiss(options.id), options.autoDismissMs));
    }
    this.requestUpdate();
  }

  dismiss(id: string): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    if (this.toasts.delete(id)) {
      this.hidden = this.toasts.size === 0;
      this.requestUpdate();
    }
  }

  clearScope(scope: string): void {
    let changed = false;
    for (const [id, toast] of this.toasts) {
      if (toast.scope === scope) {
        const timer = this.timers.get(id);
        if (timer !== undefined) {
          clearTimeout(timer);
          this.timers.delete(id);
        }
        this.toasts.delete(id);
        changed = true;
      }
    }
    if (changed) {
      this.hidden = this.toasts.size === 0;
      this.requestUpdate();
    }
  }

  has(id: string): boolean {
    return this.toasts.has(id);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }

  protected override render(): TemplateResult {
    const items = [...this.toasts.values()];
    if (!items.length) return html``;
    return html`
      ${items.map(toast => html`
        <en-alert
          data-toast-id=${toast.id}
          data-variant=${toast.variant}
          variant=${toast.variant}
          announcement=${toast.announcement}
          open
        >
          <div class="toast-body">
            <span class="toast-message">${toast.message}</span>
            ${(toast.actions?.length || toast.dismissible) ? html`
              <div class="toast-actions">
                ${(toast.actions ?? []).map(action => html`
                  <en-button
                    id=${action.id ?? ''}
                    variant=${action.variant ?? 'secondary'}
                    @click=${action.onClick}
                  >${action.label}</en-button>
                `)}
                ${toast.dismissible ? html`
                  <en-button
                    variant="ghost"
                    aria-label="Dismiss message"
                    @click=${() => this.dismiss(toast.id)}
                  >Dismiss</en-button>
                ` : ''}
              </div>
            ` : ''}
          </div>
        </en-alert>
      `)}
    `;
  }
}

if (!customElements.get('music-toast-region')) customElements.define('music-toast-region', AuthorToastRegion);

export function getAuthorToastRegion(doc: Document = document): AuthorToastRegion | null {
  return doc.getElementById('author-toast-region') as AuthorToastRegion | null;
}

declare global {
  interface HTMLElementTagNameMap { 'music-toast-region': AuthorToastRegion }
}
