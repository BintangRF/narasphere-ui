/**
 * Where a step stands: "complete" before the current one, "current" at it,
 * "upcoming" after it. A `current` past the last step completes every step,
 * a negative or missing one leaves them all upcoming.
 */
export function stepStatus(index, current) {
  const at = Number.isFinite(current) ? Math.trunc(current) : 0;
  if (index < at) return "complete";
  if (index === at) return "current";
  return "upcoming";
}
