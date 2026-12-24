import { toneClass } from "../../lib/tone.js";

const defaultTone = { up: "success", down: "danger", flat: "neutral" };

/**
 * The direction of a change from its text or number: "+12%" and 3 go up,
 * "-4%" (a hyphen or a real minus sign) and -3 go down, anything else is flat.
 */
export function detectTrend(change) {
  if (typeof change === "number")
    return change > 0 ? "up" : change < 0 ? "down" : "flat";
  if (typeof change !== "string") return "flat";
  const first = change.trim().charAt(0);
  if (first === "+") return "up";
  if (first === "-" || first === "\u2212") return "down";
  return "flat";
}

/**
 * What a Stat shows for its change: the direction ("up", "down" or "flat") and
 * the status tone. `trend` wins over the direction found in `change`. Up is
 * green and down is red unless `tone` says otherwise (a falling churn rate is
 * good news). An unknown trend is flat, an unknown tone falls back to the
 * default of the direction.
 */
export function trendInfo(change, trend, tone) {
  const direction =
    trend === "up" || trend === "down" || trend === "flat"
      ? trend
      : detectTrend(change);
  const known = typeof tone === "string" && Object.hasOwn(toneClass, tone);
  return { direction, tone: known ? tone : defaultTone[direction] };
}
