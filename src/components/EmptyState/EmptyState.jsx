import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";

const has = (node) => node != null && node !== false && node !== "";

/**
 * EmptyState: what to show when a list, a table or a search has nothing in it.
 * `className` lands on the root.
 *
 * The icon, title, description and action only exist when their prop is set.
 *
 */
const EmptyState = /* @__PURE__ */ forwardRef(function EmptyState(
  { icon, title, description, action, className = "", color, style, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "box-border flex w-full flex-col items-center gap-3 px-6 py-10 text-center",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {has(icon) && (
        <div className="mb-1 inline-flex max-sm:size-11 items-center justify-center rounded-full bg-(--ui-bg-subtle) text-(--ui-fg-muted) sm:size-12 max-sm:[&>svg]:size-5 sm:[&>svg]:size-6">
          {icon}
        </div>
      )}
      {has(title) && (
        <h3 className="m-0 max-sm:text-sm font-semibold wrap-anywhere sm:text-base text-(--ui-fg)">
          {title}
        </h3>
      )}
      {has(description) && (
        <p className="m-0 max-w-sm max-sm:text-xs wrap-anywhere sm:text-sm text-(--ui-fg-muted)">
          {description}
        </p>
      )}
      {has(action) && (
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {action}
        </div>
      )}
    </div>
  );
});

export default EmptyState;
