import { uid } from "./id.js";
import { DEFAULT_TEMPLATE } from "./template.js";

/** Stable key. The schema version lives inside the JSON, not in the key. */
export const STORAGE_KEY = "pages-template:v1";

/** Data-file schema. Not the git commit shown under the title. */
export const SCHEMA_VERSION = 2;

export function emptyState() {
  return {
    version: SCHEMA_VERSION,
    labelTemplate: DEFAULT_TEMPLATE,
    items: [],
    tags: [],
  };
}

export function sampleState() {
  return normalizeState({
    labelTemplate: "Pack: ${name}",
    items: [
      { id: "item-notebook", name: "Notebook", note: "Grid" },
      { id: "item-pencil", name: "Pencil", note: "" },
    ],
    tags: [
      { id: "tag-home", name: "Home" },
      { id: "tag-travel", name: "Travel" },
    ],
  });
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

export function todayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function byName(a, b) {
  return String(a?.name || "").localeCompare(String(b?.name || ""), undefined, {
    sensitivity: "base",
    numeric: true,
  });
}

function coerceItem(item) {
  if (typeof item === "string") {
    const name = item.trim();
    if (!name) return null;
    return { id: uid("item"), name, note: "" };
  }
  if (!item || typeof item !== "object") return null;
  const name = typeof item.name === "string" ? item.name : typeof item.title === "string" ? item.title : "";
  if (!name.trim()) return null;
  return {
    id: item.id ? String(item.id) : uid("item"),
    name: name.trim(),
    note: item.note ? String(item.note) : "",
  };
}

function coerceTag(tag) {
  if (typeof tag === "string") {
    const name = tag.trim();
    if (!name) return null;
    return { id: uid("tag"), name };
  }
  if (!tag || typeof tag !== "object") return null;
  const name = typeof tag.name === "string" ? tag.name : typeof tag.title === "string" ? tag.title : "";
  if (!name.trim()) return null;
  return { id: tag.id ? String(tag.id) : uid("tag"), name: name.trim() };
}

function uniqueById(records) {
  const byId = new Map();
  for (const record of records) byId.set(record.id, record);
  return [...byId.values()];
}

/**
 * Accept the current schema and older shapes:
 * - { entries: [{ title }] } migrated to items
 * - { labels: [...] } migrated to tags
 * - string records and missing ids filled in
 * Invalid records are dropped. The returned version is always SCHEMA_VERSION.
 */
export function normalizeState(input) {
  const base = emptyState();
  if (!input || typeof input !== "object") return base;

  const rawItems = Array.isArray(input.items)
    ? input.items
    : Array.isArray(input.entries)
      ? input.entries
      : [];
  const rawTags = Array.isArray(input.tags)
    ? input.tags
    : Array.isArray(input.labels)
      ? input.labels
      : [];

  const template =
    typeof input.labelTemplate === "string" && input.labelTemplate.trim()
      ? input.labelTemplate
      : DEFAULT_TEMPLATE;

  return {
    version: SCHEMA_VERSION,
    labelTemplate: template,
    items: uniqueById(rawItems.map(coerceItem).filter(Boolean)).sort(byName),
    tags: uniqueById(rawTags.map(coerceTag).filter(Boolean)).sort(byName),
  };
}

export function mergeStates(current, incoming, mode = "replace") {
  if (mode !== "merge") return normalizeState(incoming);
  const base = normalizeState(current);
  const next = normalizeState(incoming);
  const items = new Map(base.items.map((item) => [item.id, item]));
  for (const item of next.items) items.set(item.id, item);
  const tags = new Map(base.tags.map((tag) => [tag.id, tag]));
  for (const tag of next.tags) tags.set(tag.id, tag);
  const labelTemplate =
    incoming && typeof incoming.labelTemplate === "string"
      ? incoming.labelTemplate
      : base.labelTemplate;
  return normalizeState({
    version: SCHEMA_VERSION,
    labelTemplate,
    items: [...items.values()],
    tags: [...tags.values()],
  });
}

export function makeAutosave(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
