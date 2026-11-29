/** Floating status toast. Auto-dismisses. Does not touch layout. */

export const STATUS_MS = 10000;

/**
 * @param {HTMLElement} el element with [hidden], role="status", aria-live="polite"
 * @param {{ timeout?: number }} [options]
 */
export function createStatus(el, { timeout = STATUS_MS } = {}) {
  let timer = null;
  let shown = "";
  const text = el.querySelector("[data-status-text]");

  function dismiss() {
    clearTimeout(timer);
    timer = null;
    shown = "";
    if (text) text.textContent = "";
    el.hidden = true;
  }

  function show(message, { restart = false } = {}) {
    const next = message || "";
    if (!next) {
      dismiss();
      return;
    }
    if (text) text.textContent = next;
    el.hidden = false;
    if (next === shown && !restart) return;
    shown = next;
    clearTimeout(timer);
    timer = setTimeout(dismiss, timeout);
  }

  return { show, dismiss };
}
