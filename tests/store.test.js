import test from "node:test";
import assert from "node:assert/strict";
import {
  SCHEMA_VERSION,
  emptyState,
  mergeStates,
  normalizeState,
  sampleState,
} from "../js/store.js";

test("null and empty input become the empty state", () => {
  assert.deepEqual(normalizeState(null), emptyState());
  assert.equal(normalizeState(null).items.length, 0);
  assert.equal(normalizeState("nope").tags.length, 0);
});

test("a valid item is kept and an invalid one is dropped", () => {
  const state = normalizeState({ items: [{ name: "a" }, { name: 1 }, { title: "  " }] });
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].name, "a");
  assert.equal(state.version, SCHEMA_VERSION);
  assert.ok(state.items[0].id);
});

test("older entries and titles migrate into items", () => {
  const state = normalizeState({
    version: 1,
    entries: [{ title: "From title" }, "Plain string", { name: "Named", id: "keep" }],
    labels: [{ title: "Old tag", id: "tag-1" }],
  });
  assert.deepEqual(
    state.items.map((item) => item.name).sort(),
    ["From title", "Named", "Plain string"]
  );
  assert.equal(state.items.find((item) => item.name === "Named").id, "keep");
  assert.equal(state.tags[0].id, "tag-1");
  assert.equal(state.tags[0].name, "Old tag");
  assert.equal(state.version, SCHEMA_VERSION);
  assert.equal(state.labelTemplate, "${name}");
});

test("duplicate ids collapse to the last record", () => {
  const state = normalizeState({
    items: [
      { id: "same", name: "First" },
      { id: "same", name: "Second" },
    ],
  });
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].name, "Second");
});

test("replace drops current data and merge keeps ids with incoming winning", () => {
  const current = normalizeState({
    labelTemplate: "Keep ${name}",
    items: [{ id: "a", name: "Alpha", note: "old" }],
    tags: [{ id: "t", name: "Home" }],
  });
  const replaced = mergeStates(current, { items: [{ id: "b", name: "Beta" }] }, "replace");
  assert.deepEqual(replaced.items.map((item) => item.id), ["b"]);
  assert.equal(replaced.labelTemplate, "${name}");

  const merged = mergeStates(
    current,
    { items: [{ id: "a", name: "Updated" }, { id: "c", name: "Gamma" }] },
    "merge"
  );
  assert.equal(merged.items.length, 2);
  assert.equal(merged.items.find((item) => item.id === "a").name, "Updated");
  assert.equal(merged.items.find((item) => item.id === "c").name, "Gamma");
  assert.equal(merged.tags[0].name, "Home");
  assert.equal(merged.labelTemplate, "Keep ${name}");
});

test("sample data normalizes to a stable snapshot", () => {
  const sample = sampleState();
  assert.equal(sample.version, SCHEMA_VERSION);
  assert.equal(sample.items.length, 2);
  assert.equal(sample.tags.length, 2);
  assert.match(sample.labelTemplate, /\$\{name\}/);
});
