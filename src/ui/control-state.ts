/**
 * Disabled-state detection that works for native buttons and en-button hosts.
 *
 * en-button mirrors the live property onto its inner control; the reflected
 * attribute can lag a pending render, so the property is trusted for en-button
 * hosts. Native buttons match `:disabled`, which also follows fieldset and
 * legend exception rules in the logical tree.
 */
export function isControlDisabled(element: Element): boolean {
  const candidate = element as { disabled?: unknown };
  if (element instanceof HTMLElement && (element.localName === 'en-button' || element.localName === 'en-toggle-button') && typeof candidate.disabled === 'boolean') {
    return candidate.disabled;
  }
  if (element instanceof HTMLElement && element.matches(':disabled')) return true;
  if (typeof candidate.disabled === 'boolean') return candidate.disabled;
  return element.hasAttribute('disabled');
}

/**
 * Sets a control's disabled state and flushes the inner control for en-button
 * hosts, so focus, clicks, and `:disabled` checks observe the change
 * synchronously. Native controls take the plain property assignment.
 */
export function setControlDisabled(element: Element, disabled: boolean): void {
  if (element instanceof HTMLElement && (element.localName === 'en-button' || element.localName === 'en-toggle-button')) {
    const host = element as HTMLElement & { disabled: boolean; performUpdate?: () => void };
    if (host.disabled === disabled) return;
    host.disabled = disabled;
    host.performUpdate?.();
    return;
  }
  (element as { disabled?: boolean }).disabled = disabled;
}
