// Unit tests for Input's `mask`. No React or DOM.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyMask,
  caretPosition,
  isNumericMask,
  isSlot,
  unmask,
} from "../src/components/Input/mask.js";

const NPWP = "99.999.999.9-999.999";

test("digits pour into the separators as they are typed", () => {
  assert.equal(applyMask("", NPWP), "");
  assert.equal(applyMask("1", NPWP), "1");
  assert.equal(applyMask("12", NPWP), "12");
  assert.equal(applyMask("123", NPWP), "12.3");
  assert.equal(applyMask("123456789", NPWP), "12.345.678.9");
  assert.equal(applyMask("1234567890", NPWP), "12.345.678.9-0");
  assert.equal(applyMask("123456789012345", NPWP), "12.345.678.9-012.345");
});

test("a trailing separator never shows, so deleting back is not stuck on it", () => {
  assert.equal(applyMask("12.", NPWP), "12");
  assert.equal(applyMask("12.345.678.9-", NPWP), "12.345.678.9");
});

test("extra characters are cut off, wrong ones are skipped", () => {
  assert.equal(applyMask("1234567890123456789", NPWP), "12.345.678.9-012.345");
  assert.equal(applyMask("ab12cd3", NPWP), "12.3");
  assert.equal(applyMask("12.345", NPWP), "12.345");
  assert.equal(applyMask("..12..", NPWP), "12");
  assert.equal(applyMask("  1 2 3 ", NPWP), "12.3");
});

test("a masked value goes through again unchanged", () => {
  for (const v of ["", "1", "12.3", "12.345.678.9-012.345"]) {
    assert.equal(applyMask(v, NPWP), v);
  }
});

test("letters and mixed places", () => {
  assert.equal(applyMask("ab1234", "aa-9999"), "ab-1234");
  assert.equal(applyMask("1b2c", "aa-9999"), "bc");
  assert.equal(applyMask("a1b2", "*-*-*-*"), "a-1-b-2");
  assert.equal(applyMask("12345", "(999) 99"), "(123) 45");
});

test("no mask leaves the text alone, and bad input does not throw", () => {
  assert.equal(applyMask("hello", ""), "hello");
  assert.equal(applyMask("hello", undefined), "hello");
  assert.equal(applyMask(undefined, NPWP), "");
  assert.equal(applyMask(null, NPWP), "");
  assert.equal(applyMask(12345, "99-99-9"), "12-34-5");
  assert.equal(
    applyMask("12", "---"),
    "",
    "a mask with no places takes nothing",
  );
});

test("emoji and other wide characters are skipped, not split", () => {
  assert.equal(applyMask("1😀2", "99-99"), "12");
  assert.equal(applyMask("😀", "99"), "");
});

test("unmask returns what the user typed", () => {
  assert.equal(unmask("12.345.678.9-012.345", NPWP), "123456789012345");
  assert.equal(unmask("12.3", NPWP), "123");
  assert.equal(unmask("", NPWP), "");
  assert.equal(unmask("(123) 45", "(999) 99"), "12345");
});

test("isSlot and isNumericMask", () => {
  assert.equal(isSlot("9"), true);
  assert.equal(isSlot("a"), true);
  assert.equal(isSlot("*"), true);
  assert.equal(isSlot("-"), false);
  assert.equal(isSlot("toString"), false, "no inherited properties");
  assert.equal(isNumericMask(NPWP), true);
  assert.equal(isNumericMask("aa-99"), false);
  assert.equal(isNumericMask("---"), false);
  assert.equal(isNumericMask(undefined), false);
});

test("caretPosition: the caret stays after the characters it was after", () => {
  assert.equal(
    caretPosition("123", 3, NPWP),
    4,
    "typing at the end passes the dot",
  );
  assert.equal(caretPosition("1234", 2, NPWP), 2, "in the middle");
  assert.equal(caretPosition("12.34", 5, NPWP), 5);
  assert.equal(caretPosition("12345", 0, NPWP), 0);
  assert.equal(caretPosition("123", -3, NPWP), 0);
  assert.equal(caretPosition("123", 99, NPWP), 4);
});
