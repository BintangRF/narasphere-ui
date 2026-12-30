import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { ChevronRightIcon } from "../../lib/icons";
import { accent } from "../../lib/accent";
import { useLabels } from "../../lib/labels";

const linkClass =
  "m-0 cursor-pointer rounded-[0.25rem] border-0 bg-transparent p-0 font-[inherit] text-(--ui-fg-muted) no-underline transition-colors hover:text-(--ui-fg) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)";

/**
 * Breadcrumb: the path to the current page, as a list of links.
 * `className` lands on the <nav>.
 *
 * items: [{ label, href?, onClick? }]. The last item is the current page: it is
 * plain text with aria-current="page", whatever else it has. An earlier item
 * with an `href` is a link, with only an `onClick` a button, with neither plain
 * text. `label` can be any node, so a router link works:
 * `{ label: <Link to="/docs">Docs</Link> }` (style that one yourself).
 *
 * `label` is the accessible name of the navigation ("Breadcrumb" by default).
 * `separator` is what sits between the items (a chevron by default).
 *
 */
const Breadcrumb = /* @__PURE__ */ forwardRef(function Breadcrumb(
  {
    items = [],
    label,
    separator = <ChevronRightIcon />,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels("Breadcrumb", { label: "Breadcrumb" }, { label });
  return (
    <nav
      ref={ref}
      aria-label={t.label}
      className={cn("min-w-0", className)}
      {...accent(color, style)}
      {...props}
    >
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-1.5 gap-y-1 p-0 max-sm:text-xs sm:text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="m-0 inline-flex items-center gap-1.5">
              {last ? (
                <span
                  aria-current="page"
                  className="font-medium wrap-anywhere text-(--ui-fg)"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  className={cn(linkClass, "wrap-anywhere")}
                >
                  {item.label}
                </a>
              ) : item.onClick ? (
                <button
                  type="button"
                  onClick={item.onClick}
                  className={cn(linkClass, "wrap-anywhere")}
                >
                  {item.label}
                </button>
              ) : (
                <span className="wrap-anywhere text-(--ui-fg-muted)">
                  {item.label}
                </span>
              )}
              {!last && (
                <span
                  aria-hidden="true"
                  className="inline-flex text-(--ui-fg-subtle) [&>svg]:size-4"
                >
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

export default Breadcrumb;
