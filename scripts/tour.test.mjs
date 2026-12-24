import { test } from "node:test";
import assert from "node:assert/strict";
import { grow, inView, placePanel } from "../src/components/Tour/place.js";

const viewport = { width: 1000, height: 800 };
const panel = { width: 300, height: 150 };

test("grow and inView", () => {
  assert.deepEqual(grow({ top: 10, left: 20, width: 100, height: 40 }, 6), {
    top: 4,
    left: 14,
    width: 112,
    height: 52,
  });
  assert.equal(
    inView({ top: 0, left: 0, width: 100, height: 100 }, viewport),
    true,
  );
  assert.equal(
    inView({ top: -1, left: 0, width: 10, height: 10 }, viewport),
    false,
  );
  assert.equal(
    inView({ top: 790, left: 0, width: 10, height: 20 }, viewport),
    false,
  );
});

test("without a target the panel is in the middle", () => {
  const p = placePanel({ target: null, panel, viewport });
  assert.deepEqual(p, { top: 325, left: 350, side: "center" });
});

test("below by default, centered on the target", () => {
  const target = { top: 100, left: 400, width: 100, height: 40 };
  const p = placePanel({ target, panel, viewport, gap: 10 });
  assert.equal(p.side, "bottom");
  assert.equal(p.top, 150);
  assert.equal(p.left, 450 - 150);
});

test("it moves to the opposite side when there is no room", () => {
  const target = { top: 700, left: 400, width: 100, height: 40 };
  const p = placePanel({ target, panel, viewport, gap: 10 });
  assert.equal(p.side, "top");
  assert.equal(p.top, 700 - 10 - 150);
});

test("the side you ask for is used when it fits", () => {
  const target = { top: 300, left: 100, width: 100, height: 40 };
  const p = placePanel({ target, panel, viewport, gap: 10, side: "right" });
  assert.equal(p.side, "right");
  assert.equal(p.left, 210);
  assert.equal(p.top, 320 - 75);
});

test("along the edge it is pushed back inside the margin", () => {
  const target = { top: 100, left: 0, width: 20, height: 20 };
  const p = placePanel({ target, panel, viewport, margin: 8 });
  assert.equal(p.left, 8);
  const far = { top: 100, left: 990, width: 10, height: 20 };
  assert.equal(
    placePanel({ target: far, panel, viewport, margin: 8 }).left,
    1000 - 300 - 8,
  );
});

test("when nothing fits it still stays on screen", () => {
  const tiny = { width: 320, height: 200 };
  const target = { top: 80, left: 100, width: 100, height: 40 };
  const p = placePanel({
    target,
    panel: { width: 300, height: 180 },
    viewport: tiny,
  });
  assert.ok(p.top >= 8 && p.top + 180 <= 200 - 8 + 1);
  assert.ok(p.left >= 8 && p.left + 300 <= 320 - 8);
});

test("an unknown side falls back to below", () => {
  const target = { top: 100, left: 400, width: 100, height: 40 };
  assert.equal(
    placePanel({ target, panel, viewport, side: "diagonal" }).side,
    "bottom",
  );
});
