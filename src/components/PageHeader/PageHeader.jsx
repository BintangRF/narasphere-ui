import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import Breadcrumb from "../Breadcrumb/Breadcrumb";

const levels = [1, 2, 3, 4, 5, 6];

/**
 * PageHeader: the top of a page: breadcrumb, title, description and the
 * buttons of the page. `className` lands on the <header>.
 *
 * `breadcrumbs` are the items of a Breadcrumb (see its page), shown above the
 * title. `actions` is any node, usually Buttons, on the right of the title (on
 * a phone below it). `level` is the heading level of the title, 1 by default:
 * use 2 when the page already has an h1. Nothing is shown for a part you do
 * not give.
 */
const PageHeader = /* @__PURE__ */ forwardRef(function PageHeader(
  {
    title,
    description,
    breadcrumbs,
    actions,
    level = 1,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const Heading = `h${levels.includes(level) ? level : 1}`;
  const hasTitle = title != null && title !== false && title !== "";

  return (
    <header
      ref={ref}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...accent(color, style)}
      {...props}
    >
      {Array.isArray(breadcrumbs) && breadcrumbs.length > 0 && (
        <Breadcrumb items={breadcrumbs} />
      )}
      {(hasTitle || description || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1">
            {hasTitle && (
              <Heading className="m-0 border-0 p-0 leading-tight font-semibold wrap-anywhere text-(--ui-fg) max-sm:text-lg sm:text-2xl">
                {title}
              </Heading>
            )}
            {description && (
              <p
                className={cn(
                  "m-0 wrap-anywhere text-(--ui-fg-muted) max-sm:text-xs sm:text-sm",
                  hasTitle && "mt-1",
                )}
              >
                {description}
              </p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
      )}
    </header>
  );
});

export default PageHeader;
