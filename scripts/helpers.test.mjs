// Unit tests for the small pure helpers behind Avatar, Progress, Stepper, Tabs,
// Accordion, Rating and Tooltip, and the `color` prop (accent).
// Run with `npm test`. They have no React or
// DOM, so they run in plain Node.
import { test } from "node:test";
import assert from "node:assert/strict";
import { initials } from "../src/components/Avatar/initials.js";
import { percent } from "../src/components/Progress/percent.js";
import { stepStatus } from "../src/components/Stepper/status.js";
import { nextEnabled, edgeEnabled } from "../src/components/Tabs/nav.js";
import { toList, toggleValue } from "../src/components/Accordion/state.js";
import { fill, starCount } from "../src/components/Rating/fill.js";
import { placeTooltip } from "../src/components/Tooltip/placement.js";
import { accent } from "../src/lib/accent.js";

// ---- Avatar initials ----
test("initials: first and last word", () => {
  assert.equal(initials("Ada Lovelace"), "AL");
  assert.equal(initials("Ada"), "A");
  assert.equal(initials("  grace   brewster  murray hopper "), "GH");
});

test("initials: other scripts, emoji and bad input", () => {
  assert.equal(initials("ünal çelik"), "ÜÇ");
  assert.equal(initials("😀 Smile"), "😀S");
  assert.equal(initials(""), "");
  assert.equal(initials("   "), "");
  assert.equal(initials(undefined), "");
  assert.equal(initials(42), "");
});

// ---- Progress percent ----
test("percent: share of max, clamped and rounded", () => {
  assert.equal(percent(0), 0);
  assert.equal(percent(50), 50);
  assert.equal(percent(100), 100);
  assert.equal(percent(150), 100);
  assert.equal(percent(-5), 0);
  assert.equal(percent(1, 3), 33);
  assert.equal(percent(5, 20), 25);
});

test("percent: no usable value or max is indeterminate", () => {
  assert.equal(percent(undefined), null);
  assert.equal(percent(null), null);
  assert.equal(percent("50"), null);
  assert.equal(percent(NaN), null);
  assert.equal(percent(Infinity), null);
  assert.equal(percent(5, 0), null);
  assert.equal(percent(5, -10), null);
  assert.equal(percent(5, NaN), null);
});

// ---- Stepper status ----
test("stepStatus: before, at and after the current step", () => {
  assert.equal(stepStatus(0, 1), "complete");
  assert.equal(stepStatus(1, 1), "current");
  assert.equal(stepStatus(2, 1), "upcoming");
});

test("stepStatus: current past the end completes all, bad current is the first", () => {
  assert.equal(stepStatus(2, 9), "complete");
  assert.equal(stepStatus(0, -1), "upcoming");
  assert.equal(stepStatus(0, undefined), "current");
  assert.equal(stepStatus(1, NaN), "upcoming");
  assert.equal(stepStatus(0, 1.7), "complete");
  assert.equal(stepStatus(1, 1.7), "current");
});

// ---- Tabs navigation ----
const tabs = [
  { value: "a" },
  { value: "b", disabled: true },
  { value: "c" },
  { value: "d", disabled: true },
];

test("nextEnabled: skips disabled tabs and wraps", () => {
  assert.equal(nextEnabled(tabs, 0, 1), 2);
  assert.equal(nextEnabled(tabs, 2, 1), 0);
  assert.equal(nextEnabled(tabs, 0, -1), 2);
  assert.equal(nextEnabled(tabs, 2, -1), 0);
});

test("nextEnabled: all disabled, one tab, none", () => {
  assert.equal(nextEnabled([{ disabled: true }, { disabled: true }], 0, 1), -1);
  assert.equal(nextEnabled([{ value: "only" }], 0, 1), 0);
  assert.equal(nextEnabled([], 0, 1), -1);
});

test("edgeEnabled: first and last enabled tab", () => {
  assert.equal(edgeEnabled(tabs, 1), 0);
  assert.equal(edgeEnabled(tabs, -1), 2);
  assert.equal(edgeEnabled([{ disabled: true }], 1), -1);
  assert.equal(edgeEnabled([], -1), -1);
});

// ---- Accordion state ----
test("toList: any shape to an array", () => {
  assert.deepEqual(toList(null), []);
  assert.deepEqual(toList(undefined), []);
  assert.deepEqual(toList("a"), ["a"]);
  assert.deepEqual(toList(["a", "b"]), ["a", "b"]);
  assert.deepEqual(toList(0), [0]);
});

test("toggleValue single: opens one, closes it again", () => {
  assert.equal(toggleValue(null, "a", false), "a");
  assert.equal(toggleValue("a", "b", false), "b");
  assert.equal(toggleValue("a", "a", false), null);
});

test("toggleValue multiple: adds and removes, keeps the others", () => {
  assert.deepEqual(toggleValue([], "a", true), ["a"]);
  assert.deepEqual(toggleValue(["a"], "b", true), ["a", "b"]);
  assert.deepEqual(toggleValue(["a", "b"], "a", true), ["b"]);
  assert.deepEqual(toggleValue(undefined, "a", true), ["a"]);
});

