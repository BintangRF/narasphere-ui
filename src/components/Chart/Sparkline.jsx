import { forwardRef, useMemo } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { areaPath, linePath, num, sparkPoints, sparkSummary } from "./scale";
import { useLabels, useLocale } from "../../lib/labels";

/**
 * Sparkline: a tiny chart with no axes, for a trend in a table cell or beside
 * a number (`Stat` has a `chart` slot for it). `data` is a list of numbers; a
 * value that is not a number leaves a gap. `type` is "line" (default), "area"
 * (the line with a soft wash under it) or "bar".
 *
 * It is a picture with a text: `label` names it, and without one it reads out
 * where the numbers start and end and their lowest and highest. `min` and
 * `max` fix the range (the data's own by default; bars start at 0). The line
 * is 2px whatever the size; the dot on the last value can be turned off with
 * `endDot={false}`. Color is `--ui-primary`, so `color` changes it.
 * `className` lands on the root: it is the size (`h-8 w-24` by default, so
 * `h-12 w-40` makes it bigger).
 */
const Sparkline = /* @__PURE__ */ forwardRef(function Sparkline(
  {
    data,
    type = "line",
    min,
    max,
    label,
    locale: localeProp,
    endDot = true,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const points = useMemo(
    () => sparkPoints(data, { min, max }),
    [data, min, max],
  );
  const last = [...points].reverse().find(Boolean);
  const locale = useLocale(localeProp);
  const { summary } = useLabels("Sparkline", {});
  const text = label ?? sparkSummary(data, locale, summary);
  const bars = type === "bar";

  let bar = null;
  if (bars) {
    const values = (Array.isArray(data) ? data : []).map(num);
    const real = values.filter((v) => v !== null);
    const hi = num(max) ?? Math.max(0, ...real);
    const lo = num(min) ?? Math.min(0, ...real);
    const span = hi - lo || 1;
    bar = values.map((v) => (v === null ? 0 : ((v - lo) / span) * 100));
  }

  return (
    <span
      ref={ref}
      role="img"
      aria-label={text || undefined}
      className={cn(
        "relative inline-block shrink-0 align-middle max-sm:h-8 max-sm:w-24 sm:h-8 sm:w-24",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {bars ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-end gap-0.5"
        >
          {bar.map((h, i) => (
            <span
              key={i}
              style={{ height: `${Math.max(h, 0)}%` }}
              className="min-w-0 flex-1 rounded-t-[0.125rem] bg-(--ui-primary)"
            />
          ))}
        </span>
      ) : (
        <>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full overflow-visible"
          >
            {type === "area" && (
              <path
                d={areaPath(points)}
                className="fill-(--ui-primary) stroke-none opacity-10"
              />
            )}
            <path
              d={linePath(points)}
              className="fill-none stroke-(--ui-primary) stroke-2 [stroke-linecap:round] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]"
            />
          </svg>
          {endDot && last && (
            <span
              aria-hidden="true"
              style={{ left: `${last.x}%`, top: `${last.y}%` }}
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--ui-primary) ring-2 ring-(--ui-bg)"
            />
          )}
        </>
      )}
    </span>
  );
});

export default Sparkline;
