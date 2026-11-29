// Versioned localStorage store. Reference copy: js/store.js (items, tags, and merge).
// Keep the storage key stable. Put the schema version inside the JSON.
// Normalize on load so older shapes keep working.

const STORAGE_KEY = "app:v1";
const SCHEMA_VERSION = 2;

function uid() {
  return `id_${Math.random().toString(36).slice(2, 10)}`;
}

export function emptyState() {
  return { version: SCHEMA_VERSION, items: [] };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function normalizeState(input) {
  const base = emptyState();
  if (!input || typeof input !== "object") return base;
  const raw = Array.isArray(input.items)
    ? input.items
    : Array.isArray(input.entries)
      ? input.entries
      : [];
  const items = new Map();
  for (const item of raw) {
    const name =
      typeof item === "string" ? item : item && (typeof item.name === "string" ? item.name : item.title);
    if (typeof name !== "string" || !name.trim()) continue;
    const id = item && typeof item === "object" && item.id ? String(item.id) : uid();
    items.set(id, { id, name: name.trim() });
  }
  return { version: SCHEMA_VERSION, items: [...items.values()] };
}

/** mode "replace" drops current data. mode "merge" upserts by id (incoming wins). */
export function mergeStates(current, incoming, mode = "replace") {
  if (mode !== "merge") return normalizeState(incoming);
  const base = normalizeState(current);
  const next = normalizeState(incoming);
  const items = new Map(base.items.map((item) => [item.id, item]));
  for (const item of next.items) items.set(item.id, item);
  return normalizeState({ items: [...items.values()] });
}

export function makeAutosave(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
