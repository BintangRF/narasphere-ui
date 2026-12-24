import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";

/**
 * Card with optional header (title + description), body and footer.
 * `className` lands on the outer element.
 *
 */
const Card = /* @__PURE__ */ forwardRef(function Card(
  {
    title,
    description,
    footer,
    children,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "box-border rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) shadow-sm",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {(title || description) && (
        <div className="border-0 border-b border-solid border-(--ui-border-subtle) px-5 py-4">
          {title && (
            <h3 className="m-0 max-sm:text-sm font-semibold wrap-anywhere sm:text-base text-(--ui-fg)">
              {title}
            </h3>
          )}
          {description && (
            <p className="mb-0 mt-1 max-sm:text-xs wrap-anywhere sm:text-sm text-(--ui-fg-muted)">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-4 px-5 py-4">{children}</div>
      {footer && (
        <div className="flex flex-wrap justify-end gap-2 border-0 border-t border-solid border-(--ui-border-subtle) px-5 py-3">
          {footer}
        </div>
      )}
    </div>
  );
});

export default Card;
