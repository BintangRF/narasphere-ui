import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { SpinnerIcon } from "../../lib/icons";
import { statusStyle } from "../../lib/tone";
import { useLabels } from "../../lib/labels";

// The wrapper has the size and the icon fills it, so `size-*` in `className`
// resizes the spinner.
const sizing = "max-sm:size-5 sm:size-6";

/**
 * Spinner: shows that something is loading. It uses the brand color, or the
 * variable `--ui-status` when something sets it (the same variable Alert,
 * Badge and Progress use), and `color` sets it to any CSS color.
 * `className` lands on the wrapper, which is the spinner itself: `size-8` makes
 * it bigger.
 *
 * `label` is the accessible name, announced as a status ("Loading" by
 * default). Pass `label={null}` when the text next to the spinner already says
 * it: the spinner is then hidden from screen readers.
 *
 */
const Spinner = /* @__PURE__ */ forwardRef(function Spinner(
  {
    label: labelProp,
    color,
    className = "",

    style,
    ...props
  },
  ref,
) {
  const { label } = useLabels(
    "Spinner",
    { label: "Loading" },
    { label: labelProp },
  );
  return (
    <span
      ref={ref}
      style={statusStyle(color, style)}
      {...(label
        ? { role: "status", "aria-label": label }
        : { "aria-hidden": true })}
      className={cn(
        "inline-flex shrink-0 text-(--ui-status,var(--ui-primary))",
        sizing,
        className,
      )}
      {...props}
    >
      <SpinnerIcon className="size-full" />
    </span>
  );
});

export default Spinner;
