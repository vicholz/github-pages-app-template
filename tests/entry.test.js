import test from "node:test";
import assert from "node:assert/strict";
import { readEntry } from "../js/entry.js";

test("readEntry trims and treats blanks as nothing to add", () => {
  assert.equal(readEntry("  Lens  "), "Lens");
  assert.equal(readEntry("   "), "");
  assert.equal(readEntry(null), "");
});