test("toggleValue does not mutate its input", () => {
  const open = Object.freeze(["a", "b"]);
  assert.deepEqual(toggleValue(open, "c", true), ["a", "b", "c"]);
  assert.deepEqual(toggleValue(open, "a", true), ["b"]);
});

// ---- Rating ----
test("fill: full, partial and empty stars", () => {
  assert.equal(fill(0, 3), 1);
  assert.equal(fill(2, 3), 1);
  assert.equal(fill(3, 3), 0);
  assert.ok(Math.abs(fill(4, 4.3) - 0.3) < 1e-9);
  assert.equal(fill(5, 4.3), 0);
  assert.equal(fill(0, 0), 0);
  assert.equal(fill(0, -2), 0);
  assert.equal(fill(0, 99), 1);
});

test("fill: no usable value is empty", () => {
  assert.equal(fill(0, undefined), 0);
  assert.equal(fill(0, null), 0);
  assert.equal(fill(0, NaN), 0);
});

test("starCount: whole numbers from 1, otherwise 5", () => {
  assert.equal(starCount(5), 5);
  assert.equal(starCount(10), 10);
  assert.equal(starCount(3.9), 3);
  assert.equal(starCount("7"), 7);
  assert.equal(starCount(0), 5);
  assert.equal(starCount(-2), 5);
  assert.equal(starCount(NaN), 5);
  assert.equal(starCount(undefined), 5);
  assert.equal(starCount(500), 20);
});

// ---- Tooltip placement ----
const viewport = { width: 1000, height: 800 };
const panel = { width: 120, height: 30 };

test("placeTooltip: stays on the wanted side when it fits", () => {
  const anchor = { top: 400, left: 500, width: 80, height: 32 };
  assert.deepEqual(placeTooltip({ side: "top", anchor, panel, viewport }), {
    side: "top",
    shift: 0,
  });
  assert.equal(
    placeTooltip({ side: "bottom", anchor, panel, viewport }).side,
    "bottom",
  );
});

test("placeTooltip: flips when the wanted side is too tight", () => {
  const nearTop = { top: 10, left: 500, width: 80, height: 32 };
  assert.equal(
    placeTooltip({ side: "top", anchor: nearTop, panel, viewport }).side,
    "bottom",
  );
  const nearBottom = { top: 770, left: 500, width: 80, height: 32 };
  assert.equal(
    placeTooltip({ side: "bottom", anchor: nearBottom, panel, viewport }).side,
    "top",
  );
  const nearLeft = { top: 400, left: 4, width: 30, height: 30 };
  assert.equal(
    placeTooltip({ side: "left", anchor: nearLeft, panel, viewport }).side,
    "right",
  );
});

test("placeTooltip: does not flip to a side with less room", () => {
  const tiny = { width: 1000, height: 60 };
  const anchor = { top: 20, left: 500, width: 80, height: 20 };
  // top has 20, bottom has 20: no gain, stay.
  assert.equal(
    placeTooltip({ side: "top", anchor, panel, viewport: tiny }).side,
    "top",
  );
});

test("placeTooltip: shifts along the edge to stay on screen", () => {
  const atLeft = { top: 400, left: 0, width: 40, height: 32 };
  // ideal left = 0 + 20 - 60 = -40, clamped to the 8 margin: shift +48.
  assert.equal(
    placeTooltip({ side: "top", anchor: atLeft, panel, viewport }).shift,
    48,
  );
  const atRight = { top: 400, left: 960, width: 40, height: 32 };
  // ideal left = 960 + 20 - 60 = 920, max = 1000 - 8 - 120 = 872: shift -48.
  assert.equal(
    placeTooltip({ side: "top", anchor: atRight, panel, viewport }).shift,
    -48,
  );
});

test("placeTooltip: an unknown side means top", () => {
  const anchor = { top: 400, left: 500, width: 80, height: 32 };
  assert.equal(
    placeTooltip({ side: "diagonal", anchor, panel, viewport }).side,
    "top",
  );
});

// ---- the color prop ----
test("accent: a color sets --ui-primary and the marker, and keeps the style", () => {
  assert.deepEqual(accent("#e11d48", { margin: 1 }), {
    "data-ui-color": "",
    style: { "--ui-primary": "#e11d48", margin: 1 },
  });
  assert.deepEqual(accent("teal"), {
    "data-ui-color": "",
    style: { "--ui-primary": "teal" },
  });
});

test("accent: no color changes nothing", () => {
  assert.deepEqual(accent(undefined, { margin: 1 }), { style: { margin: 1 } });
  assert.deepEqual(accent("", undefined), { style: undefined });
  assert.deepEqual(accent(5), { style: undefined });
  assert.deepEqual(accent(null), { style: undefined });
});

test("accent: the caller's style wins over --ui-primary only when it sets it", () => {
  const out = accent("red", { "--ui-primary": "blue" });
  assert.equal(out.style["--ui-primary"], "blue");
});
