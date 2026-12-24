// Code 128. The symbol table was also checked once by decoding drawn bars with
// an independent reader (ZXing); these tests keep the table and the algorithm
// from changing by accident.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PATTERN_TABLE,
  STOP,
  encode128,
  layout,
  toWidths,
} from "../src/components/Barcode/code128.js";

test("the table: 106 unique symbols of 11 modules, with an even bar width", () => {
  assert.equal(PATTERN_TABLE.length, 106);
  assert.equal(new Set(PATTERN_TABLE).size, 106);
  for (const [i, p] of PATTERN_TABLE.entries()) {
    const widths = [...p].map(Number);
    assert.equal(widths.length, 6, `symbol ${i}`);
    assert.equal(
      widths.reduce((a, b) => a + b),
      11,
      `symbol ${i} has 11 modules`,
    );
    assert.equal((widths[0] + widths[2] + widths[4]) % 2, 0, `symbol ${i}`);
  }
});

test("set B text: start, data, check, stop", () => {
  // 104 + 40*1 + 69*2 + 76*3 + 76*4 + 79*5 = 1209, and 1209 % 103 = 76
  assert.deepEqual(encode128("Hello"), [104, 40, 69, 76, 76, 79, 76, STOP]);
  assert.deepEqual(encode128("A"), [104, 33, 34, STOP]);
});

test("digits go two to a symbol in set C", () => {
  assert.deepEqual(encode128("1234"), [105, 12, 34, 82, STOP]);
  assert.equal(encode128("12345678").length, 7);
  // Two digits alone are C too; three are not worth the switch.
  assert.deepEqual(encode128("12"), [105, 12, (105 + 12) % 103, STOP]);
  assert.equal(encode128("123")[0], 104);
});

test("sets are switched inside a text, and an odd run is handled", () => {
  const v = encode128("ABC123456789"); // 9 digits: one in B, then C
  assert.equal(v[0], 104);
  assert.ok(v.includes(99), "goes to C");
  assert.equal(v.at(-1), STOP);
  // Control characters use A.
  assert.equal(encode128("\u0001x")[0], 103);
});

test("it refuses what Code 128 cannot hold", () => {
  assert.equal(encode128(""), null);
  assert.equal(encode128(null), null);
  assert.equal(encode128(undefined), null);
  assert.equal(encode128("café"), null);
});

test("widths and layout: the bars add up, with a quiet margin", () => {
  const v = encode128("Hello");
  const widths = toWidths(v);
  // 7 symbols of 11 modules and the stop of 13.
  assert.equal(
    widths.reduce((a, b) => a + b),
    7 * 11 + 13,
  );
  const l = layout("Hello", 10);
  assert.equal(l.modules, 7 * 11 + 13 + 20);
  assert.equal(l.bars[0][0], 10, "the first bar starts after the margin");
  const [lastX, lastW] = l.bars.at(-1);
  assert.equal(lastX + lastW + 10, l.modules);
  assert.equal(layout(""), null);
});
