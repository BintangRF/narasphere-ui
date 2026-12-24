import { test } from "node:test";
import assert from "node:assert/strict";
import {
  drawStrokes,
  isBlank,
  toFraction,
} from "../src/components/SignaturePad/strokes.js";

test("points are fractions of the width, so a resize keeps the shape", () => {
  assert.deepEqual(toFraction(50, 25, 200), { x: 0.25, y: 0.125 });
  assert.deepEqual(toFraction(5, 5, 0), { x: 0, y: 0 });
});

test("isBlank: no strokes, or only empty ones", () => {
  assert.equal(isBlank([]), true);
  assert.equal(isBlank([[]]), true);
  assert.equal(isBlank([[{ x: 0, y: 0 }]]), false);
});

// A context that writes down what it is asked to do.
function recorder() {
  const calls = [];
  const ctx = new Proxy(
    {},
    {
      get: (_, name) =>
        name in props
          ? props[name]
          : (...args) => calls.push([String(name), ...args]),
      set: (_, name, value) => {
        props[name] = value;
        return true;
      },
    },
  );
  const props = {};
  return { ctx, calls, props };
}

test("a stroke is scaled by the width and smoothed; a single point is a dot", () => {
  const { ctx, calls, props } = recorder();
  const stroke = [
    { x: 0.1, y: 0.1 },
    { x: 0.2, y: 0.1 },
    { x: 0.3, y: 0.2 },
  ];
  drawStrokes(ctx, [stroke, [{ x: 0.5, y: 0.5 }]], 1000, 4, "#111");
  assert.equal(props.lineWidth, 4);
  assert.equal(props.strokeStyle, "#111");
  const names = calls.map((c) => c[0]);
  assert.deepEqual(names, [
    "beginPath",
    "moveTo",
    "quadraticCurveTo",
    "lineTo",
    "stroke",
    "beginPath",
    "arc",
    "fill",
  ]);
  assert.deepEqual(calls[1], ["moveTo", 100, 100]);
  // The curve goes through the middle of the next two points.
  assert.deepEqual(calls[2], ["quadraticCurveTo", 200, 100, 250, 150]);
  assert.deepEqual(calls[3], ["lineTo", 300, 200]);
  assert.deepEqual(calls[6], ["arc", 500, 500, 2, 0, Math.PI * 2]);
});

test("an empty stroke draws nothing", () => {
  const { ctx, calls } = recorder();
  drawStrokes(ctx, [[]], 100, 2, "#000");
  assert.equal(calls.length, 0);
});
