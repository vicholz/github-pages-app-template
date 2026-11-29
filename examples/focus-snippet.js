// Data-entry focus. Reference copy: js/entry.js and focusPrimary() in js/app.js.

/** Enter submits the add form once. */
export function bindEnterSubmit(input, form) {
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    form.requestSubmit();
  });
}

export function readEntry(value) {
  return String(value ?? "").trim();
}

/**
 * After a successful add, clear the field and focus it again.
 * Call the same focus helper when the user switches to a tab
 * whose job is data entry. Do not focus file pickers or destructive buttons.
 *
 *   const name = readEntry(input.value);
 *   if (!name) return;
 *   add(name);
 *   input.value = "";
 *   input.focus();
 */
export function focusPrimary(view, inputs) {
  const input = inputs[view];
  if (!input) return;
  input.focus();
}
