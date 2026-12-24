/**
 * How much of star number `index` (0-based) is filled when `shown` stars are
 * lit: 1 for a full star, 0 for an empty one, a fraction for the star in
 * between (4.3 lights four stars and 30% of the fifth).
 */
export function fill(index, shown) {
  const amount = Number.isFinite(shown) ? shown : 0;
  return Math.min(Math.max(amount - index, 0), 1);
}

/** A usable star count: a whole number from 1 up, 5 when it is anything else. */
export function starCount(max) {
  const n = Math.trunc(Number(max));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, 20) : 5;
}
