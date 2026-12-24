/** Pure helpers behind Carousel (no React, tested in Node). */

/** Keep an index inside 0..count-1 (0 for an empty or bad count). */
export function clampIndex(index, count) {
  if (!(count > 0) || typeof index !== "number" || Number.isNaN(index))
    return 0;
  return Math.min(count - 1, Math.max(0, Math.round(index)));
}

/**
 * How many slides show at once. `spec` is a number, or an object by screen
 * width: { base, sm, lg } (`sm` from 40rem, `lg` from 64rem; a size that is not
 * given takes the next smaller one). `wide` says which widths are reached:
 * { sm: boolean, lg: boolean }. The result is a whole number between 1 and the
 * number of slides.
 */
export function resolvePerView(spec, wide = {}, count = Infinity) {
  let n = 1;
  if (typeof spec === "number") n = spec;
  else if (spec && typeof spec === "object") {
    n = spec.base ?? 1;
    if (wide.sm && spec.sm !== undefined) n = spec.sm;
    if (wide.lg && spec.lg !== undefined) n = spec.lg;
  }
  if (typeof n !== "number" || Number.isNaN(n)) n = 1;
  return Math.max(1, Math.min(Math.floor(n), count > 0 ? count : 1));
}

/** The last slide a carousel can start on: the ones after it would show a gap. */
export function maxIndex(count, perView) {
  return Math.max(0, count - Math.max(1, perView));
}

/**
 * Which slide is at the left edge, from how far the track has scrolled and
 * where each slide starts: the nearest start, never past `max`.
 * `scrollLeft` is negative in a right-to-left page, hence the abs.
 */
export function nearestIndex(offsets, scrollLeft, max = Infinity) {
  if (!offsets.length) return 0;
  const at = Math.abs(scrollLeft);
  let best = 0;
  let gap = Infinity;
  offsets.forEach((o, i) => {
    const d = Math.abs(Math.abs(o) - at);
    if (d < gap) {
      gap = d;
      best = i;
    }
  });
  return Math.min(best, Math.max(0, max));
}

/**
 * The slide after moving `delta` slides from `current` (-1 or 1 with the
 * buttons). With `wrap` going past an end goes to the other end; without it
 * stays put.
 */
export function stepIndex(current, delta, max, wrap) {
  const next = current + delta;
  if (next < 0) return wrap ? max : 0;
  if (next > max) return wrap ? 0 : max;
  return next;
}

/** The index a key moves to, or null when it is not a carousel key. */
export function keyTarget(key, index, max) {
  if (key === "ArrowRight") return clampIndex(index + 1, max + 1);
  if (key === "ArrowLeft") return clampIndex(index - 1, max + 1);
  if (key === "Home") return 0;
  if (key === "End") return Math.max(0, max);
  return null;
}
