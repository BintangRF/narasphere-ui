// The math behind Sparkline, BarChart and DonutChart, with no React. Tested in
// scripts/chart-helpers.test.mjs.

/** The most series a chart has: the colors are fixed and never cycled. */
export const MAX_SERIES = 8;

/** The color of series `index` (0 is the first). */
const SERIES_COLORS = [
  "var(--ui-chart-1)",
  "var(--ui-chart-2)",
  "var(--ui-chart-3)",
  "var(--ui-chart-4)",
  "var(--ui-chart-5)",
  "var(--ui-chart-6)",
  "var(--ui-chart-7)",
  "var(--ui-chart-8)",
];
export const seriesColor = (index) =>
  SERIES_COLORS[Math.min(Math.max(Math.trunc(index) || 0, 0), MAX_SERIES - 1)];

/** A finite number, or null. */
export const num = (v) => {
  const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

/**
 * Clean tick values from 0 up to a round number above `max` (steps of 1, 2, 5
 * or 10 times a power of ten), about `count` of them. A max that is not a
 * positive number gives 0 and 1.
 */
export function niceTicks(max, count = 4) {
  const top = Number.isFinite(max) && max > 0 ? max : 1;
  const raw = top / Math.max(1, count);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  const n = Math.max(1, Math.ceil(top / step - 1e-9));
  const ticks = Array.from({ length: n + 1 }, (_, i) =>
    Number((i * step).toFixed(10)),
  );
  return { max: ticks[n], step, ticks };
}

/**
 * A number for an axis: in full under 10,000 and compact (10K, 2.5M) on an
 * axis that reaches it, one style for the whole axis.
 */
export function formatTick(value, axisMax, locale) {
  const compact = axisMax >= 10000;
  return new Intl.NumberFormat(locale, {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 2,
  }).format(value);
}

/** The share of `value` in `max`, in percent, kept between 0 and 100. */
export const share = (value, max) =>
  max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

/**
 * The points of a sparkline in percent of its box: x spreads over the width,
 * y is 8 to 92 so the stroke is never cut. A value that is not a number is a
 * gap (null). All the same value draws a line in the middle.
 */
export function sparkPoints(values, { min, max } = {}) {
  const list = (Array.isArray(values) ? values : []).map(num);
  const real = list.filter((v) => v !== null);
  if (real.length === 0) return [];
  const lo = num(min) ?? Math.min(...real);
  const hi = num(max) ?? Math.max(...real);
  const span = hi - lo;
  const last = Math.max(list.length - 1, 1);
  return list.map((v, i) =>
    v === null
      ? null
      : {
          x: list.length === 1 ? 50 : (i / last) * 100,
          y:
            span > 0
              ? 92 - ((Math.min(Math.max(v, lo), hi) - lo) / span) * 84
              : 50,
        },
  );
}

/** An SVG path through the points; a gap starts a new piece. */
export function linePath(points) {
  let d = "";
  let open = false;
  for (const p of points) {
    if (!p) {
      open = false;
      continue;
    }
    d += `${open ? "L" : "M"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
    open = true;
  }
  return d;
}

/** The same path closed down to the bottom, for the soft area under a line. */
export function areaPath(points) {
  const pieces = [];
  let piece = [];
  for (const p of points) {
    if (p) piece.push(p);
    else if (piece.length) (pieces.push(piece), (piece = []));
  }
  if (piece.length) pieces.push(piece);
  return pieces
    .filter((p) => p.length > 1)
    .map((p) => {
      const line = p
        .map((q, i) => `${i ? "L" : "M"}${q.x.toFixed(2)} ${q.y.toFixed(2)}`)
        .join("");
      return `${line}L${p[p.length - 1].x.toFixed(2)} 100L${p[0].x.toFixed(2)} 100Z`;
    })
    .join("");
}

/**
 * Items for a part-to-whole chart: the ones with a value above 0, and, past
 * `max`, the tail folded into one "Other" so there are never more than `max`.
 */
export function foldOther(items, max, otherLabel = "Other") {
  const list = items.filter((i) => num(i.value) !== null && i.value > 0);
  if (list.length <= max) return list;
  const head = list.slice(0, max - 1);
  const tail = list.slice(max - 1);
  return [
    ...head,
    {
      label: otherLabel,
      value: tail.reduce((sum, i) => sum + i.value, 0),
      other: true,
    },
  ];
}

/**
 * Arcs of a donut: for each item its length and its start, in units of the
 * circumference (so they go straight into stroke-dasharray and
 * stroke-dashoffset), with a gap of `gap` units between neighbors. A single
 * item is a whole ring with no gap.
 */
export function donutArcs(values, circumference, gap) {
  const total = values.reduce((sum, v) => sum + v, 0);
  if (total <= 0) return [];
  let at = 0;
  return values.map((v) => {
    const part = (v / total) * circumference;
    const space = values.length > 1 ? Math.min(gap, part * 0.5) : 0;
    const arc = {
      start: at,
      length: Math.max(part - space, 0),
      percent: (v / total) * 100,
    };
    at += part;
    return arc;
  });
}

const sparkWords = ({ first, last, lowest, highest }) =>
  `${first} to ${last}, lowest ${lowest}, highest ${highest}`;

/** The words that read a sparkline out loud: where it starts and ends. */
export function sparkSummary(values, locale, words = sparkWords) {
  const real = (Array.isArray(values) ? values : [])
    .map(num)
    .filter((v) => v !== null);
  if (real.length === 0) return "";
  const f = (n) => new Intl.NumberFormat(locale).format(n);
  return real.length === 1
    ? f(real[0])
    : words({
        first: f(real[0]),
        last: f(real[real.length - 1]),
        lowest: f(Math.min(...real)),
        highest: f(Math.max(...real)),
      });
}
