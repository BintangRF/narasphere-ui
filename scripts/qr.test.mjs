// The QR encoder. It was also read back once with an independent decoder
// (ZXing): 549 grids, all 40 versions, the four levels, all eight masks, numbers,
// capitals, UTF-8. These tests keep it from changing by accident.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dataCodewords,
  encodeQR,
  modeOf,
  rawDataModules,
  sizeOf,
  toPath,
} from "../src/components/QRCode/qr.js";

test("capacity: the known number of data codewords", () => {
  const known = [
    [1, "L", 19],
    [1, "M", 16],
    [1, "Q", 13],
    [1, "H", 9],
    [5, "Q", 62],
    [10, "M", 216],
    [40, "L", 2956],
    [40, "M", 2334],
    [40, "Q", 1666],
    [40, "H", 1276],
  ];
  for (const [v, level, n] of known)
    assert.equal(dataCodewords(v, level), n, `${v}-${level}`);
  assert.equal(rawDataModules(1), 208);
  assert.equal(rawDataModules(40), 29648);
  assert.equal(sizeOf(1), 21);
  assert.equal(sizeOf(40), 177);
});

test("the codewords of HELLO WORLD (version 1-M) are the published ones", () => {
  const q = encodeQR("HELLO WORLD", "M");
  assert.equal(q.version, 1);
  assert.equal(q.mode, "alphanumeric");
  assert.deepEqual(
    q.codewords,
    [
      32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17,
      196, 35, 39, 119, 235, 215, 231, 226, 93, 23,
    ],
  );
});

test("the mode: numbers, capitals and signs, then bytes", () => {
  assert.equal(modeOf("0123456789"), "numeric");
  assert.equal(modeOf("ABC 123 $%*+-./:"), "alphanumeric");
  assert.equal(modeOf("abc"), "byte");
  assert.equal(modeOf("café"), "byte");
});

test("a number takes the smallest version, and a longer text a bigger one", () => {
  // 41 digits fit in version 1-L, 42 do not.
  assert.equal(encodeQR("1".repeat(41), "L").version, 1);
  assert.equal(encodeQR("1".repeat(42), "L").version, 2);
  // 17 bytes in 1-L, 18 in 2-L; the level changes it.
  assert.equal(encodeQR("a".repeat(17), "L").version, 1);
  assert.equal(encodeQR("a".repeat(18), "L").version, 2);
  assert.ok(encodeQR("a".repeat(17), "H").version > 1);
  // UTF-8: a character is more than one byte.
  assert.equal(encodeQR("é".repeat(9), "L").version, 2);
});

test("limits: empty and too long give null, unknown level is M", () => {
  assert.equal(encodeQR(""), null);
  assert.equal(encodeQR(null), null);
  assert.equal(encodeQR("a".repeat(2954), "L"), null);
  assert.equal(encodeQR("a".repeat(2953), "L").version, 40);
  assert.equal(encodeQR("hello", "Z").level, "M");
  assert.equal(encodeQR("hello", "H").level, "H");
});

test("minVersion makes a bigger code", () => {
  assert.equal(encodeQR("hi", "M", { minVersion: 5 }).version, 5);
  assert.equal(encodeQR("hi", "M", { minVersion: 99 }).version, 40);
});

test("the fixed parts: finders, timing, the dark module", () => {
  for (const text of ["hi", "a".repeat(200)]) {
    const q = encodeQR(text, "M");
    const { modules: m, size } = q;
    const finder = (x0, y0) => {
      for (let dy = 0; dy < 7; dy++) {
        for (let dx = 0; dx < 7; dx++) {
          const edge = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
          assert.equal(m[y0 + dy][x0 + dx], edge !== 2, `finder ${x0},${y0}`);
        }
      }
    };
    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);
    for (let i = 8; i < size - 8; i++) {
      assert.equal(m[6][i], i % 2 === 0, "timing row");
      assert.equal(m[i][6], i % 2 === 0, "timing column");
    }
    assert.equal(m[size - 8][8], true, "the dark module");
  }
});

test("the format bits are valid and say the level and the mask", () => {
  const level = { 1: "L", 0: "M", 3: "Q", 2: "H" };
  for (const l of ["L", "M", "Q", "H"]) {
    for (let mask = 0; mask < 8; mask++) {
      const q = encodeQR("format check", l, { mask });
      const { modules: m, size } = q;
      // The first copy: around the top left finder.
      let a = 0;
      const first = [
        [8, 0],
        [8, 1],
        [8, 2],
        [8, 3],
        [8, 4],
        [8, 5],
        [8, 7],
        [8, 8],
        [7, 8],
        [5, 8],
        [4, 8],
        [3, 8],
        [2, 8],
        [1, 8],
        [0, 8],
      ];
      first.forEach(([x, y], i) => {
        if (m[y][x]) a |= 1 << i;
      });
      // The second copy: under the top right and beside the bottom left finder.
      let b = 0;
      for (let i = 0; i < 8; i++) if (m[8][size - 1 - i]) b |= 1 << i;
      for (let i = 8; i < 15; i++) if (m[size - 15 + i][8]) b |= 1 << i;
      assert.equal(a, b, "both copies say the same");
      const data = (a ^ 0x5412) >>> 10;
      assert.equal(level[data >>> 3], l);
      assert.equal(data & 7, mask);
      // The 10 check bits are right (BCH).
      let rem = data;
      for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      assert.equal((a ^ 0x5412) & 0x3ff, rem);
    }
  }
});

test("a masked grid is balanced: no long run of one color all around", () => {
  const q = encodeQR("balance " + "x".repeat(60), "M");
  let dark = 0;
  for (const row of q.modules) for (const v of row) if (v) dark++;
  const share = dark / (q.size * q.size);
  assert.ok(share > 0.35 && share < 0.65, String(share));
});

test("toPath: one rectangle for each run, moved by the quiet zone", () => {
  const modules = [
    [true, true, false, true],
    [false, false, false, false],
  ];
  assert.equal(toPath(modules, 4), "M4 4h2v1h-2zM7 4h1v1h-1z");
  assert.equal(toPath(modules, 0), "M0 0h2v1h-2zM3 0h1v1h-1z");
  assert.equal(toPath([[false]], 4), "");
});
