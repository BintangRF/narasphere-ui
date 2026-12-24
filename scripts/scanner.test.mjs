import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_FORMATS,
  createKeyReader,
  isNewRead,
  pickFormats,
  toRead,
} from "../src/components/Scanner/reader.js";

// Types a text into the reader, `gap` ms between keys; returns what it gave.
function type(reader, text, { gap = 10, start = 1000, enter = true } = {}) {
  let t = start;
  const out = [];
  for (const key of text) {
    out.push(reader.feed({ key, time: t }));
    t += gap;
  }
  if (enter) out.push(reader.feed({ key: "Enter", time: t }));
  return out.filter(Boolean);
}

test("a fast burst ended by Enter is a code", () => {
  const r = createKeyReader();
  assert.deepEqual(type(r, "ORDER-1042"), [
    { value: "ORDER-1042", consumed: true },
  ]);
});

test("a person typing is not a scanner", () => {
  const r = createKeyReader();
  assert.deepEqual(type(r, "ORDER-1042", { gap: 200 }), []);
});

test("a short code is not reported, and Enter alone does nothing", () => {
  const r = createKeyReader({ minLength: 4 });
  assert.deepEqual(type(r, "ab"), []);
  assert.deepEqual(type(r, ""), []);
});

test("a slow start is dropped and the fast end is kept", () => {
  const r = createKeyReader({ minLength: 4 });
  r.feed({ key: "x", time: 0 });
  r.feed({ key: "y", time: 500 });
  const out = type(r, "ABCDE", { start: 1000 });
  assert.deepEqual(out, [{ value: "ABCDE", consumed: true }]);
});

test("Shift is ignored (capitals), other keys start again", () => {
  const r = createKeyReader({ minLength: 3 });
  r.feed({ key: "Shift", time: 1 });
  r.feed({ key: "A", time: 2 });
  r.feed({ key: "Shift", time: 3 });
  r.feed({ key: "B", time: 4 });
  r.feed({ key: "C", time: 5 });
  assert.deepEqual(r.feed({ key: "Enter", time: 6 }), {
    value: "ABC",
    consumed: true,
  });
  r.feed({ key: "A", time: 10 });
  r.feed({ key: "Tab", time: 11 });
  r.feed({ key: "B", time: 12 });
  assert.equal(r.feed({ key: "Enter", time: 13 }), null);
});

test("another terminator, and two codes one after the other", () => {
  const r = createKeyReader({ terminator: "Tab", minLength: 2 });
  r.feed({ key: "A", time: 1 });
  r.feed({ key: "B", time: 2 });
  assert.deepEqual(r.feed({ key: "Tab", time: 3 }), {
    value: "AB",
    consumed: true,
  });
  r.feed({ key: "C", time: 100 });
  r.feed({ key: "D", time: 101 });
  assert.deepEqual(r.feed({ key: "Tab", time: 102 }), {
    value: "CD",
    consumed: true,
  });
});

test("isNewRead holds back the same code for a while", () => {
  assert.equal(isNewRead(null, "A", 0), true);
  assert.equal(isNewRead({ value: "A", time: 0 }, "A", 1000), false);
  assert.equal(isNewRead({ value: "A", time: 0 }, "A", 1500), true);
  assert.equal(isNewRead({ value: "A", time: 0 }, "B", 10), true);
});

test("pickFormats keeps what is supported, in the order asked", () => {
  assert.deepEqual(
    pickFormats(["ean_13", "qr_code"], ["qr_code", "ean_13", "aztec"]),
    ["ean_13", "qr_code"],
  );
  assert.deepEqual(pickFormats(["aztec"], ["qr_code"]), []);
  assert.deepEqual(pickFormats(undefined, undefined), DEFAULT_FORMATS);
  assert.deepEqual(pickFormats([], ["qr_code", "code_128"]), [
    "qr_code",
    "code_128",
  ]);
});

test("toRead takes a BarcodeDetector result or your own", () => {
  assert.deepEqual(toRead({ rawValue: "A1", format: "qr_code" }), {
    value: "A1",
    format: "qr_code",
  });
  assert.deepEqual(toRead({ value: "B2" }), { value: "B2", format: "unknown" });
  assert.equal(toRead({ rawValue: "" }), null);
  assert.equal(toRead(null), null);
  assert.equal(toRead({ rawValue: 5 }), null);
});
