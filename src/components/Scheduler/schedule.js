// The math behind Scheduler, with no React. Tested in
// scripts/scheduler.test.mjs. All dates are local.
import {
  addDays,
  addMonths,
  calendarDays,
  isSameMonth,
  startOfDay,
} from "../../lib/date.js";

const MINUTE = 60 * 1000;
export const DAY_MINUTES = 24 * 60;

/** A Date from a Date, a number or a date text; null when it is none. */
export function toDate(value) {
  if (value === null || value === undefined || value === "") return null;
  const d = value instanceof Date ? new Date(value) : new Date(value);
  return Number.isFinite(d.getTime()) ? d : null;
}

/**
 * The span of an event as `{ start, end, allDay }`, or null for one that has no
 * start. A timed event with no end lasts an hour, and one that ends before it
 * starts lasts half an hour. An all-day event covers whole days: from the day
 * of `start` to the day of `end`, both included.
 */
export function eventSpan(event) {
  const start = toDate(event?.start);
  if (!start) return null;
  const end = toDate(event.end);
  if (event.allDay) {
    const first = startOfDay(start);
    const lastDay = end && end > start ? startOfDay(end) : first;
    return { start: first, end: addDays(lastDay, 1), allDay: true };
  }
  if (!end)
    return {
      start,
      end: new Date(start.getTime() + 60 * MINUTE),
      allDay: false,
    };
  if (end <= start) {
    return {
      start,
      end: new Date(start.getTime() + 30 * MINUTE),
      allDay: false,
    };
  }
  return { start, end, allDay: false };
}

/** The events that touch `day`, with their spans, in the order of their start. */
export function eventsOnDay(events, day) {
  const from = startOfDay(day).getTime();
  const to = addDays(startOfDay(day), 1).getTime();
  const out = [];
  for (const event of Array.isArray(events) ? events : []) {
    const span = eventSpan(event);
    if (span && span.start.getTime() < to && span.end.getTime() > from) {
      out.push({ event, ...span });
    }
  }
  return out.sort(
    (a, b) =>
      Number(b.allDay) - Number(a.allDay) ||
      a.start - b.start ||
      b.end - b.start - (a.end - a.start),
  );
}

/**
 * Where the timed events of one day go in a column: each item is
 * `{ event, start, end, column, columns }`, with start and end in minutes from
 * midnight (cut to the day, and at least 15 minutes tall). Events that overlap
 * share the width: `column` is the lane (from 0) and `columns` is how many lanes
 * the group has.
 */
export function layoutDay(events, day) {
  const items = eventsOnDay(events, day)
    .filter((e) => !e.allDay)
    .map((e) => {
      const midnight = startOfDay(day).getTime();
      const start = Math.max(0, (e.start.getTime() - midnight) / MINUTE);
      const end = Math.min(DAY_MINUTES, (e.end.getTime() - midnight) / MINUTE);
      return {
        event: e.event,
        start,
        end: Math.max(end, start + 15),
        column: 0,
        columns: 1,
      };
    });
  // Groups of events that overlap one another, one after the other.
  let group = [];
  let groupEnd = -1;
  const done = [];
  const flush = () => {
    if (!group.length) return;
    const lanes = [];
    for (const item of group) {
      let lane = lanes.findIndex((end) => end <= item.start);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = item.end;
      item.column = lane;
    }
    for (const item of group) item.columns = lanes.length;
    done.push(...group);
    group = [];
  };
  for (const item of items) {
    if (group.length && item.start >= groupEnd) {
      flush();
      groupEnd = -1;
    }
    group.push(item);
    groupEnd = Math.max(groupEnd, item.end);
  }
  flush();
  return done;
}

