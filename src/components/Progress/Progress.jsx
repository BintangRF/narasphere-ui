import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";
import { statusStyle, toneClass } from "../../lib/tone";
import { percent } from "./percent";
import { thresholdVariant } from "./threshold";

// The bar is a max-sm: / sm: pair on purpose (see DEVELOPMENT.md, Sizes).
const tracks = "max-sm:h-2 sm:h-2";

const has = (node) => node != null && node !== false && node !== "";

/**
 * Progress: how far something has got, as a bar. Without a `value` (or with
 * one that is not a number) the bar is indeterminate and slides back and forth
 * (it stands still with reduced motion).
 * `className` lands on the bar (the track), so `h-4` makes it thicker.
 * `wrapperClassName` lands on the root: the text row and the bar together.
 *
 * `thresholds` colors the bar by how far it has got: [{ at: 0, variant:
 * "danger" }, { at: 50, variant: "warning" }, { at: 80, variant: "success" }]
 * (the step with the highest `at` not above the value in percent wins, and
 * `variant` is used below the first one or without a value).
 *
 * `max` is the value that fills the bar (100 by default). `label` and
 * `showValue` add a text row above the bar (nothing is shown unless you set
 * one). `variant` picks the color (an unknown one falls back to "primary"),
 * `color` sets any CSS color. The color is the variable `--ui-status` on the
 * root, the same one Alert and Toast use. Without a visible `label`, give the
 * bar a name with `aria-label`.
 *
 * `shape="circle"` draws a ring instead of a bar: `className` is then the size
 * of the ring (`size-32`; `[&_circle]:stroke-[5]` makes it thinner), `showValue`
 * writes the percent in the middle and `label` goes under it. An indeterminate
 * ring turns.
 *
 * State attributes (on root): data-variant, data-indeterminate.
 */
const Progress = /* @__PURE__ */ forwardRef(function Progress(
  {
    value,
    max = 100,
    label,
    showValue = false,
    variant = "primary",
    thresholds,
    shape = "bar",
    color,
    className = "",
    wrapperClassName,
    style,
    "aria-label": ariaLabel,
    ...props
  },
  ref,
) {
  const labelId = useId();
  const share = percent(value, max);
  const indeterminate = share === null;
  const picked = thresholdVariant(thresholds, share, variant);
  const tone = toneClass[picked] ? picked : "primary";
  const showText = showValue && !indeterminate;

  if (shape === "circle") {
    const R = 40;
    const C = 2 * Math.PI * R;
    return (
      <div
        ref={ref}
        data-variant={tone}
        data-indeterminate={indeterminate ? "" : undefined}
        style={statusStyle(color, style)}
        className={cn(
          "inline-flex flex-col items-center gap-1.5",
          toneClass[tone],
          wrapperClassName,
        )}
        {...props}
      >
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={indeterminate ? undefined : max}
          aria-valuenow={
            indeterminate ? undefined : Math.min(Math.max(value, 0), max)
          }
          aria-labelledby={has(label) && !ariaLabel ? labelId : undefined}
          aria-label={ariaLabel}
          className={cn(
            "relative box-border shrink-0 max-sm:size-20 sm:size-24",
            className,
          )}
        >
          <svg
            viewBox="0 0 100 100"
            aria-hidden="true"
            className={cn(
              "size-full -rotate-90",
              indeterminate && "motion-safe:animate-spin",
            )}
          >
            <circle
              cx="50"
              cy="50"
              r={R}
              className="fill-none stroke-(--ui-bg-strong) stroke-[8]"
            />
            <circle
              cx="50"
              cy="50"
              r={R}
              strokeDasharray={C}
              strokeDashoffset={C * (1 - (indeterminate ? 0.25 : share / 100))}
              className={cn(
                "fill-none stroke-(--ui-status) stroke-[8] [stroke-linecap:round] transition-[stroke-dashoffset] duration-300",
                share === 0 && "opacity-0",
              )}
            />
          </svg>
          {showText && (
            <span className="absolute inset-0 flex items-center justify-center font-semibold tabular-nums text-(--ui-fg) max-sm:text-sm sm:text-base">
              {share}%
            </span>
          )}
        </div>
        {has(label) && (
          <span
            id={labelId}
            className="font-medium wrap-anywhere text-(--ui-fg-label) max-sm:text-xs sm:text-sm"
          >
            {label}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-variant={tone}
      data-indeterminate={indeterminate ? "" : undefined}
      style={statusStyle(color, style)}
      className={cn(
        "flex w-full flex-col gap-1.5",
        toneClass[tone],
        wrapperClassName,
      )}
      {...props}
    >
      {(has(label) || showText) && (
        <div className="flex items-center justify-between gap-3 max-sm:text-xs sm:text-sm">
          {has(label) && (
            <span
              id={labelId}
              className="min-w-0 font-medium wrap-anywhere text-(--ui-fg-label)"
            >
              {label}
            </span>
          )}
          {showText && (
            <span className="ml-auto text-(--ui-fg-muted) tabular-nums">
              {share}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={
          indeterminate ? undefined : Math.min(Math.max(value, 0), max)
        }
        aria-labelledby={has(label) && !ariaLabel ? labelId : undefined}
        aria-label={ariaLabel}
        className={cn(
          "box-border w-full overflow-hidden rounded-full bg-(--ui-bg-strong)",
          tracks,
          className,
        )}
      >
        <div
          style={indeterminate ? undefined : { width: `${share}%` }}
          className={cn(
            "h-full rounded-full bg-(--ui-status)",
            indeterminate
              ? "w-2/5 motion-safe:animate-[ui-progress-slide_1.4s_ease-in-out_infinite]"
              : "transition-[width] duration-300",
          )}
        />
      </div>
    </div>
  );
});

export default Progress;
