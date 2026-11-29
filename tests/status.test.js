import test from "node:test";
import assert from "node:assert/strict";
import { STATUS_MS, createStatus } from "../js/status.js";

function mount() {
  const text = { textContent: "" };
  const el = { hidden: true, querySelector: () => text };
  return { el, text, status: createStatus(el) };
}

test("the toast auto-dismisses after 10 seconds", (t) => {
  assert.equal(STATUS_MS, 10000);
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { el, text, status } = mount();
  status.show("Added Lens.", { restart: true });
  assert.equal(el.hidden, false);
  assert.equal(text.textContent, "Added Lens.");
  t.mock.timers.tick(STATUS_MS - 1);
  assert.equal(el.hidden, false);
  t.mock.timers.tick(1);
  assert.equal(el.hidden, true);
  assert.equal(text.textContent, "");
});

test("a repeat of the same message does not extend the timer unless asked", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { el, status } = mount();
  status.show("Saved.", { restart: true });
  t.mock.timers.tick(9000);
  status.show("Saved.");
  t.mock.timers.tick(1000);
  assert.equal(el.hidden, true);

  status.show("Saved.", { restart: true });
  t.mock.timers.tick(9000);
  status.show("Saved.", { restart: true });
  t.mock.timers.tick(9000);
  assert.equal(el.hidden, false);
  t.mock.timers.tick(1000);
  assert.equal(el.hidden, true);
});

test("dismiss hides the toast immediately", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { el, status } = mount();
  status.show("Saved.", { restart: true });
  status.dismiss();
  assert.equal(el.hidden, true);
  t.mock.timers.tick(STATUS_MS);
  assert.equal(el.hidden, true);
});
