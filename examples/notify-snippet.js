// Floating status toast. Reference copy: js/status.js and .toast in css/style.css.
// Markup:
// <div id="global-status" class="toast" role="status" aria-live="polite" hidden>
//   <span data-status-text></span>
//   <button type="button" aria-label="Dismiss message">×</button>
// </div>
// CSS: .toast { position: fixed; top: 0.75rem; left: 50%; transform: translateX(-50%); z-index: 40; }

export const STATUS_MS = 10000;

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
