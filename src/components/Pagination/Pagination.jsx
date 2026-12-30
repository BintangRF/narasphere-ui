import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import { useControllableState } from "../../lib/hooks";
import { ChevronLeftIcon, ChevronRightIcon } from "../../lib/icons";
import Select from "../Select";
import {
  DOTS,
  clampPage,
  pageAfterResize,
  pageRange,
  pagesFor,
  rowRange,
} from "./range";
import { useLabels } from "../../lib/labels";

// The size is a max-sm:/sm: pair on purpose, so a size in className can win.
const item =
  "m-0 box-border inline-flex items-center justify-center rounded-[0.5rem] border border-solid max-sm:px-1.5 sm:px-2 font-[inherit] font-medium tabular-nums transition-colors max-sm:h-8 max-sm:min-w-7 max-sm:text-xs sm:h-9 sm:min-w-9 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)";
const idle =
  "cursor-pointer border-(--ui-border) bg-(--ui-bg) text-(--ui-fg) hover:bg-(--ui-bg-muted) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-(--ui-bg)";
const current =
  "cursor-default border-(--ui-primary) bg-(--ui-primary) text-(--ui-primary-fg) disabled:opacity-50";

const DEFAULTS = {
  getSummary: ({ from, to, total }) => `${from}–${to} / ${total}`,
  pageSizeAriaLabel: "Rows per page",
  label: "Pagination",
  previousLabel: "Previous page",
  nextLabel: "Next page",
  getPageLabel: (n) => `Page ${n}`,
};

/**
 * Pagination: buttons to move between the pages of a list.
 * `className` lands on the <nav>.
 *
 * `pageCount` is the number of pages. Or give `total` (the number of rows) and
 * `pageSize`, and it counts the pages itself. Controlled with `page` +
 * `onChange(page)`, or uncontrolled with `defaultPage` (starts at 1). A page
 * out of range is clamped. `siblings` pages stay on each side of the current
 * one and `boundaries` pages at each end, the rest is "…", so the bar keeps the
 * same width while you click through a long list. With no pages it renders
 * nothing. `disabled` turns every button off (while a page loads, for example).
 *
 * The current page has `aria-current="page"`. The previous and next buttons
 * are disabled at the ends.
 *
 * Both are off until you ask. `pageSizes` ([10, 25, 50]) adds a choice of
 * rows per page: controlled with `pageSize` + `onPageSizeChange(size)`, or
 * uncontrolled with `defaultPageSize` (10). Changing it keeps the first row on
 * screen and calls `onChange` with the page that now holds it. `showSummary`
 * adds "21–30 / 47" (needs `total`).
 *
 * No words are shown on screen. `getSummary({ from, to, total })` writes the
 * summary your way and `pageSizeLabel` puts a text next to the choice. The
 * names for screen readers are `label`, `previousLabel`, `nextLabel`,
 * `pageSizeAriaLabel` and `getPageLabel(page)`. <LabelsProvider> sets all of
 * them for the whole app (key `Pagination`).
 *
 * State attributes: data-disabled on root.
 */
