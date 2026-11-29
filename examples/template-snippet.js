// ${token} substitution without eval.
// Reference copy: js/template.js — keep the behavior aligned.

export const DEFAULT_TEMPLATE = "${name}";

const TOKEN_PATTERN = /\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g;

export function unknownTokens(template, known) {
  const unknown = [];
  for (const match of String(template || "").matchAll(TOKEN_PATTERN)) {
    const key = match[1];
    if (!known.has(key) && !unknown.includes(key)) unknown.push(key);
  }
  return unknown;
}

/** Unknown tokens stay in the text. ${name + note} is not a token and is not evaluated. */
export function applyTemplate(template, values = {}) {
  const source =
    typeof template === "string" && template.trim() ? template : DEFAULT_TEMPLATE;
  const bag = values && typeof values === "object" ? values : {};
  return source.replace(TOKEN_PATTERN, (match, key) => {
    if (!Object.prototype.hasOwnProperty.call(bag, key)) return match;
    const value = bag[key];
    return value == null ? "" : String(value);
  });
}