/** The weeks of a month grid that have a day of the month (4 to 6 of 7 days). */
export function monthWeeks(date, weekStartsOn = 1) {
  const days = calendarDays(date, weekStartsOn);
  const weeks = [];
  for (let i = 0; i < 42; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks.filter((w) => w.some((d) => isSameMonth(d, date)));
}

/** The 7 days of the week of `date`, from `weekStartsOn` (0 is Sunday). */
export function weekDays(date, weekStartsOn = 1) {
  const day = startOfDay(date);
  const offset = (day.getDay() - weekStartsOn + 7) % 7;
  const first = addDays(day, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}

/** The date after going `step` (1 or -1) screens in `view`. */
export function navigate(view, date, step) {
  if (view === "month")
    return addMonths(new Date(date.getFullYear(), date.getMonth(), 1), step);
  return addDays(date, (view === "week" ? 7 : 1) * step);
}

/** The words over the grid: the month, the days of the week, or the day. */
export function rangeTitle(view, date, locale, weekStartsOn = 1) {
  const fmt = (opts) => new Intl.DateTimeFormat(locale, opts);
  if (view === "month")
    return fmt({ month: "long", year: "numeric" }).format(date);
  if (view === "day") {
    return fmt({
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  }
  const days = weekDays(date, weekStartsOn);
  const opts = { day: "numeric", month: "short", year: "numeric" };
  const f = fmt(opts);
  return typeof f.formatRange === "function"
    ? f.formatRange(days[0], days[6])
    : `${f.format(days[0])} to ${f.format(days[6])}`;
}

/** Minutes from midnight at a vertical position in a day column, rounded to `step`. */
export function minutesAt(offset, height, step = 30) {
  if (!(height > 0)) return 0;
  const raw = (Math.min(Math.max(offset, 0), height) / height) * DAY_MINUTES;
  const s = step > 0 ? step : 30;
  return Math.min(Math.floor(raw / s) * s, DAY_MINUTES - s);
}

// ---- the editor (the form that adds and changes events) ----

const HOUR_MS = 60 * MINUTE;

/** Two digits: 5 becomes "05". */
const two = (n) => String(n).padStart(2, "0");

/** "09:30" for the time of a Date; "" for none. */
export function timeText(date) {
  const d = toDate(date);
  return d ? `${two(d.getHours())}:${two(d.getMinutes())}` : "";
}

/** `date` with the time "H:mm" put on it. A text that is not a time keeps it as it was. */
export function withTime(date, text) {
  const m = /^(\d{1,2}):(\d{2})/.exec(text ?? "");
  const out = new Date(date);
  if (m && Number(m[1]) < 24 && Number(m[2]) < 60)
    out.setHours(Number(m[1]), Number(m[2]), 0, 0);
  return out;
}

/** `date` moved to the day of `day`, with its own time. */
export function withDay(date, day) {
  const out = new Date(date);
  out.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
  return out;
}

/**
 * The draft of a new event. `at` is the day (month view, then the draft starts
 * at 9:00) or the place that was pressed (`timed`, then it starts there). With
 * no `at` it starts at the next free slot after `now`. It lasts an hour.
 */
export function newDraft(
  at,
  { timed = false, slotMinutes = 30, now = new Date() } = {},
) {
  let start;
  if (at && timed) start = new Date(at);
  else if (at) start = withTime(at, "09:00");
  else {
    const step = (slotMinutes > 0 ? slotMinutes : 30) * MINUTE;
    start = new Date(Math.ceil(now.getTime() / step) * step);
  }
  start.setSeconds(0, 0);
  return {
    start,
    end: new Date(start.getTime() + HOUR_MS),
    allDay: false,
  };
}

/** The draft of an event that exists: its dates as Dates, and the last day of an all-day one. */
export function draftOf(event) {
  const span = eventSpan(event);
  const start = span ? span.start : new Date();
  const own = toDate(event?.end);
  const end = event?.allDay
    ? own && own > start
      ? startOfDay(own)
      : startOfDay(start)
    : span
      ? span.end
      : new Date(start.getTime() + HOUR_MS);
  return { ...event, start, end, allDay: Boolean(event?.allDay) };
}

/** A new start for a draft; the end moves with it, so the length is kept. */
export function moveStart(draft, start) {
  const length = draft.end - draft.start;
  return {
    ...draft,
    start,
    end: new Date(start.getTime() + (length >= 0 ? length : HOUR_MS)),
  };
}

/** "end" when the draft ends before it starts, or null when it is fine. */
export function checkDraft(draft) {
  const a = draft.allDay ? startOfDay(draft.start) : draft.start;
  const b = draft.allDay ? startOfDay(draft.end) : draft.end;
  return b < a || (!draft.allDay && b <= a) ? "end" : null;
}

/** The event to hand back: an all-day one is cut to whole days. */
export function finishDraft(draft, id) {
  const out = { ...draft, id: draft.id ?? id };
  if (draft.allDay) {
    out.start = startOfDay(draft.start);
    out.end = startOfDay(draft.end);
  }
  return out;
}
