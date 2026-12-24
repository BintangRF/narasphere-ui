import { forwardRef } from "react";
import { cn } from "../../lib/cn";

const has = (node) => node != null && node !== false && node !== "";

/**
 * Divider: a thin line between groups of content, horizontal or vertical.
 * `label` puts a short text in the middle of a horizontal one ("or").
 * `className` lands on the root.
 *
 * A vertical divider is as tall as its row (it stretches inside a flex or grid
 * row) and ignores `label`.
 *
 * State attributes (on root): data-orientation.
 */
const Divider = /* @__PURE__ */ forwardRef(function Divider(
  { orientation = "horizontal", label, className = "", ...props },
  ref,
) {
  const vertical = orientation === "vertical";
  const direction = vertical ? "vertical" : "horizontal";

  if (vertical || !has(label)) {
    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={direction}
        data-orientation={direction}
        className={cn(
          "box-border m-0 shrink-0 border-solid border-(--ui-border-subtle)",
          vertical ? "min-h-4 self-stretch border-l" : "w-full border-t",
          className,
        )}
        {...props}
      />
    );
  }

  const line = "h-0 flex-1 border-t border-solid border-(--ui-border-subtle)";
  return (
    <div
      ref={ref}
      role="separator"
      aria-orientation="horizontal"
      data-orientation="horizontal"
      className={cn("flex w-full items-center gap-3", className)}
      {...props}
    >
      <span aria-hidden="true" className={line} />
      <span className="max-sm:text-xs text-(--ui-fg-muted) sm:text-sm">
        {label}
      </span>
      <span aria-hidden="true" className={line} />
    </div>
  );
});

export default Divider;
