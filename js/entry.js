/** Enter submits the add form. Call requestSubmit so the form's submit handler runs once. */
export function bindEnterSubmit(input, form) {
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    form.requestSubmit();
  });
}

/** Trimmed text of an add or rename field. Empty string means "do nothing". */
export function readEntry(value) {
  return String(value ?? "").trim();
}
