// Unit tests for the pure helpers behind DropdownMenu. Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isFocusable,
  isItem,
  typeaheadIndex,
} from "../src/components/DropdownMenu/menu.js";
import { edgeEnabled, nextEnabled } from "../src/components/Tabs/nav.js";

const entries = [
  { label: "Edit" },
  { label: "Duplicate" },
  { type: "separator" },
  { type: "label", label: "Danger zone" },
  { label: "Delete", disabled: true },
  { label: "Archive" },
  { label: { node: "Export" }, textValue: "Export data" },
  { label: { node: "Node only" } },
];
const flags = entries.map((e) => ({ disabled: !isFocusable(e) }));

test("isItem / isFocusable: separators, labels and disabled items are not for the keyboard", () => {
  assert.equal(isItem({ label: "x" }), true);
  assert.equal(isItem({ type: "item", label: "x" }), true);
  assert.equal(isItem({ type: "separator" }), false);
  assert.equal(isItem({ type: "label" }), false);
  assert.equal(isItem(null), false);
  assert.equal(isItem(undefined), false);
  assert.equal(isItem("text"), false);
  assert.equal(isFocusable({ label: "x", disabled: true }), false);
  assert.equal(isFocusable({ label: "x" }), true);
});

test("arrow keys skip what the keyboard cannot reach, and wrap", () => {
  // 0 Edit, 1 Duplicate, [2 sep, 3 label, 4 disabled], 5 Archive, 6 Export, 7 Node
  assert.equal(nextEnabled(flags, -1, 1), 0);
  assert.equal(nextEnabled(flags, 1, 1), 5);
  assert.equal(nextEnabled(flags, 7, 1), 0);
  assert.equal(nextEnabled(flags, 5, -1), 1);
  assert.equal(nextEnabled(flags, 0, -1), 7);
  assert.equal(edgeEnabled(flags, 1), 0);
  assert.equal(edgeEnabled(flags, -1), 7);
  assert.equal(nextEnabled([{ disabled: true }], -1, 1), -1);
});

test("typeaheadIndex: a letter jumps to the next item that starts with it", () => {
  assert.equal(typeaheadIndex(entries, "e", -1), 0); // Edit
  assert.equal(typeaheadIndex(entries, "e", 0), 6); // Export data (textValue), skips nothing else
  assert.equal(typeaheadIndex(entries, "e", 6), 0); // wraps
  assert.equal(typeaheadIndex(entries, "a", -1), 5);
  assert.equal(typeaheadIndex(entries, "A", 0), 5);
});

test("typeaheadIndex: skips disabled items, separators and labels", () => {
  assert.equal(typeaheadIndex(entries, "d", -1), 1); // Duplicate, not Delete
  assert.equal(typeaheadIndex(entries, "d", 1), 1); // only one left: stays
  assert.equal(typeaheadIndex(entries, "danger", -1), -1); // a group label
  assert.equal(typeaheadIndex(entries, "delete", -1), -1);
});

test("typeaheadIndex: a longer text stays while it matches, the same letter cycles", () => {
  assert.equal(typeaheadIndex(entries, "ex", 0), 6);
  assert.equal(typeaheadIndex(entries, "ed", 0), 0);
  assert.equal(typeaheadIndex(entries, "ed", 6), 0); // moves back to what matches
  assert.equal(typeaheadIndex(entries, "ee", 0), 6); // same letter twice: next E item
  assert.equal(typeaheadIndex(entries, "eee", 6), 0);
});

test("typeaheadIndex: bad input gives -1", () => {
  assert.equal(typeaheadIndex(entries, "", 0), -1);
  assert.equal(typeaheadIndex(entries, undefined, 0), -1);
  assert.equal(typeaheadIndex([], "a", -1), -1);
  assert.equal(typeaheadIndex(undefined, "a", -1), -1);
  assert.equal(typeaheadIndex(entries, "zzz", 0), -1);
  assert.equal(typeaheadIndex(entries, "n", -1), -1); // node label, no textValue
  assert.equal(typeaheadIndex([{ label: "Aa" }], "a", 99), 0);
  assert.equal(typeaheadIndex([{ label: "Aa" }], "a", -9), 0);
});

test("a checkbox item is a real item: the keyboard lands on it and typeahead finds it", () => {
  const entries = [
    { type: "label", label: "Columns" },
    { type: "checkbox", label: "Invoice", checked: true },
    { type: "checkbox", label: "Customer", checked: false, disabled: true },
  ];
  assert.equal(isItem(entries[1]), true);
  assert.equal(isFocusable(entries[1]), true);
  assert.equal(isFocusable(entries[2]), false);
  assert.equal(typeaheadIndex(entries, "i"), 1);
});
