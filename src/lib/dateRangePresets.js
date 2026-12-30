// Quick ranges for DateRangePicker. Pure: no React, no DOM.
import {
  addDays,
  addMonths,
  isSameDay,
  startOfDay,
  startOfMonth,
} from "./date.js";

const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

/**
 * The ready-made list: Today, Yesterday, Last 7 days, Last 30 days, This month,
 * Last month. A `range` is a function of today's date, so a page left open
 * overnight still gives the right days. <LabelsProvider> renames them by
 * `labelKey`; copy the list to extend it.
 */
export const dateRangePresets = [
  { labelKey: "today", label: "Today", range: (t) => ({ from: t, to: t }) },
  {
    labelKey: "yesterday",
    label: "Yesterday",
    range: (t) => ({ from: addDays(t, -1), to: addDays(t, -1) }),
  },
  {
    labelKey: "last7Days",
    label: "Last 7 days",
    range: (t) => ({ from: addDays(t, -6), to: t }),
  },
  {
    labelKey: "last30Days",
    label: "Last 30 days",
    range: (t) => ({ from: addDays(t, -29), to: t }),
  },
  {
    labelKey: "thisMonth",
    label: "This month",
    range: (t) => ({ from: startOfMonth(t), to: endOfMonth(t) }),
  },
  {
    labelKey: "lastMonth",
    label: "Last month",
    range: (t) => {
      const m = addMonths(startOfMonth(t), -1);
      return { from: m, to: endOfMonth(m) };
    },
  },
];

/**
 * The `{ from, to }` of a preset on a given day, or null when it is not usable
 * (no range, a bad date, or the end before the start). A preset's `range` is a
 * `{ from, to }` or a function of today's date.
 */
export function resolvePreset(preset, today = new Date()) {
  if (!preset || typeof preset !== "object") return null;
  const raw =
    typeof preset.range === "function"
      ? preset.range(startOfDay(today))
      : preset.range;
  const ok = (d) => d instanceof Date && !Number.isNaN(d.getTime());
  if (!raw || !ok(raw.from) || !ok(raw.to)) return null;
  const from = startOfDay(raw.from);
  const to = startOfDay(raw.to);
  return from.getTime() <= to.getTime() ? { from, to } : null;
}

/**
 * Whether a resolved range can be chosen under `min` and `max` (both optional).
 * A range that starts before `min` or ends after `max` cannot.
 */
export function fitsLimits(range, min, max) {
  if (!range) return false;
  if (min && range.from.getTime() < startOfDay(min).getTime()) return false;
  if (max && range.to.getTime() > startOfDay(max).getTime()) return false;
  return true;
}

/** Is this the range the picker holds now? */
export const sameRange = (a, b) =>
  Boolean(a?.from && a?.to && b?.from && b?.to) &&
  isSameDay(a.from, b.from) &&
  isSameDay(a.to, b.to);
