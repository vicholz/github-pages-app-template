/** ${token} substitution. Never eval, never new Function. */

export const DEFAULT_TEMPLATE = "${name}";

export const TEMPLATE_TOKENS = [
  { token: "name", label: "Item name" },
  { token: "note", label: "Item note" },
  { token: "index", label: "1-based position" },
  { token: "count", label: "How many items" },
];

const KNOWN_TOKENS = new Set(TEMPLATE_TOKENS.map((item) => item.token));
const TOKEN_PATTERN = /\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g;

export function unknownTokens(template, known = KNOWN_TOKENS) {
  const unknown = [];
  const source = String(template || "");
  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const key = match[1];
    if (!known.has(key) && !unknown.includes(key)) unknown.push(key);
  }
  return unknown;
}

/** Replace known ${token} placeholders. Unknown tokens stay in the text. */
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
