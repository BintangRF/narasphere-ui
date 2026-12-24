// The math behind TimeAgo, with no React. Tested in scripts/timeago.test.mjs.

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

// The unit a distance is written in, and how long one of them is.
const UNITS = [
  ["year", YEAR],
  ["month", MONTH],
  ["week", WEEK],
  ["day", DAY],
  ["hour", HOUR],
  ["minute", MINUTE],
  ["second", SECOND],
];

/** A date as a number of milliseconds, or null when it is not a date. */
export function toTime(value) {
  if (value === null || value === undefined || value === "") return null;
  const t = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
}

/**
 * How far `value` is from `now`, as `{ amount, unit, wait }`: the number to
 * give Intl.RelativeTimeFormat (negative for the past, rounded toward zero, so
 * 59 minutes stays 59 minutes) and `wait`, the milliseconds until the words
 * change. Under 10 seconds it is `{ amount: 0, unit: "second" }`, which reads
 * "now".
 */
export function distance(value, now) {
  const t = toTime(value);
  const n = toTime(now);
  if (t === null || n === null) return null;
  const diff = t - n;
  const abs = Math.abs(diff);
  if (abs < 10 * SECOND) {
    // It is "now" until the gap reaches 10 seconds, either way.
    return { amount: 0, unit: "second", wait: 10 * SECOND - abs };
  }
  const [unit, length] = UNITS.find(([, ms]) => abs >= ms) ?? UNITS.at(-1);
  const whole = Math.floor(abs / length);
  const into = abs - whole * length;
  // In the past the number grows when the next unit is reached; in the future
  // it falls when the gap drops under the one before.
  const wait = diff < 0 ? length - into : into + 1;
  return { amount: diff < 0 ? -whole : whole, unit, wait };
}

/**
 * The words ("3 minutes ago", "tomorrow") and when to write them again.
 * `length` is "long", "short" or "narrow"; `numeric` is "auto" (says
 * "yesterday") or "always" (says "1 day ago").
 */
export function relativeTime(
  value,
  now,
  { locale, length = "long", numeric = "auto" } = {},
) {
  const d = distance(value, now);
  if (!d) return null;
  let rtf;
  try {
    rtf = new Intl.RelativeTimeFormat(locale, { style: length, numeric });
  } catch {
    rtf = new Intl.RelativeTimeFormat(undefined, { style: "long", numeric });
  }
  // Never wait less than a second (it would repaint all the time), nor more
  // than a timer can hold.
  const wait = Math.min(Math.max(Math.ceil(d.wait), 1000), 2 ** 31 - 1);
  return { text: rtf.format(d.amount, d.unit), wait };
}
