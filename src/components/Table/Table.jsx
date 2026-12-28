import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";

// Sizes are max-sm:/sm: pairs on purpose, so a size in className can win.
const cellSize = "px-3 max-sm:py-2 max-sm:text-xs sm:py-2.5 sm:text-sm";
const cellDense = "px-3 max-sm:py-1 max-sm:text-xs sm:py-1 sm:text-sm";
const line =
  "border-x-0 border-t-0 border-b border-solid border-(--ui-border-subtle)";

/**
 * Table: the styled markup of a table, with no behavior. The pieces are the
 * ones of HTML (`Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`,
 * `TableHeader` for a `th`, `TableCell` for a `td`, `TableCaption`), so the
 * semantics (and what a screen reader says) are those of a real table. For
 * sorting, filters and pages, use DataTable, which is built from these.
 *
 * `className` lands on the box around the table (the border, and the part
 * that scrolls: give it `max-h-96` and the header stays while the rows
 * scroll). `tableClassName` lands on the `table`. The other props, and the
 * ref, go to the `table`. A table wider than its box scrolls inside the box,
 * the page never overflows.
 *
 * Each piece takes `className` and the props of its element. `TableRow` has
 * `selected` (a highlighted row); `TableHeader` and `TableCell` have `align`
 * ("start", "center", "end"; "end" for numbers), and `TableHeader` has
 * `sticky` too: it is on by default, and only shows when the box has a height.
 * Both also take `dense`, for less space above and below the text.
 *
 * The rows of the body are striped (`striped={false}` turns that off). The
 * stripe is see-through, so the background of a `col`, a row or a cell that
 * you set still shows.
 *
 * State attributes: data-selected on a row.
 */
const Table = /* @__PURE__ */ forwardRef(function Table(
  {
    className = "",
    tableClassName,
    striped = true,
    color,
    style,
    children,
    ...props
  },
  ref,
) {
  return (
    <div
      className={cn(
        "box-border w-full max-w-full overflow-auto rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg)",
        className,
      )}
      {...accent(color, style)}
    >
      <table
        ref={ref}
        className={cn(
          "m-0 w-full border-separate border-spacing-0 text-left text-(--ui-fg)",
          striped && "[:where(&>tbody>tr:nth-child(even))]:bg-(--ui-fg)/4",
          tableClassName,
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  );
});

const TableHead = /* @__PURE__ */ forwardRef(function TableHead(
  { className = "", ...props },
  ref,
) {
  return <thead ref={ref} className={className} {...props} />;
});

const TableBody = /* @__PURE__ */ forwardRef(function TableBody(
  { className = "", ...props },
  ref,
) {
  return <tbody ref={ref} className={className} {...props} />;
});

const TableFoot = /* @__PURE__ */ forwardRef(function TableFoot(
  { className = "", ...props },
  ref,
) {
  return (
    <tfoot
      ref={ref}
      className={cn("bg-(--ui-bg-subtle) font-medium", className)}
      {...props}
    />
  );
});

const TableRow = /* @__PURE__ */ forwardRef(function TableRow(
  { selected = false, className = "", ...props },
  ref,
) {
  return (
    <tr
      ref={ref}
      aria-selected={selected || undefined}
      data-selected={selected ? "" : undefined}
      className={cn(
        "group/row transition-colors hover:bg-(--ui-fg)/8 data-selected:bg-(--ui-primary-soft) [&:last-child>td]:border-b-0",
        className,
      )}
      {...props}
    />
  );
});

const alignClass = {
  start: "text-left",
  center: "text-center",
  end: "text-right",
};

const TableHeader = /* @__PURE__ */ forwardRef(function TableHeader(
  {
    align = "start",
    sticky = true,
    dense = false,
    className = "",
    scope = "col",
    ...props
  },
  ref,
) {
  return (
    <th
      ref={ref}
      scope={scope}
      className={cn(
        "m-0 bg-(--ui-bg-subtle) align-middle font-semibold whitespace-nowrap text-(--ui-fg-label)",
        dense ? cellDense : cellSize,
        line,
        sticky && "sticky top-0 z-10",
        alignClass[align] ?? alignClass.start,
        className,
      )}
      {...props}
    />
  );
});

const TableCell = /* @__PURE__ */ forwardRef(function TableCell(
  { align = "start", dense = false, className = "", ...props },
  ref,
) {
  return (
    <td
      ref={ref}
      className={cn(
        "m-0 align-middle",
        dense ? cellDense : cellSize,
        line,
        alignClass[align] ?? alignClass.start,
        className,
      )}
      {...props}
    />
  );
});

const TableCaption = /* @__PURE__ */ forwardRef(function TableCaption(
  { className = "", ...props },
  ref,
) {
  return (
    <caption
      ref={ref}
      className={cn(
        "caption-bottom px-3 py-2 text-left text-(--ui-fg-muted) max-sm:text-xs sm:text-sm",
        className,
      )}
      {...props}
    />
  );
});

export {
  Table,
  TableHead,
  TableBody,
  TableFoot,
  TableRow,
  TableHeader,
  TableCell,
  TableCaption,
};
