/**
 * The variant for a value, from a list of steps: [{ at: 0, variant: "danger" },
 * { at: 50, variant: "warning" }, { at: 80, variant: "success" }]. The step
 * with the highest `at` that is not above `share` (a percentage) wins. Steps
 * can come in any order; one that is not an object with a number `at` is
 * skipped. Returns `fallback` when none applies.
 */
export function thresholdVariant(steps, share, fallback) {
  if (!Array.isArray(steps) || typeof share !== "number" || Number.isNaN(share))
    return fallback;
  let best = null;
  for (const step of steps) {
    if (!step || typeof step !== "object") continue;
    if (typeof step.at !== "number" || Number.isNaN(step.at)) continue;
    if (step.at <= share && (best === null || step.at >= best.at)) best = step;
  }
  return best ? best.variant : fallback;
}
