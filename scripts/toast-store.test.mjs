// Unit tests for the toast store (src/components/Toast/toastStore.js).
// Run with `npm test`. The store has no React or DOM, so it runs in plain Node.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  dismissToast,
  getServerToasts,
  getToasts,
  removeToast,
  subscribe,
  toast,
} from "../src/components/Toast/toastStore.js";

// The store ignores calls on the server (no `window`), so pretend to be a browser.
globalThis.window = {};

beforeEach(() => {
  for (const t of getToasts()) removeToast(t.id);
});

const tick = () => new Promise((resolve) => setTimeout(resolve));

test("toast() adds a toast and returns its id", () => {
  const id = toast("Saved");
  const [t] = getToasts();
  assert.equal(t.id, id);
  assert.equal(t.message, "Saved");
  assert.equal(t.variant, "default");
  assert.equal(t.dismissed, false);
});

test("every toast gets its own id, oldest first", () => {
  const a = toast("A");
  const b = toast("B");
  assert.notEqual(a, b);
  assert.deepEqual(
    getToasts().map((t) => t.message),
    ["A", "B"],
  );
});

test("helpers set the variant, and error is an alias of danger", () => {
  toast.info("i");
  toast.success("s");
  toast.warning("w");
  toast.danger("d");
  toast.error("e");
  assert.deepEqual(
    getToasts().map((t) => t.variant),
    ["info", "success", "warning", "danger", "danger"],
  );
});

test("an unknown variant falls back to default", () => {
  toast("x", { variant: "purple" });
  assert.equal(getToasts()[0].variant, "default");
});

test("loading stays until dismissed, unless a duration is given", () => {
  toast.loading("a");
  toast.loading("b", { duration: 1000 });
  const [a, b] = getToasts();
  assert.equal(a.variant, "loading");
  assert.equal(a.duration, Infinity);
  assert.equal(b.duration, 1000);
});

test("the same id replaces the toast in place and restarts it", () => {
  const first = toast("A");
  toast("B");
  dismissToast(first);
  toast.success("A2", { id: first });
  const list = getToasts();
  assert.equal(list.length, 2);
  assert.equal(list[0].id, first);
  assert.equal(list[0].message, "A2");
  assert.equal(list[0].variant, "success");
  assert.equal(list[0].dismissed, false);
  assert.equal(list[0].version, 2, "dismissing does not count, replacing does");
});

test("position and timer are kept on the toast for the Toaster to read", () => {
  toast("A", { position: "top-center", timer: true });
  toast.success("B");
  const [a, b] = getToasts();
  assert.equal(a.position, "top-center");
  assert.equal(a.timer, true);
  assert.equal(b.position, undefined, "no position: the Toaster default");
  assert.equal(b.timer, undefined, "no timer: the Toaster default");
});

test("replacing drops the options of the old toast", () => {
  const id = toast.loading("Saving");
  toast.success("Saved", { id });
  assert.equal(getToasts()[0].duration, undefined);
});

test("dismiss marks the toast, calls onDismiss once, and removeToast deletes it", () => {
  const seen = [];
  const id = toast("A", { onDismiss: (value) => seen.push(value) });
  toast.dismiss(id);
  toast.dismiss(id);
  assert.equal(getToasts()[0].dismissed, true);
  assert.deepEqual(seen, [id]);
  removeToast(id);
  assert.equal(getToasts().length, 0);
});

test("dismiss() without an id dismisses every toast", () => {
  toast("A");
  toast("B");
  toast.dismiss();
  assert.ok(getToasts().every((t) => t.dismissed));
});

test("listeners are told about changes, not about no-ops", () => {
  let calls = 0;
  const off = subscribe(() => calls++);
  const id = toast("A");
  assert.equal(calls, 1);
  const snapshot = getToasts();
  toast.dismiss("missing");
  removeToast("missing");
  assert.equal(calls, 1);
  assert.equal(getToasts(), snapshot, "the list is the same array");
  toast.dismiss(id);
  assert.equal(calls, 2);
  assert.notEqual(getToasts(), snapshot, "a change gives a new array");
  off();
  toast("B");
  assert.equal(calls, 2);
});

test("promise: loading, then success", async () => {
  const result = toast.promise(Promise.resolve({ name: "Ann" }), {
    loading: "Saving",
    success: (data) => `Saved ${data.name}`,
    error: "Failed",
  });
  assert.equal(getToasts().length, 1);
  assert.equal(getToasts()[0].variant, "loading");
  assert.deepEqual(await result, { name: "Ann" });
  await tick();
  assert.equal(getToasts().length, 1, "same toast, replaced");
  assert.equal(getToasts()[0].variant, "success");
  assert.equal(getToasts()[0].message, "Saved Ann");
  assert.equal(getToasts()[0].duration, undefined);
});

test("promise: error", async () => {
  const failing = Promise.reject(new Error("nope"));
  toast.promise(failing, {
    loading: "Saving",
    success: "Saved",
    error: (error) => `Failed: ${error.message}`,
  });
  await failing.catch(() => {});
  await tick();
  assert.equal(getToasts()[0].variant, "danger");
  assert.equal(getToasts()[0].message, "Failed: nope");
});

test("promise: a missing success message just closes the loading toast", async () => {
  toast.promise(Promise.resolve(1), { loading: "Working" });
  await tick();
  assert.equal(getToasts()[0].dismissed, true);
});

test("promise: without a loading message the result still shows", async () => {
  toast.promise(Promise.resolve(1), { success: "Done" });
  assert.equal(getToasts().length, 0);
  await tick();
  assert.equal(getToasts()[0].message, "Done");
});

test("on the server toast() does nothing and getServerToasts is empty", () => {
  const saved = globalThis.window;
  delete globalThis.window;
  try {
    assert.equal(typeof toast("x"), "string");
    assert.equal(getToasts().length, 0);
    assert.deepEqual(getServerToasts(), []);
  } finally {
    globalThis.window = saved;
  }
});
