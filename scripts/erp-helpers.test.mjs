// Unit tests for the pure helpers behind Pagination and DescriptionList.
// Run with `npm test`. No React or DOM.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clampPage,
  pageAfterResize,
  pageRange,
  pagesFor,
  rowRange,
  DOTS,
} from "../src/components/Pagination/range.js";
import { hasValue } from "../src/components/DescriptionList/value.js";

const D = DOTS;

// ---- Pagination: the numbers to show ----
test("pageRange: few pages are all shown", () => {
  assert.deepEqual(pageRange(1, 1), [1]);
  assert.deepEqual(pageRange(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageRange(4, 7), [1, 2, 3, 4, 5, 6, 7]);
});

test("pageRange: dots on the right near the start", () => {
  assert.deepEqual(pageRange(1, 20), [1, 2, 3, 4, 5, D, 20]);
  assert.deepEqual(pageRange(3, 20), [1, 2, 3, 4, 5, D, 20]);
});

test("pageRange: dots on both sides in the middle", () => {
  assert.deepEqual(pageRange(10, 20), [1, D, 9, 10, 11, D, 20]);
});

test("pageRange: dots on the left near the end", () => {
  assert.deepEqual(pageRange(20, 20), [1, D, 16, 17, 18, 19, 20]);
  assert.deepEqual(pageRange(18, 20), [1, D, 16, 17, 18, 19, 20]);
});

test("pageRange: siblings and boundaries change the width", () => {
  assert.deepEqual(pageRange(10, 30, 2, 1), [1, D, 8, 9, 10, 11, 12, D, 30]);
  assert.deepEqual(pageRange(10, 30, 1, 2), [1, 2, D, 9, 10, 11, D, 29, 30]);
  assert.deepEqual(pageRange(10, 30, 0, 1), [1, D, 10, D, 30]);
});

test("pageRange: bad input gives an empty list or a clamped page", () => {
  assert.deepEqual(pageRange(1, 0), []);
  assert.deepEqual(pageRange(1, -3), []);
  assert.deepEqual(pageRange(1, NaN), []);
  assert.deepEqual(pageRange(1, undefined), []);
  assert.deepEqual(pageRange(99, 3), [1, 2, 3]);
  assert.deepEqual(pageRange(-5, 3), [1, 2, 3]);
  assert.deepEqual(pageRange(2.7, 3), [1, 2, 3]);
  assert.deepEqual(pageRange(10, 20, -1, -1), pageRange(10, 20, 0, 0));
  assert.deepEqual(pageRange(10, 20, "x", "y"), pageRange(10, 20, 1, 1));
});

test("pageRange: every combination keeps the rules", () => {
  for (let total = 1; total <= 40; total++)
    for (let page = 1; page <= total; page++)
      for (let s = 0; s <= 3; s++)
        for (let b = 1; b <= 3; b++) {
          const r = pageRange(page, total, s, b);
          const where = JSON.stringify({ page, total, s, b, r });
          const numbers = r.filter((x) => x !== D);
          // ascending, no repeats, inside the range
          for (let i = 1; i < numbers.length; i++)
            assert.ok(numbers[i] > numbers[i - 1], "ascending " + where);
          assert.ok(
            numbers[0] >= 1 && numbers.at(-1) <= total,
            "range " + where,
          );
          // the current page and the edges are always there
          assert.ok(numbers.includes(page), "current " + where);
          for (let k = 1; k <= Math.min(b, total); k++) {
            assert.ok(numbers.includes(k), "first edge " + where);
            assert.ok(numbers.includes(total - k + 1), "last edge " + where);
          }
          // the neighbours of the current page are there
          for (let k = -s; k <= s; k++) {
            const n = page + k;
            if (n >= 1 && n <= total)
              assert.ok(numbers.includes(n), "sibling " + where);
          }
          // dots are never first, last or next to each other, and they stand
          // for at least two pages (one page is shown as itself)
          r.forEach((x, i) => {
            if (x !== D) return;
            assert.ok(i > 0 && i < r.length - 1, "dots inside " + where);
            assert.notEqual(r[i - 1], D, "no double dots " + where);
            assert.ok(r[i + 1] - r[i - 1] >= 3, "dots hide 2+ pages " + where);
          });
        }
});

test("pageRange: a long list has the same length wherever you are", () => {
  const lengths = new Set();
  for (let page = 1; page <= 50; page++)
    lengths.add(pageRange(page, 50, 1, 1).length);
  assert.deepEqual([...lengths], [7]);
});

test("clampPage: whole number between 1 and the last page", () => {
  assert.equal(clampPage(0, 5), 1);
  assert.equal(clampPage(9, 5), 5);
  assert.equal(clampPage(3.9, 5), 3);
  assert.equal(clampPage("2", 5), 2);
  assert.equal(clampPage(NaN, 5), 1);
  assert.equal(clampPage(undefined, 5), 1);
  assert.equal(clampPage(3, 0), 1);
});

// ---- DescriptionList: what counts as "no value" ----
test("hasValue: only nothing, empty text and false are empty", () => {
  assert.equal(hasValue(undefined), false);
  assert.equal(hasValue(null), false);
  assert.equal(hasValue(""), false);
  assert.equal(hasValue(false), false);
  assert.equal(hasValue(0), true);
  assert.equal(hasValue("0"), true);
  assert.equal(hasValue(NaN), true);
  assert.equal(hasValue(" "), true);
  assert.equal(hasValue(true), true);
  assert.equal(hasValue(["a"]), true);
  assert.equal(hasValue({}), true);
});

// ---- Pagination: rows and page size ----
test("pagesFor: rounds up, never below 0, survives bad input", () => {
  assert.equal(pagesFor(47, 10), 5);
  assert.equal(pagesFor(50, 10), 5);
  assert.equal(pagesFor(51, 10), 6);
  assert.equal(pagesFor(0, 10), 0);
  assert.equal(pagesFor(1, 10), 1);
  assert.equal(pagesFor(-5, 10), 0);
  assert.equal(pagesFor("abc", 10), 0);
  assert.equal(pagesFor(47, 0), 47, "a page size of 0 is read as 1");
  assert.equal(pagesFor(47, undefined), 47);
  assert.equal(pagesFor(47.9, 10), 5);
});

test("rowRange: first, middle and short last page", () => {
  assert.deepEqual(rowRange(1, 10, 47), { from: 1, to: 10, total: 47 });
  assert.deepEqual(rowRange(3, 10, 47), { from: 21, to: 30, total: 47 });
  assert.deepEqual(rowRange(5, 10, 47), { from: 41, to: 47, total: 47 });
  assert.deepEqual(rowRange(1, 10, 3), { from: 1, to: 3, total: 3 });
});

test("rowRange: no rows, a page out of range, bad input", () => {
  assert.deepEqual(rowRange(1, 10, 0), { from: 0, to: 0, total: 0 });
  assert.deepEqual(rowRange(99, 10, 47), { from: 41, to: 47, total: 47 });
  assert.deepEqual(rowRange(0, 10, 47), { from: 1, to: 10, total: 47 });
  assert.deepEqual(rowRange("x", 10, 47), { from: 1, to: 10, total: 47 });
  assert.deepEqual(rowRange(1, 0, 5), { from: 1, to: 1, total: 5 });
});

test("pageAfterResize: the first row on screen stays on screen", () => {
  assert.equal(
    pageAfterResize(3, 10, 25),
    1,
    "row 21 is on page 1 at 25 a page",
  );
  assert.equal(pageAfterResize(1, 10, 50), 1);
  assert.equal(pageAfterResize(5, 10, 10), 5);
  assert.equal(
    pageAfterResize(2, 25, 10),
    3,
    "row 26 is on page 3 at 10 a page",
  );
  assert.equal(pageAfterResize(4, 10, 5), 7, "row 31 is on page 7 at 5 a page");
  assert.equal(pageAfterResize(undefined, 10, 25), 1);
  assert.equal(pageAfterResize(3, 0, 0), 3);
});
