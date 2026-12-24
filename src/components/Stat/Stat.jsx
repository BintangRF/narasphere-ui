import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import { toneClass } from "../../lib/tone";
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "../../lib/icons";
import { trendInfo } from "./trend";

const arrows = { up: ArrowUpIcon, down: ArrowDownIcon, flat: MinusIcon };

/**
 * Stat: one number that matters, with a label and, if you give them, a change
 * and a hint ("vs last month"). `className` lands on the root.
 *
 * `change` is the text or number next to the arrow. Its direction comes from
 * the sign ("+12%", "-4%", 3, -3) or from `trend` ("up", "down", "flat"), which
 * wins. Up is green and down is red; `trendTone` changes that when a fall is
 * good news (`trendTone="success"`). `icon` is a small picture in a tinted
 * square, in the brand color. `chart` is a small chart (a `Sparkline`) that
 * sits at the end of the row with the value; nothing is shown unless you set it.
 *
 * State attributes (on the change): data-trend.
 */
const Stat = /* @__PURE__ */ forwardRef(function Stat(
  {
    label,
    value,
    change,
    trend,
    trendTone,
    hint,
    icon,
    chart,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const hasChange = change !== undefined && change !== null && change !== "";
  const info = trendInfo(change, trend, trendTone);
  const Arrow = arrows[info.direction];

  return (
    <div
      ref={ref}
      className={cn(
        "box-border min-w-0 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) p-5 shadow-sm",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="m-0 min-w-0 font-medium wrap-anywhere text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
          {label}
        </p>
        {icon && (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center rounded-[0.5rem] bg-(--ui-primary-soft) p-2 text-(--ui-fg)"
          >
            {icon}
          </span>
        )}
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="m-0 min-w-0 font-semibold tabular-nums wrap-anywhere text-(--ui-fg) max-sm:text-xl sm:text-3xl">
          {value}
        </p>
        {chart}
      </div>
      {(hasChange || hint) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 max-sm:text-xs sm:text-sm">
          {hasChange && (
            <span
              data-trend={info.direction}
              className={cn(
                "inline-flex items-center gap-1 font-medium text-[color-mix(in_oklab,var(--ui-status)_70%,var(--ui-fg))]",
                toneClass[info.tone],
              )}
            >
              <Arrow className="size-3.5 shrink-0" />
              {change}
            </span>
          )}
          {hint && <span className="text-(--ui-fg-muted)">{hint}</span>}
        </div>
      )}
    </div>
  );
});

export default Stat;
