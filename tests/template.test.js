import test from "node:test";
import assert from "node:assert/strict";
import { applyTemplate, unknownTokens } from "../js/template.js";

test("known tokens are replaced and unknown tokens stay", () => {
  assert.equal(applyTemplate("${name} — ${note}", { name: "Duty", note: "Alice" }), "Duty — Alice");
  assert.equal(applyTemplate("${name} ${nope}", { name: "Duty" }), "Duty ${nope}");
  assert.deepEqual(unknownTokens("${name} ${nope} ${name}"), ["nope"]);
});

test("expressions are not evaluated", () => {
  assert.equal(applyTemplate("${name + note}", { name: "Duty", note: "X" }), "${name + note}");
  assert.equal(applyTemplate("${note}", { note: null }), "");
  assert.equal(applyTemplate("${note}", {}), "${note}");
});

test("a blank template falls back to the item name", () => {
  assert.equal(applyTemplate("   ", { name: "Notebook" }), "Notebook");
});
