import { test } from "node:test";
import assert from "node:assert/strict";
import {
  checkDraft,
  draftOf,
  eventSpan,
  finishDraft,
  eventsOnDay,
  layoutDay,
  minutesAt,
  monthWeeks,
  moveStart,
  navigate,
  newDraft,
  rangeTitle,
  timeText,
  toDate,
  weekDays,
  withDay,
  withTime,
} from "../src/components/Scheduler/schedule.js";

const d = (y, m, day, h = 0, min = 0) => new Date(y, m - 1, day, h, min);

test("toDate", () => {
  assert.equal(toDate("nope"), null);
  assert.equal(toDate(null), null);
  assert.equal(toDate(d(2026, 1, 5)).getDate(), 5);
  assert.equal(toDate(new Date("x")), null);
});

test("eventSpan: defaults for a missing or bad end", () => {
  const s = eventSpan({ start: d(2026, 1, 5, 9) });
  assert.equal(s.end - s.start, 60 * 60 * 1000);
  const bad = eventSpan({ start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 8) });
  assert.equal(bad.end - bad.start, 30 * 60 * 1000);
  assert.equal(eventSpan({ title: "no start" }), null);
  assert.equal(eventSpan(null), null);
});

test("eventSpan: an all-day event covers whole days, both ends included", () => {
  const s = eventSpan({
    allDay: true,
    start: d(2026, 1, 5, 15),
    end: d(2026, 1, 7, 2),
  });
  assert.deepEqual(s.start, d(2026, 1, 5));
  assert.deepEqual(s.end, d(2026, 1, 8));
  const one = eventSpan({ allDay: true, start: d(2026, 1, 5, 15) });
  assert.deepEqual(one.end, d(2026, 1, 6));
});

test("eventsOnDay: overlap, midnight edges, order", () => {
  const events = [
    { id: "late", start: d(2026, 1, 5, 14), end: d(2026, 1, 5, 15) },
    { id: "early", start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 10) },
    { id: "ends at midnight", start: d(2026, 1, 4, 22), end: d(2026, 1, 5, 0) },
    { id: "night", start: d(2026, 1, 4, 22), end: d(2026, 1, 5, 2) },
    { id: "trip", allDay: true, start: d(2026, 1, 3), end: d(2026, 1, 6) },
    { id: "next day", start: d(2026, 1, 6, 0), end: d(2026, 1, 6, 1) },
    { id: "no start" },
  ];
  const ids = eventsOnDay(events, d(2026, 1, 5, 13)).map((e) => e.event.id);
  assert.deepEqual(ids, ["trip", "night", "early", "late"]);
});

test("layoutDay: events that overlap share the width", () => {
  const events = [
    { id: "a", start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 11) },
    { id: "b", start: d(2026, 1, 5, 10), end: d(2026, 1, 5, 12) },
    { id: "c", start: d(2026, 1, 5, 11), end: d(2026, 1, 5, 12) },
    { id: "d", start: d(2026, 1, 5, 14), end: d(2026, 1, 5, 15) },
  ];
  const out = layoutDay(events, d(2026, 1, 5));
  const by = Object.fromEntries(out.map((o) => [o.event.id, o]));
  assert.equal(by.a.columns, 2);
  assert.equal(by.b.columns, 2);
  assert.equal(by.a.column, 0);
  assert.equal(by.b.column, 1);
  // c starts when a ends, so it takes a's lane.
  assert.equal(by.c.column, 0);
  assert.equal(by.c.columns, 2);
  // d is alone.
  assert.equal(by.d.columns, 1);
  assert.equal(by.d.column, 0);
  assert.equal(by.a.start, 9 * 60);
  assert.equal(by.a.end, 11 * 60);
});

test("layoutDay: cut to the day, at least 15 minutes, no all-day", () => {
  const out = layoutDay(
    [
      { id: "n", start: d(2026, 1, 4, 22), end: d(2026, 1, 5, 2) },
      { id: "t", start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 9, 1) },
      { id: "x", allDay: true, start: d(2026, 1, 5) },
    ],
    d(2026, 1, 5),
  );
  assert.deepEqual(
    out.map((o) => o.event.id),
    ["n", "t"],
  );
  assert.equal(out[0].start, 0);
  assert.equal(out[0].end, 120);
  assert.equal(out[1].end - out[1].start, 15);
  // An event that runs past midnight is cut at the end of the day.
  const late = layoutDay(
    [{ id: "l", start: d(2026, 1, 5, 23), end: d(2026, 1, 6, 3) }],
    d(2026, 1, 5),
  );
  assert.equal(late[0].end, 24 * 60);
});

test("monthWeeks and weekDays follow the first day of the week", () => {
  // February 2026 begins on a Sunday and has 28 days: 5 weeks from Monday.
  const mon = monthWeeks(d(2026, 2, 10), 1);
  assert.equal(mon.length, 5);
  assert.equal(mon[0][0].getDay(), 1);
  const sun = monthWeeks(d(2026, 2, 10), 0);
  assert.equal(sun.length, 4);
  assert.equal(sun[0][0].getDate(), 1);
  const w = weekDays(d(2026, 2, 11), 1);
  assert.equal(w.length, 7);
  assert.equal(w[0].getDate(), 9);
  assert.equal(w[6].getDate(), 15);
  assert.equal(
    weekDays(d(2026, 2, 8), 1)[0].getDate(),
    2,
    "a Sunday is the end of its week",
  );
});

