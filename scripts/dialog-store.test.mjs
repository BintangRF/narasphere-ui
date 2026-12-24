// Unit tests for the dialog store (src/components/Dialog/dialogStore.js).
// Run with `npm test`. The store has no React or DOM, so it runs in plain Node.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  closeDialog,
  dialog,
  getDialog,
  getServerDialog,
  subscribe,
} from "../src/components/Dialog/dialogStore.js";
import { createOpenStore } from "../src/lib/openStore.js";

// The store ignores calls on the server (no `window`), so pretend to be a browser.
globalThis.window = {};

beforeEach(() => closeDialog());

test("a dialog nobody opened is closed, with no data", () => {
  assert.deepEqual(getDialog("nope"), { open: false, data: undefined });
  assert.equal(dialog.isOpen("nope"), false);
});

test("open and close", () => {
  dialog.open("invite");
  assert.equal(dialog.isOpen("invite"), true);
  dialog.close("invite");
  assert.equal(dialog.isOpen("invite"), false);
});

test("each id has its own state", () => {
  dialog.open("a");
  assert.equal(dialog.isOpen("a"), true);
  assert.equal(dialog.isOpen("b"), false);
});

test("open carries data, and the data stays while the dialog closes", () => {
  dialog.open("delete", { name: "Report" });
  assert.deepEqual(getDialog("delete").data, { name: "Report" });
  dialog.close("delete");
  assert.equal(getDialog("delete").open, false);
  assert.deepEqual(
    getDialog("delete").data,
    { name: "Report" },
    "the content must not change under the exit animation",
  );
});

test("opening again replaces the data, and opening without data clears it", () => {
  dialog.open("d", 1);
  dialog.open("d", 2);
  assert.equal(getDialog("d").data, 2);
  dialog.close("d");
  dialog.open("d");
  assert.equal(getDialog("d").data, undefined);
});

test("toggle", () => {
  dialog.toggle("t");
  assert.equal(dialog.isOpen("t"), true);
  dialog.toggle("t");
  assert.equal(dialog.isOpen("t"), false);
});

test("close() without an id closes every open dialog", () => {
  dialog.open("a");
  dialog.open("b");
  dialog.close();
  assert.equal(dialog.isOpen("a"), false);
  assert.equal(dialog.isOpen("b"), false);
});

test("listeners hear real changes only, and each dialog keeps its object until it changes", () => {
  let calls = 0;
  const off = subscribe(() => calls++);
  dialog.open("a");
  assert.equal(calls, 1);
  const a = getDialog("a");
  dialog.open("a"); // already open with the same data
  dialog.close("never-opened");
  dialog.open("b");
  assert.equal(calls, 2);
  assert.equal(getDialog("a"), a, "opening b does not give a a new object");
  dialog.close("a");
  assert.equal(calls, 3);
  assert.notEqual(getDialog("a"), a);
  off();
  dialog.open("c");
  assert.equal(calls, 3);
});

test("on the server nothing opens and the server snapshot is closed", () => {
  const saved = globalThis.window;
  delete globalThis.window;
  try {
    dialog.open("ssr");
    assert.equal(dialog.isOpen("ssr"), false);
    assert.equal(getServerDialog().open, false);
  } finally {
    globalThis.window = saved;
  }
});

test("two stores made by the factory are independent", () => {
  const one = createOpenStore();
  const two = createOpenStore();
  one.open("a");
  assert.equal(one.isOpen("a"), true);
  assert.equal(two.isOpen("a"), false);
});
