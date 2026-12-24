import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { statusStyle, toneClass } from "../../lib/tone";

const places = {
  "top-right": "top-0 right-0 -translate-y-1/2 translate-x-1/2",
  "top-left": "top-0 left-0 -translate-y-1/2 -translate-x-1/2",
  "bottom-right": "right-0 bottom-0 translate-x-1/2 translate-y-1/2",
  "bottom-left": "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
};

// A number over `max` is written "99+". Anything that is not a number (a word,
// an element) is shown as it is.
function shown(content, max) {
  if (typeof content === "number" && Number.isFinite(content)) {
    return content > max ? `${max}+` : String(content);
  }
  return content;
}

/**
 * Indicator: a small dot or number on the corner of another element, like the
 * count on a bell or the dot on an avatar. It wraps what you give it.
 * `className` lands on the mark (the dot or number); `wrapperClassName` on the
 * wrapper around both.
 *
 * `content` is a number (over `max` it reads "99+"), or any text. A count of 0
 * is hidden unless `showZero`. With no `content` it is a dot. `hidden` hides
 * the mark and keeps the wrapper. `label` is read by screen readers after the
 * content ("3" then "unread messages"); a dot says nothing without it.
 *
 * `variant` picks the color (the same as Badge), `color` sets any CSS color
 * for this one. State attributes (on the mark): data-variant, data-placement.
 */
const Indicator = /* @__PURE__ */ forwardRef(function Indicator(
  {
    children,
    content,
    max = 99,
    showZero = false,
    hidden = false,
    variant = "danger",
    placement = "top-right",
    label,
    color,
    className = "",
    wrapperClassName = "",
    style,
    ...props
  },
  ref,
) {
  const tone = toneClass[variant] ? variant : "danger";
  const place = places[placement] ? placement : "top-right";
  const isDot = content === undefined || content === null || content === "";
  const empty = !isDot && content === 0 && !showZero;
  const visible = !hidden && !empty;
  const text = isDot ? null : shown(content, max);

  return (
    <span
      ref={ref}
      style={style}
      className={cn("relative inline-flex align-middle", wrapperClassName)}
      {...props}
    >
      {children}
      {visible && (
        <span
          data-variant={tone}
          data-placement={place}
          style={statusStyle(color)}
          className={cn(
            "pointer-events-none absolute z-1 box-border inline-flex items-center justify-center rounded-full bg-(--ui-status) font-semibold text-(--ui-status-fg,var(--ui-bg)) tabular-nums ring-2 ring-(--ui-bg)",
            toneClass[tone],
            places[place],
            isDot
              ? "max-sm:size-2.5 sm:size-2.5"
              : "px-1 leading-none max-sm:h-4 max-sm:min-w-4 max-sm:text-[0.625rem] sm:h-4 sm:min-w-4 sm:text-[0.625rem]",
            className,
          )}
        >
          {isDot ? null : text}
          {label ? <span className="sr-only"> {label}</span> : null}
        </span>
      )}
    </span>
  );
});

export default Indicator;
