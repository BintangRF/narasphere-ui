import { test } from "node:test";
import assert from "node:assert/strict";
import {
  distance,
  relativeTime,
  toTime,
} from "../src/components/TimeAgo/relative.js";

const S = 1000;
const M = 60 * S;
const H = 60 * M;
const D = 24 * H;
const now = Date.UTC(2026, 0, 15, 12, 0, 0);
const text = (ms, opts) =>
  relativeTime(now + ms, now, { locale: "en", ...opts }).text;

test("toTime accepts dates, numbers and date texts, and nothing else", () => {
  assert.equal(toTime(new Date(5)), 5);
  assert.equal(toTime(7), 7);
  assert.equal(toTime("2026-01-15T12:00:00Z"), now);
  for (const bad of [null, undefined, "", "not a date", new Date("x"), NaN]) {
    assert.equal(toTime(bad), null);
  }
});

test("under ten seconds is now, in both directions", () => {
  assert.equal(text(0), "now");
  assert.equal(text(-9 * S), "now");
  assert.equal(text(9 * S), "now");
  assert.equal(text(-10 * S), "10 seconds ago");
});

test("the unit grows with the gap, and rounds toward zero", () => {
  assert.equal(text(-59 * S), "59 seconds ago");
  assert.equal(text(-M), "1 minute ago");
  assert.equal(text(-(59 * M + 59 * S)), "59 minutes ago");
  assert.equal(text(-3 * H), "3 hours ago");
  assert.equal(text(-(23 * H + 59 * M)), "23 hours ago");
  assert.equal(text(-D), "yesterday");
  assert.equal(text(2 * D), "in 2 days");
  assert.equal(text(-7 * D), "last week");
  assert.equal(text(-40 * D), "last month");
  assert.equal(text(-400 * D), "last year");
});

test("numeric always and the lengths", () => {
  assert.equal(text(-D, { numeric: "always" }), "1 day ago");
  assert.equal(text(-3 * H, { length: "short" }), "3 hr. ago");
  assert.equal(text(-3 * H, { length: "narrow" }).includes("3"), true);
});

test("another language, and a bad locale does not throw", () => {
  assert.match(text(-3 * H, { locale: "id" }), /3 jam/);
  assert.equal(text(-3 * H, { locale: "not a locale!!" }), "3 hours ago");
});

test("wait: when the words change, never under a second", () => {
  // 90 seconds ago: "1 minute", and "2 minutes" comes in 30 seconds.
  assert.equal(distance(now - 90 * S, now).wait, 30 * S);
  // In 90 seconds: "in 1 minute", and it drops under the minute in 30 s + 1 ms.
  assert.equal(distance(now + 90 * S, now).wait, 30 * S + 1);
  // Now lasts until the gap is ten seconds.
  assert.equal(distance(now - 4 * S, now).wait, 6 * S);
  assert.ok(
    relativeTime(now - 59 * S - 999, now, { locale: "en" }).wait >= 1000,
  );
  // A far date does not ask for a timer longer than a timer can be.
  assert.ok(
    relativeTime(now - 400 * D, now, { locale: "en" }).wait <= 2 ** 31 - 1,
  );
});

test("a value that is not a date gives null", () => {
  assert.equal(relativeTime("nope", now), null);
  assert.equal(relativeTime(now, undefined), null);
});