const Pagination = /* @__PURE__ */ forwardRef(function Pagination(
  {
    pageCount,
    total: totalRows,
    pageSize,
    defaultPageSize = 10,
    onPageSizeChange,
    pageSizes,
    hasNextPage,
    showSummary = false,
    getSummary,
    pageSizeLabel,
    pageSizeAriaLabel,
    page,
    defaultPage = 1,
    onChange,
    siblings = 1,
    boundaries = 1,
    disabled = false,
    label,
    previousLabel,
    nextLabel,
    getPageLabel,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const [value, setValue] = useControllableState({
    value: page,
    defaultValue: defaultPage,
    onChange,
  });
  const [size, setSize] = useControllableState({
    value: pageSize,
    defaultValue: defaultPageSize,
    onChange: onPageSizeChange,
  });
  const sizeId = useId();
  const t = useLabels("Pagination", DEFAULTS, {
    getSummary,
    pageSizeLabel,
    pageSizeAriaLabel,
    label,
    previousLabel,
    nextLabel,
    getPageLabel,
  });
  const sizeChoices = Array.isArray(pageSizes)
    ? pageSizes.filter((n) => Number(n) >= 1)
    : [];
  const rows = Number.isFinite(Number(totalRows)) ? Number(totalRows) : null;
  // An API that only says whether there is a next page: no count, no numbers.
  const unknownTotal =
    hasNextPage !== undefined && pageCount === undefined && rows === null;
  const total = unknownTotal
    ? Math.max(1, Math.trunc(Number(value)) || 1) + (hasNextPage ? 1 : 0)
    : Math.max(0, Math.trunc(Number(pageCount ?? pagesFor(rows, size))) || 0);
  if (total < 1) return null;

  const now = clampPage(value, total);
  const go = (next) => {
    const target = clampPage(next, total);
    if (disabled || target === now) return;
    setValue(target);
  };

  const resize = (e) => {
    const next = Number(e.target.value);
    if (disabled || !(next >= 1) || next === Number(size)) return;
    const target = pageAfterResize(now, size, next);
    setSize(next);
    if (target !== now) setValue(target);
  };

  const list = (
    <ul className="m-0 flex list-none flex-wrap items-center p-0 max-sm:gap-0.5 sm:gap-1">
      <li className="m-0">
        <button
          type="button"
          aria-label={t.previousLabel}
          disabled={disabled || now <= 1}
          onClick={() => go(now - 1)}
          className={cn(item, idle)}
        >
          <ChevronLeftIcon />
        </button>
      </li>
      {(unknownTotal ? [now] : pageRange(now, total, siblings, boundaries)).map(
        (entry, i) =>
          entry === DOTS ? (
            <li
              key={`dots-${i}`}
              aria-hidden="true"
              className="m-0 inline-flex items-center justify-center text-(--ui-fg-muted) max-sm:min-w-4 sm:min-w-8"
            >
              …
            </li>
          ) : (
            <li key={entry} className="m-0">
              <button
                type="button"
                aria-label={t.getPageLabel(entry)}
                aria-current={entry === now ? "page" : undefined}
                disabled={disabled}
                onClick={() => go(entry)}
                className={cn(item, entry === now ? current : idle)}
              >
                {entry}
              </button>
            </li>
          ),
      )}
      <li className="m-0">
        <button
          type="button"
          aria-label={t.nextLabel}
          disabled={disabled || now >= total}
          onClick={() => go(now + 1)}
          className={cn(item, idle)}
        >
          <ChevronRightIcon />
        </button>
      </li>
    </ul>
  );

  const withSummary = showSummary && rows !== null;
  const withSizes = sizeChoices.length > 0;

  return (
    <nav
      ref={ref}
      aria-label={t.label}
      data-disabled={disabled ? "" : undefined}
      className={cn("min-w-0", className)}
      {...accent(color, style)}
      {...props}
    >
      {withSummary || withSizes ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {withSummary && (
            <p
              aria-live="polite"
              className="m-0 text-(--ui-fg-muted) tabular-nums max-sm:text-xs sm:text-sm"
            >
              {t.getSummary(rowRange(now, size, rows))}
            </p>
          )}
          {list}
          {withSizes && (
            <div className="flex items-center gap-2">
              {t.pageSizeLabel && (
                <label
                  htmlFor={sizeId}
                  className="text-(--ui-fg-muted) max-sm:text-xs sm:text-sm"
                >
                  {t.pageSizeLabel}
                </label>
              )}
              <Select
                id={sizeId}
                aria-label={t.pageSizeLabel ? undefined : t.pageSizeAriaLabel}
                value={String(size)}
                disabled={disabled}
                onChange={resize}
                options={sizeChoices.map((n) => ({
                  value: String(n),
                  label: String(n),
                }))}
                wrapperClassName="w-auto"
              />
            </div>
          )}
        </div>
      ) : (
        list
      )}
    </nav>
  );
});

export default Pagination;
