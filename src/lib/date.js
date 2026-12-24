// Minimal date helpers (no date library dependency). All work on local dates.

export const startOfDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export function addMonths(d, n) {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(d.getDate(), lastDay));
  return target;
}

export const isSameDay = (a, b) =>
  Boolean(a && b) &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const isSameMonth = (a, b) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/** Negative if a is before b, 0 if same day, positive if after. */
export const compareDay = (a, b) =>
  startOfDay(a).getTime() - startOfDay(b).getTime();

/** 42 days (6 weeks) covering `month`, starting on `weekStartsOn` (0 = Sunday). */
export function calendarDays(month, weekStartsOn = 1) {
  const first = startOfMonth(month);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function weekdayNames(locale, weekStartsOn = 1) {
  const sunday = new Date(2024, 0, 7);
  const short = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(sunday, (i + weekStartsOn) % 7);
    return { short: short.format(d), long: long.format(d) };
  });
}

const pad = (n) => String(n).padStart(2, "0");

/** yyyy-mm-dd (local), used for hidden inputs and data attributes. */
export const toISODate = (d) =>
  d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "";

export function formatDate(d, locale = "en-US") {
  return d
    ? new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(d)
    : "";
}
