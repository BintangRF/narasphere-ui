import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { statusStyle, toneClass } from "../../lib/tone";

// The text size is a max-sm:/sm: pair on purpose: a plain text-xs here would
// beat a text-sm in className when the app has its own copy of text-xs.
const sizing = "gap-1.5 px-2 py-0.5 max-sm:text-xs sm:text-xs leading-4";

// Text on the tint is the status color mixed toward the page text color, so it
// stays readable on the light theme and on the dark one.
const appearances = {
  soft: "border-transparent bg-(--ui-status)/10 text-[color-mix(in_oklab,var(--ui-status)_70%,var(--ui-fg))]",
  solid:
    "border-transparent bg-(--ui-status) text-(--ui-status-fg,var(--ui-bg))",
  outline:
    "border-(--ui-status)/50 bg-transparent text-[color-mix(in_oklab,var(--ui-status)_70%,var(--ui-fg))]",
};

/**
 * Badge: a short label for a status, a count or a category.
 * `className` lands on the <span>.
 *
 * `variant` picks the color (an unknown one falls back to "neutral"),
 * `appearance` the look (an unknown one falls back to "soft"), `color` sets any
 * CSS color for this badge only. The color is the variable `--ui-status` on the
 * root, the same one Alert and Toast use.
 *
 * State attributes (on root): data-variant, data-appearance.
 */
const Badge = /* @__PURE__ */ forwardRef(function Badge(
  {
    children,
    variant = "neutral",
    appearance = "soft",
    dot = false,
    color,
    className = "",

    style,
    ...props
  },
  ref,
) {
  const tone = toneClass[variant] ? variant : "neutral";
  const look = appearances[appearance] ? appearance : "soft";
  return (
    <span
      ref={ref}
      data-variant={tone}
      data-appearance={look}
      style={statusStyle(color, style)}
      className={cn(
        "box-border inline-flex max-w-full items-center rounded-full border border-solid font-medium wrap-anywhere",
        toneClass[tone],
        appearances[look],
        sizing,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-current"
        />
      )}
      {children}
    </span>
  );
});

export default Badge;
