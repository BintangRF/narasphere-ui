/**
 * Index of the next tab that is not disabled, moving `step` (1 or -1) from
 * `from` and wrapping around. Returns -1 when every tab is disabled.
 * `items` are objects that may have `disabled: true`.
 */
export function nextEnabled(items, from, step) {
  const count = items.length;
  for (let n = 1; n <= count; n++) {
    const index = (((from + step * n) % count) + count) % count;
    if (!items[index]?.disabled) return index;
  }
  return -1;
}

/** Index of the first (`step` 1) or last (`step` -1) enabled tab, or -1. */
export function edgeEnabled(items, step) {
  return nextEnabled(items, step === 1 ? -1 : items.length, step);
}
