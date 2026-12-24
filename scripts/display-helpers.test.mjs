// Unit tests for the pure helpers behind Stat and Link.
// Run with `npm test`. No React or DOM.
import { test } from "node:test";
import assert from "node:assert/strict";
import { detectTrend, trendInfo } from "../src/components/Stat/trend.js";
import { linkRel } from "../src/components/Link/rel.js";

// ---- Stat trend ----
test("detectTrend: reads the sign of a string", () => {
  assert.equal(detectTrend("+12%"), "up");
  assert.equal(detectTrend("-4%"), "down");
  assert.equal(detectTrend("\u22124%"), "down");
  assert.equal(detectTrend("  +3"), "up");
  assert.equal(detectTrend("12%"), "flat");
  assert.equal(detectTrend("0%"), "flat");
});

test("detectTrend: numbers, and anything else is flat", () => {
  assert.equal(detectTrend(3), "up");
  assert.equal(detectTrend(-0.5), "down");
  assert.equal(detectTrend(0), "flat");
  assert.equal(detectTrend(NaN), "flat");
  assert.equal(detectTrend(undefined), "flat");
  assert.equal(detectTrend(null), "flat");
  assert.equal(detectTrend({}), "flat");
  assert.equal(detectTrend(""), "flat");
});

test("trendInfo: up is green, down is red, flat is neutral", () => {
  assert.deepEqual(trendInfo("+1"), { direction: "up", tone: "success" });
  assert.deepEqual(trendInfo("-1"), { direction: "down", tone: "danger" });
  assert.deepEqual(trendInfo("1"), { direction: "flat", tone: "neutral" });
});

test("trendInfo: trend wins over the sign, tone wins over the default", () => {
  assert.deepEqual(trendInfo("+1", "down"), {
    direction: "down",
    tone: "danger",
  });
  assert.deepEqual(trendInfo("-2%", "down", "success"), {
    direction: "down",
    tone: "success",
  });
  assert.deepEqual(trendInfo("5", "flat"), {
    direction: "flat",
    tone: "neutral",
  });
});

test("trendInfo: an unknown trend or tone falls back", () => {
  assert.deepEqual(trendInfo("+1", "sideways"), {
    direction: "up",
    tone: "success",
  });
  assert.equal(trendInfo("+1", undefined, "purple").tone, "success");
  // Names that exist on every object are not tones.
  assert.equal(trendInfo("+1", undefined, "constructor").tone, "success");
  assert.equal(trendInfo("+1", undefined, "toString").tone, "success");
  assert.equal(trendInfo("+1", undefined, 5).tone, "success");
});

// ---- Link rel ----
test("linkRel: a new tab always gets noopener noreferrer", () => {
  assert.equal(linkRel("_blank"), "noopener noreferrer");
  assert.equal(linkRel("_blank", ""), "noopener noreferrer");
});

test("linkRel: keeps what the caller gave, without doubles", () => {
  assert.equal(linkRel("_blank", "nofollow"), "nofollow noopener noreferrer");
  assert.equal(
    linkRel("_blank", "noopener   nofollow"),
    "noopener nofollow noreferrer",
  );
  assert.equal(linkRel("_blank", "noreferrer noopener"), "noreferrer noopener");
});

test("linkRel: other targets only pass the rel through", () => {
  assert.equal(linkRel(undefined, undefined), undefined);
  assert.equal(linkRel("_self", ""), undefined);
  assert.equal(linkRel(undefined, "nofollow"), "nofollow");
  assert.equal(linkRel("_self", "  nofollow  me "), "nofollow me");
  assert.equal(linkRel(undefined, 5), undefined);
});
