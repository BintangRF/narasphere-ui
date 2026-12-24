/** Pure helpers behind Splitter (no React, tested in Node). Sizes are percents. */

/** Keep a size between `min` and `max` (swapped if given the wrong way round). */
export function clampSize(size, min = 10, max = 90) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  const n = typeof size === "number" && !Number.isNaN(size) ? size : 50;
  return Math.min(hi, Math.max(lo, n));
}

/** The size, as a percent of the container, for a pointer at `position`. */
export function sizeFromPointer(position, start, length) {
  if (!(length > 0)) return 50;
  return ((position - start) / length) * 100;
}

/**
 * The size after a key. The arrows along the splitter move it by `step`
 * (`big` with Shift); Home and End go to the limits. Returns null for any
 * other key.
 */
export function sizeFromKey(
  key,
  size,
  { vertical = false, step = 5, big = 10, shift = false, min, max } = {},
) {
  const more = vertical ? "ArrowDown" : "ArrowRight";
  const less = vertical ? "ArrowUp" : "ArrowLeft";
  const by = shift ? big : step;
  if (key === more) return clampSize(size + by, min, max);
  if (key === less) return clampSize(size - by, min, max);
  if (key === "Home") return clampSize(-Infinity, min, max);
  if (key === "End") return clampSize(Infinity, min, max);
  return null;
}
