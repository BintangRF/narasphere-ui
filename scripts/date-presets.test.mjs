// Unit tests for the quick ranges of DateRangePicker. No React or DOM.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  dateRangePresets,
  fitsLimits,
  resolvePreset,
  sameRange,
} from "../src/lib/dateRangePresets.js";

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const show = (r) => (r ? `${iso(r.from)}..${iso(r.to)}` : null);
const on = (label, today) =>
  show(
    resolvePreset(
      dateRangePresets.find((p) => p.label === label),
      today,
    ),
  );

test("the ready-made ranges on an ordinary day", () => {
  const t = new Date(2026, 11, 22, 15, 30); // 22 Dec 2026, mid-afternoon
  assert.equal(on("Today", t), "2026-12-22..2026-12-22");
  assert.equal(on("Yesterday", t), "2026-12-21..2026-12-21");
  assert.equal(on("Last 7 days", t), "2026-12-16..2026-12-22");
  assert.equal(on("Last 30 days", t), "2026-11-23..2026-12-22");
  assert.equal(on("This month", t), "2026-12-01..2026-12-31");
  assert.equal(on("Last month", t), "2026-11-01..2026-11-30");
});

test("the ready-made ranges across month and year ends, and leap years", () => {
  assert.equal(on("Yesterday", new Date(2027, 0, 1)), "2026-12-31..2026-12-31");
  assert.equal(
    on("Last month", new Date(2027, 0, 15)),
    "2026-12-01..2026-12-31",
  );
  assert.equal(
    on("This month", new Date(2028, 1, 10)),
    "2028-02-01..2028-02-29",
  );
  assert.equal(
    on("Last month", new Date(2028, 2, 1)),
    "2028-02-01..2028-02-29",
  );
  assert.equal(
    on("Last month", new Date(2026, 2, 31)),
    "2026-02-01..2026-02-28",
  );
  assert.equal(
    on("Last 7 days", new Date(2026, 0, 3)),
    "2025-12-28..2026-01-03",
  );
});

test("the time of day never leaks into a range", () => {
  const r = resolvePreset(
    dateRangePresets[0],
    new Date(2026, 5, 1, 23, 59, 59),
  );
  assert.equal(r.from.getHours(), 0);
  assert.equal(r.to.getMinutes(), 0);
});

test("resolvePreset: fixed ranges, functions, and every way to be unusable", () => {
  const fixed = {
    label: "Q1",
    range: { from: new Date(2026, 0, 1), to: new Date(2026, 2, 31) },
  };
  assert.equal(show(resolvePreset(fixed)), "2026-01-01..2026-03-31");
  assert.equal(resolvePreset(null), null);
  assert.equal(resolvePreset("x"), null);
  assert.equal(resolvePreset({ label: "x" }), null);
  assert.equal(
    resolvePreset({ range: { from: new Date("nope"), to: new Date() } }),
    null,
  );
  assert.equal(
    resolvePreset({
      range: { from: new Date(2026, 1, 2), to: new Date(2026, 1, 1) },
    }),
    null,
    "end before start",
  );
  assert.equal(resolvePreset({ range: () => null }), null);
  assert.equal(
    resolvePreset({ range: { from: "2026-01-01", to: "2026-01-02" } }),
    null,
    "strings are not dates",
  );
});

test("fitsLimits: min and max are inclusive", () => {
  const r = { from: new Date(2026, 5, 10), to: new Date(2026, 5, 20) };
  assert.equal(fitsLimits(r), true);
  assert.equal(fitsLimits(r, new Date(2026, 5, 10)), true);
  assert.equal(fitsLimits(r, new Date(2026, 5, 11)), false);
  assert.equal(fitsLimits(r, undefined, new Date(2026, 5, 20)), true);
  assert.equal(fitsLimits(r, undefined, new Date(2026, 5, 19)), false);
  assert.equal(fitsLimits(null), false);
});

test("sameRange compares days, not instants", () => {
  const a = { from: new Date(2026, 5, 1, 9), to: new Date(2026, 5, 2, 9) };
  const b = { from: new Date(2026, 5, 1, 17), to: new Date(2026, 5, 2, 1) };
  assert.equal(sameRange(a, b), true);
  assert.equal(sameRange(a, { from: a.from, to: new Date(2026, 5, 3) }), false);
  assert.equal(sameRange(null, a), false);
  assert.equal(sameRange({ from: a.from, to: null }, a), false);
});
