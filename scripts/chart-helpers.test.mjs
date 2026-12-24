// Unit tests for the math behind Sparkline, BarChart and DonutChart.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  areaPath,
  donutArcs,
  foldOther,
  formatTick,
  linePath,
  niceTicks,
  num,
  seriesColor,
  share,
  sparkPoints,
  sparkSummary,
} from "../src/components/Chart/scale.js";

test("niceTicks: round numbers from 0 to above the max", () => {
  assert.deepEqual(niceTicks(2800).ticks, [0, 1000, 2000, 3000]);
  assert.equal(niceTicks(2800).max, 3000);
  assert.deepEqual(niceTicks(9).ticks, [0, 5, 10]);
  assert.deepEqual(niceTicks(100).ticks, [0, 50, 100]);
  assert.deepEqual(niceTicks(0.7).ticks, [0, 0.2, 0.4, 0.6, 0.8]);
  assert.equal(niceTicks(1000000).max, 1000000);
});

test("niceTicks: a max that is not a positive number gives 0 and 1", () => {
  for (const bad of [0, -5, NaN, Infinity, undefined]) {
    const { ticks, max } = niceTicks(bad);
    assert.equal(ticks[0], 0);
    assert.equal(max, ticks[ticks.length - 1]);
    assert.ok(max >= 1 && max <= 1.5);
  }
});

test("niceTicks: always covers the max and starts at 0", () => {
  for (const max of [1, 3, 7, 14, 99, 101, 1234, 56789, 0.03]) {
    const { ticks, max: top } = niceTicks(max);
    assert.equal(ticks[0], 0);
    assert.ok(top >= max, `${top} covers ${max}`);
    assert.ok(ticks.length <= 8, `${ticks.length} ticks for ${max}`);
  }
});

test("formatTick: in full under 10,000 and compact above, one style per axis", () => {
  assert.equal(formatTick(1000, 3000, "en"), "1,000");
  assert.equal(formatTick(5000, 9000, "en"), "5,000");
  assert.equal(formatTick(10000, 50000, "en"), "10K");
  assert.equal(formatTick(2500000, 10000000, "en"), "2.5M");
});

test("share: a percent kept between 0 and 100", () => {
  assert.equal(share(50, 200), 25);
  assert.equal(share(500, 200), 100);
  assert.equal(share(-1, 200), 0);
  assert.equal(share(5, 0), 0);
});

test("num: a finite number or null", () => {
  assert.equal(num(3), 3);
  assert.equal(num("4.5"), 4.5);
  for (const bad of [null, undefined, "", " ", "x", NaN, Infinity, {}, []])
    assert.equal(num(bad), null);
});

test("seriesColor: the first eight, never cycled", () => {
  assert.equal(seriesColor(0), "var(--ui-chart-1)");
  assert.equal(seriesColor(7), "var(--ui-chart-8)");
  assert.equal(seriesColor(8), "var(--ui-chart-8)");
  assert.equal(seriesColor(-1), "var(--ui-chart-1)");
});

test("sparkPoints: x spreads, y is inverted and kept inside the box", () => {
  const p = sparkPoints([0, 5, 10]);
  assert.deepEqual(
    p.map((q) => q.x),
    [0, 50, 100],
  );
  assert.equal(p[0].y, 92);
  assert.equal(p[2].y, 8);
  assert.ok(p[1].y > p[2].y && p[1].y < p[0].y);
});

test("sparkPoints: a gap stays a gap, a flat line is in the middle, min and max clamp", () => {
  assert.equal(sparkPoints([1, null, 3])[1], null);
  assert.deepEqual(
    sparkPoints([4, 4, 4]).map((q) => q.y),
    [50, 50, 50],
  );
  assert.equal(sparkPoints([1]).length, 1);
  assert.equal(sparkPoints([1])[0].x, 50);
  assert.deepEqual(sparkPoints([]), []);
  assert.deepEqual(sparkPoints([null, "x"]), []);
  assert.equal(sparkPoints(undefined).length, 0);
  assert.equal(
    sparkPoints([50], { min: 0, max: 10 })[0].y,
    8,
    "clamped to max",
  );
});

test("linePath: a gap starts a new piece; areaPath closes each piece to the bottom", () => {
  const p = sparkPoints([1, 2, null, 3, 4]);
  const d = linePath(p);
  assert.equal((d.match(/M/g) ?? []).length, 2);
  assert.equal((d.match(/L/g) ?? []).length, 2);
  const area = areaPath(p);
  assert.equal((area.match(/Z/g) ?? []).length, 2);
  assert.match(area, /L25\.00 100L0\.00 100Z/);
  assert.equal(linePath([]), "");
  assert.equal(areaPath(sparkPoints([5])), "", "one point has no area");
});

test("foldOther: parts of 0 or less are dropped and the tail folds into Other", () => {
  const items = [
    { label: "a", value: 5 },
    { label: "b", value: 0 },
    { label: "c", value: 4 },
    { label: "d", value: 3 },
    { label: "e", value: 2 },
    { label: "f", value: 1 },
  ];
  assert.equal(foldOther(items, 6).length, 5);
  const out = foldOther(items, 3, "Rest");
  assert.deepEqual(
    out.map((i) => i.label),
    ["a", "c", "Rest"],
  );
  assert.equal(out[2].value, 6);
  assert.equal(out[2].other, true);
  assert.equal(foldOther([{ label: "x", value: NaN }], 3).length, 0);
});

test("donutArcs: lengths and starts add up, with a gap between parts", () => {
  const C = 100;
  const arcs = donutArcs([50, 30, 20], C, 2);
  assert.equal(arcs.length, 3);
  assert.deepEqual(
    arcs.map((a) => a.start),
    [0, 50, 80],
  );
  assert.deepEqual(
    arcs.map((a) => a.length),
    [48, 28, 18],
  );
  assert.equal(
    arcs.reduce((s, a) => s + a.percent, 0),
    100,
  );
});

test("donutArcs: one part is a whole ring, and a tiny part keeps some length", () => {
  assert.equal(donutArcs([7], 100, 2)[0].length, 100);
  const tiny = donutArcs([99.9, 0.1], 100, 2);
  assert.ok(tiny[1].length > 0);
  assert.deepEqual(donutArcs([], 100, 2), []);
  assert.deepEqual(donutArcs([0, 0], 100, 2), []);
});

test("sparkSummary reads the start, end, lowest and highest", () => {
  assert.equal(sparkSummary([3, 9, 1, 5], "en"), "3 to 5, lowest 1, highest 9");
  assert.equal(sparkSummary([7], "en"), "7");
  assert.equal(sparkSummary([], "en"), "");
  assert.equal(
    sparkSummary([null, 2, "x", 4], "en"),
    "2 to 4, lowest 2, highest 4",
  );
});
