import test from "node:test";
import assert from "node:assert/strict";
import { buildSharePayload, compressToBase64, decompressFromBase64 } from "../js/share.js";

const sample = {
  version: 2,
  labelTemplate: "Pack: ${name}",
  items: [{ id: "item-1", name: "Café", note: "Grid" }],
  tags: [{ id: "tag-1", name: "Travel" }],
};

test("gzip base64url round-trips unicode state", async () => {
  const packed = await compressToBase64(sample);
  assert.match(packed, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(await decompressFromBase64(packed), sample);
});

test("a garbage payload is rejected", async () => {
  await assert.rejects(() => decompressFromBase64("!!!"));
});

test("share payload includes only the chosen parts", () => {
  assert.equal(buildSharePayload(sample, { data: false, config: false }), null);
  const dataOnly = buildSharePayload(sample, { data: true, config: false });
  assert.deepEqual(dataOnly.items, sample.items);
  assert.equal("labelTemplate" in dataOnly, false);
  const configOnly = buildSharePayload(sample, { data: false, config: true });
  assert.deepEqual(configOnly.items, []);
  assert.equal(configOnly.labelTemplate, sample.labelTemplate);
});
