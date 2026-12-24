import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { hasValue } from "./value";

// Plain string literals, so Tailwind finds them. The columns start at the
// small breakpoint: on a phone every list is one column. Each count is a
// max-sm:/sm: pair, not a base class plus an sm: one: if the app has its own
// copy of the base class, it would beat the sm: class.
const columnClass = {
  1: "grid-cols-1",
  2: "max-sm:grid-cols-1 sm:grid-cols-2",
  3: "max-sm:grid-cols-1 sm:grid-cols-3",
  4: "max-sm:grid-cols-1 sm:grid-cols-4",
};

/**
 * DescriptionList: label and value pairs, for the detail page of a record
 * (a customer, an order, an invoice). `className` lands on the <dl>.
 *
 * items: [{ label, value }]. A value that is empty (nothing, null, "" or
 * false) shows `emptyText` ("—" by default) so a missing value does not leave
 * a hole; `0` is a value. `columns` is 1 (default), 2, 3 or 4 from the small
 * screen up, and one column on a phone. By default the label is above the
 * value; `inline` puts it on the left from the small screen up.
 */
const DescriptionList = /* @__PURE__ */ forwardRef(function DescriptionList(
  {
    items = [],
    columns = 1,
    inline = false,
    emptyText = "\u2014",
    className = "",
    ...props
  },
  ref,
) {
  return (
    <dl
      ref={ref}
      className={cn(
        "m-0 grid min-w-0 gap-x-8 gap-y-4",
        columnClass[columns] ?? columnClass[1],
        className,
      )}
      {...props}
    >
      {items.map((entry, i) => {
        const filled = hasValue(entry.value);
        return (
          <div
            key={entry.id ?? i}
            data-empty={filled ? undefined : ""}
            className={cn(
              "m-0 min-w-0",
              inline &&
                "sm:grid sm:grid-cols-[minmax(7rem,10rem)_minmax(0,1fr)] sm:gap-4",
            )}
          >
            <dt className="m-0 font-medium wrap-anywhere text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
              {entry.label}
            </dt>
            <dd
              className={cn(
                "m-0 wrap-anywhere max-sm:text-xs sm:text-sm",
                inline ? "max-sm:mt-1" : "mt-1",
                filled ? "text-(--ui-fg)" : "text-(--ui-fg-muted)",
              )}
            >
              {filled ? entry.value : emptyText}
            </dd>
          </div>
        );
      })}
    </dl>
  );
});

export default DescriptionList;
