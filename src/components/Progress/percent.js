/**
 * Share of `max` that `value` fills, as a whole percent from 0 to 100.
 * Returns null when the bar is indeterminate: no value, or a value or max
 * that is not a usable number (a max of 0 or less counts as unusable).
 */
export function percent(value, max = 100) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (typeof max !== "number" || !Number.isFinite(max) || max <= 0) return null;
  const share = (Math.min(Math.max(value, 0), max) / max) * 100;
  return Math.round(share);
}