test("navigate", () => {
  assert.deepEqual(navigate("month", d(2026, 1, 31), 1), d(2026, 2, 1));
  assert.deepEqual(navigate("month", d(2026, 1, 15), -1), d(2025, 12, 1));
  assert.deepEqual(navigate("week", d(2026, 1, 31), 1), d(2026, 2, 7));
  assert.deepEqual(navigate("day", d(2026, 3, 1), -1), d(2026, 2, 28));
});

test("rangeTitle", () => {
  assert.equal(rangeTitle("month", d(2026, 1, 5), "en"), "January 2026");
  assert.match(
    rangeTitle("day", d(2026, 1, 5), "en"),
    /Monday, January 5, 2026/,
  );
  assert.match(rangeTitle("week", d(2026, 1, 7), "en", 1), /Jan 5/);
});

test("minutesAt rounds down to a slot and stays in the day", () => {
  assert.equal(minutesAt(0, 1440, 30), 0);
  assert.equal(minutesAt(610, 1440, 30), 600);
  assert.equal(minutesAt(9999, 1440, 30), 1410);
  assert.equal(minutesAt(-5, 1440, 30), 0);
  assert.equal(minutesAt(10, 0, 30), 0);
});

test("newDraft: a day starts at 9:00, a place where it was pressed, the button at the next slot", () => {
  const month = newDraft(d(2026, 1, 5));
  assert.deepEqual(month.start, d(2026, 1, 5, 9));
  assert.deepEqual(month.end, d(2026, 1, 5, 10));
  const grid = newDraft(d(2026, 1, 5, 14, 30), { timed: true });
  assert.deepEqual(grid.start, d(2026, 1, 5, 14, 30));
  assert.deepEqual(grid.end, d(2026, 1, 5, 15, 30));
  const now = newDraft(null, { now: d(2026, 1, 5, 10, 10), slotMinutes: 30 });
  assert.deepEqual(now.start, d(2026, 1, 5, 10, 30));
  assert.equal(now.allDay, false);
});

test("withTime and withDay change one half of a date", () => {
  assert.deepEqual(withTime(d(2026, 1, 5, 9), "13:45"), d(2026, 1, 5, 13, 45));
  assert.deepEqual(withTime(d(2026, 1, 5, 9), "nope"), d(2026, 1, 5, 9));
  assert.deepEqual(withTime(d(2026, 1, 5, 9), "25:00"), d(2026, 1, 5, 9));
  assert.deepEqual(
    withDay(d(2026, 1, 5, 9, 15), d(2026, 3, 2)),
    d(2026, 3, 2, 9, 15),
  );
  assert.equal(timeText(d(2026, 1, 5, 7, 5)), "07:05");
  assert.equal(timeText(null), "");
});

test("draftOf: dates become Dates, an all-day event ends on its last day", () => {
  const timed = draftOf({ id: 1, title: "x", start: d(2026, 1, 5, 9) });
  assert.deepEqual(timed.end, d(2026, 1, 5, 10));
  assert.equal(timed.title, "x");
  const all = draftOf({
    allDay: true,
    start: d(2026, 1, 5, 8),
    end: d(2026, 1, 7),
  });
  assert.deepEqual(all.start, d(2026, 1, 5));
  assert.deepEqual(all.end, d(2026, 1, 7));
  const one = draftOf({ allDay: true, start: d(2026, 1, 5) });
  assert.deepEqual(one.end, d(2026, 1, 5));
});

test("moveStart keeps the length; checkDraft finds an end before the start", () => {
  const moved = moveStart(
    { start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 11), allDay: false },
    d(2026, 1, 6, 14),
  );
  assert.deepEqual(moved.end, d(2026, 1, 6, 16));
  assert.equal(checkDraft(moved), null);
  assert.equal(checkDraft({ ...moved, end: d(2026, 1, 6, 13) }), "end");
  assert.equal(checkDraft({ ...moved, end: moved.start }), "end");
  const day = { start: d(2026, 1, 5, 9), end: d(2026, 1, 5, 8), allDay: true };
  assert.equal(checkDraft(day), null);
  assert.equal(checkDraft({ ...day, end: d(2026, 1, 4) }), "end");
});

test("finishDraft: gives an id once and cuts an all-day event to days", () => {
  const out = finishDraft(
    {
      title: "t",
      start: d(2026, 1, 5, 9),
      end: d(2026, 1, 5, 10),
      allDay: false,
    },
    "n1",
  );
  assert.equal(out.id, "n1");
  assert.equal(finishDraft({ ...out }, "n2").id, "n1");
  const all = finishDraft(
    { start: d(2026, 1, 5, 9), end: d(2026, 1, 6, 18), allDay: true },
    "a",
  );
  assert.deepEqual(all.start, d(2026, 1, 5));
  assert.deepEqual(all.end, d(2026, 1, 6));
});
