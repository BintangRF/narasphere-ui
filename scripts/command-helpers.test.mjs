// Unit tests for the pure helpers behind CommandPalette, Progress thresholds.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  filterCommands,
  matchShortcut,
  scoreCommand,
  stepIndex,
} from "../src/components/CommandPalette/commands.js";
import { thresholdVariant } from "../src/components/Progress/threshold.js";

const items = [
  { label: "New invoice", group: "Sales", keywords: ["billing"] },
  { label: "Invoices", group: "Sales" },
  { label: "Customers", group: "Sales", disabled: true },
  { label: "Stock count", group: "Stock" },
  { label: "Settings" },
];

test("scoreCommand: every word must match, prefix beats word start beats inside", () => {
  assert.equal(scoreCommand(items[0], ""), 0);
  assert.equal(scoreCommand(items[0], undefined), 0);
  assert.equal(scoreCommand(items[0], "zzz"), -1);
  const prefix = scoreCommand({ label: "Invoices" }, "inv");
  const word = scoreCommand({ label: "New invoice" }, "inv");
  const inside = scoreCommand({ label: "Reinvest" }, "inv");
  assert.ok(prefix > word && word > inside && inside > 0, [
    prefix,
    word,
    inside,
  ]);
  assert.ok(scoreCommand(items[0], "billing") > 0, "keywords count");
  assert.ok(scoreCommand(items[0], "sales") > 0, "group counts");
  assert.equal(scoreCommand(items[0], "new zzz"), -1, "all words needed");
  assert.ok(scoreCommand(items[0], "NEW  INV") > 0, "case and spaces");
  assert.equal(
    scoreCommand({ label: {} }, "x"),
    -1,
    "node label without textValue",
  );
  assert.ok(scoreCommand({ label: {}, textValue: "Export" }, "exp") > 0);
});

test("filterCommands: groups stay together, index skips disabled, odd entries dropped", () => {
  const rows = filterCommands([...items, null, "x", undefined, 3], "");
  assert.deepEqual(
    rows.map((r) => [r.item.label, r.group, r.index]),
    [
      ["New invoice", "Sales", 0],
      ["Invoices", "Sales", 1],
      ["Customers", "Sales", -1],
      ["Stock count", "Stock", 2],
      ["Settings", "", 3],
    ],
  );
  const q = filterCommands(items, "inv");
  assert.deepEqual(
    q.map((r) => r.item.label),
    ["Invoices", "New invoice"],
  );
  assert.deepEqual(filterCommands(items, "nothing"), []);
  assert.deepEqual(filterCommands(undefined, "x"), []);
  assert.deepEqual(filterCommands("no", ""), []);
});

test("matchShortcut", () => {
  const e = (o) => ({
    key: "k",
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...o,
  });
  assert.equal(matchShortcut(e({ ctrlKey: true }), "mod+k"), true);
  assert.equal(matchShortcut(e({ metaKey: true }), "mod+k"), true);
  assert.equal(matchShortcut(e({ key: "K", ctrlKey: true }), "mod+k"), true);
  assert.equal(matchShortcut(e({}), "mod+k"), false, "no modifier");
  assert.equal(
    matchShortcut(e({ ctrlKey: true, shiftKey: true }), "mod+k"),
    false,
    "extra shift",
  );
  assert.equal(
    matchShortcut(e({ ctrlKey: true, altKey: true }), "mod+k"),
    false,
    "extra alt",
  );
  assert.equal(
    matchShortcut(
      e({ ctrlKey: true, shiftKey: true, key: "p" }),
      "ctrl+shift+p",
    ),
    true,
  );
  assert.equal(
    matchShortcut(e({ metaKey: true, key: "p" }), "ctrl+p"),
    false,
    "ctrl is not meta",
  );
  assert.equal(matchShortcut(e({ key: "/" }), "/"), true);
  assert.equal(matchShortcut(e({ key: "/", ctrlKey: true }), "/"), false);
  for (const bad of [undefined, null, "", false, 3])
    assert.equal(matchShortcut(e({ ctrlKey: true }), bad), false);
  assert.equal(matchShortcut(null, "mod+k"), false);
});

test("stepIndex wraps and survives an empty list", () => {
  assert.equal(stepIndex(0, 3, 1), 1);
  assert.equal(stepIndex(2, 3, 1), 0);
  assert.equal(stepIndex(0, 3, -1), 2);
  assert.equal(stepIndex(-1, 3, 1), 0);
  assert.equal(stepIndex(-1, 3, -1), 2);
  assert.equal(stepIndex(5, 3, 1), 0);
  assert.equal(stepIndex(0, 0, 1), -1);
});

test("thresholdVariant: the highest step not above the value", () => {
  const steps = [
    { at: 80, variant: "success" },
    { at: 0, variant: "danger" },
    { at: 50, variant: "warning" },
  ];
  assert.equal(thresholdVariant(steps, 0, "primary"), "danger");
  assert.equal(thresholdVariant(steps, 49.9, "primary"), "danger");
  assert.equal(thresholdVariant(steps, 50, "primary"), "warning");
  assert.equal(thresholdVariant(steps, 100, "primary"), "success");
  assert.equal(
    thresholdVariant([{ at: 50, variant: "warning" }], 10, "primary"),
    "primary",
  );
  assert.equal(thresholdVariant(steps, null, "primary"), "primary", "no value");
  assert.equal(thresholdVariant(steps, NaN, "primary"), "primary");
  assert.equal(thresholdVariant(undefined, 10, "primary"), "primary");
  assert.equal(
    thresholdVariant([null, "x", { at: "5" }, { at: NaN }], 10, "primary"),
    "primary",
  );
});
