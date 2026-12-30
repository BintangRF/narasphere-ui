import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import { nativeOptionClass } from "../../lib/styles";
import {
  addDays,
  addMonths,
  calendarDays,
  compareDay,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  toISODate,
  weekdayNames,
} from "../../lib/date";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "../../lib/icons";
import { useLabels, useLocale } from "../../lib/labels";

/** How many years before / after this year the year list reaches without min / max. */
const YEARS_BACK = 100;
const YEARS_AHEAD = 20;

// A template string, not cn(): a top-level call would stop bundlers from
// dropping this when Calendar is unused.
const captionSelect = `m-0 cursor-pointer appearance-none rounded-[0.375rem] border-0 bg-transparent py-1 pr-6 pl-2 [font-family:inherit] max-sm:text-xs font-semibold sm:text-sm text-(--ui-fg) transition-colors outline-hidden hover:bg-(--ui-bg-subtle) focus-visible:outline-2 focus-visible:outline-(--ui-primary) ${nativeOptionClass}`;

/**
 * Native <select> in the calendar header (month or year) with its own
 * chevron.
 */
function CaptionSelect({ label, value, onChange, children }) {
  return (
    <span className="relative inline-flex min-w-0 items-center">
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className={captionSelect}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-1.5 size-3.5 text-(--ui-fg-subtle)" />
    </span>
  );
}

const DEFAULT_LABELS = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  month: "Month",
  year: "Year",
};

const navButton =
  "m-0 inline-flex max-sm:size-7 cursor-pointer items-center justify-center rounded-[0.375rem] sm:size-8 border-0 bg-transparent text-(--ui-fg-muted) transition-colors hover:bg-(--ui-bg-subtle) hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

/**
 * Month calendar (WAI-ARIA date grid). Used by DatePicker and
 * DateRangePicker, and usable on its own.
 *
 * mode "single": selected = Date | null,           onSelect(Date)
 * mode "range":  selected = { from, to } | null,    onSelect({ from, to })
 *
 * State attributes: `data-selected`,
 * `data-today`, `data-outside` (a day outside the shown month),
 * `data-disabled`, `data-range-start`, `data-range-end`, `data-in-range`
 * (day and cell; the range end includes the hover preview while picking).
 */
/** Two-letter weekday headers, unless that makes two of them equal (id-ID: "Sen", "Sel"). */
function headerNames(names) {
  const two = names.map((n) => n.short.slice(0, 2));
  return new Set(two).size === two.length ? two : names.map((n) => n.short);
}

const Calendar = /* @__PURE__ */ forwardRef(function Calendar(
  {
    mode = "single",
    selected,
    onSelect,
    min,
    max,
    isDateDisabled,
    locale: localeProp,
    labels,
    weekStartsOn = 1,
    yearRange,
    autoFocus = false,
    className,
    color,
  },
  ref,
) {
  const locale = useLocale(localeProp, "en-US");
  const t = useLabels("Calendar", DEFAULT_LABELS, labels);
  const from = mode === "range" ? (selected?.from ?? null) : (selected ?? null);
  const to = mode === "range" ? (selected?.to ?? null) : null;
  const today = new Date();

  // Without a selection, start at today, moved inside min / max so the
  // first view never shows only disabled days, and inside yearRange so the
  // year list does not have to grow to include this year.
  const startDate = () => {
    if (from) return from;
    if (min && compareDay(today, min) < 0) return min;
    if (max && compareDay(today, max) > 0) return max;
    const year = today.getFullYear();
    const [lo, hi] = yearRange ?? [];
    if (lo != null && year < lo) return addMonths(today, (lo - year) * 12);
    if (hi != null && year > hi) return addMonths(today, (hi - year) * 12);
    return today;
  };
  const [month, setMonth] = useState(() => startOfMonth(startDate()));
  const [focused, setFocused] = useState(startDate);
  const [hovered, setHovered] = useState(null);
  const gridRef = useRef(null);
  const focusPending = useRef(autoFocus);

  // Follow a selection changed from outside (another month).
  const fromTime = from ? startOfDay(from).getTime() : null;
  useEffect(() => {
    if (!from || isSameMonth(from, month)) return;
    setMonth(startOfMonth(from));
    setFocused(from);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromTime]);

  useEffect(() => {
    if (!focusPending.current) return;
    focusPending.current = false;
    gridRef.current
      ?.querySelector(`[data-date="${toISODate(focused)}"]`)
      ?.focus();
  });

  const isDisabled = (d) =>
    (min && compareDay(d, min) < 0) ||
    (max && compareDay(d, max) > 0) ||
    Boolean(isDateDisabled?.(d));

  /** Keep keyboard focus inside min / max, like the month buttons. */
  const clampDate = (d) => {
    if (min && compareDay(d, min) < 0) return startOfDay(min);
    if (max && compareDay(d, max) > 0) return startOfDay(max);
    return d;
  };

  function focusDate(target) {
    const d = clampDate(target);
    if (!isSameMonth(d, month)) setMonth(startOfMonth(d));
    setFocused(d);
    focusPending.current = true;
  }

  function select(d) {
    if (isDisabled(d)) return;
    if (!isSameMonth(d, month)) setMonth(startOfMonth(d));
    setFocused(d);
    if (mode === "range") {
      if (!from || to || compareDay(d, from) < 0)
        onSelect?.({ from: d, to: null });
      else onSelect?.({ from, to: d });
    } else {
      onSelect?.(d);
    }
  }

  function handleKeyDown(e, d) {
    const dow = (d.getDay() - weekStartsOn + 7) % 7;
    const moves = {
      ArrowLeft: () => addDays(d, -1),
      ArrowRight: () => addDays(d, 1),
      ArrowUp: () => addDays(d, -7),
      ArrowDown: () => addDays(d, 7),
      Home: () => addDays(d, -dow),
      End: () => addDays(d, 6 - dow),
      PageUp: () => addMonths(d, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(d, e.shiftKey ? 12 : 1),
    };
    if (moves[e.key]) {
      e.preventDefault();
      focusDate(moves[e.key]());
    }
  }

  const rangeEnd =
    to ?? (from && hovered && compareDay(hovered, from) > 0 ? hovered : null);
  const inRange = (d) =>
    mode === "range" &&
    from &&
    rangeEnd &&
    compareDay(d, from) > 0 &&
    compareDay(d, rangeEnd) < 0;
  const isEndpoint = (d) => isSameDay(d, from) || isSameDay(d, to);

  // Month buttons move the keyboard focus target too, so a day in the
  // shown month can always be reached with Tab.
  function showMonth(delta) {
    setMonth(addMonths(month, delta));
    setFocused(clampDate(addMonths(focused, delta)));
  }
  const tabbable = isSameMonth(focused, month) ? focused : month;

  /** Jump to any month / year from the header selects, staying inside min / max. */
  function showMonthOf(year, monthIndex) {
    let target = new Date(year, monthIndex, 1);
    if (min && compareDay(new Date(year, monthIndex + 1, 0), min) < 0)
      target = startOfMonth(min);
    if (max && compareDay(target, max) > 0) target = startOfMonth(max);
    showMonth(
      (target.getFullYear() - month.getFullYear()) * 12 +
        target.getMonth() -
        month.getMonth(),
    );
  }

  const viewYear = month.getFullYear();
  const thisYear = today.getFullYear();
  // Year list: yearRange if given, else the years of min / max, else a
  // default window around this year. min / max always cut it further, and it
  // always contains the shown year (a selection outside the range, or
  // month buttons that moved past it) so the select never has no match.
  let firstYear =
    yearRange?.[0] ?? (min ? min.getFullYear() : thisYear - YEARS_BACK);
  let lastYear =
    yearRange?.[1] ?? (max ? max.getFullYear() : thisYear + YEARS_AHEAD);
  if (min) firstYear = Math.max(firstYear, min.getFullYear());
  if (max) lastYear = Math.min(lastYear, max.getFullYear());
  firstYear = Math.min(firstYear, viewYear);
  lastYear = Math.max(lastYear, viewYear);
  const monthLabels = useMemo(() => {
    const f = new Intl.DateTimeFormat(locale, { month: "long" });
    return Array.from({ length: 12 }, (_, i) => f.format(new Date(2024, i, 1)));
  }, [locale]);
  const yearLabels = useMemo(() => {
    const f = new Intl.DateTimeFormat(locale, { year: "numeric" });
    return Array.from({ length: lastYear - firstYear + 1 }, (_, i) => {
      const y = firstYear + i;
      return { value: y, label: f.format(new Date(y, 0, 1)) };
    });
  }, [locale, firstYear, lastYear]);
  /** A month is unavailable when all of it lies before min or after max. */
  const monthOutOfRange = (i) =>
    Boolean(
      (min && compareDay(new Date(viewYear, i + 1, 0), min) < 0) ||
      (max && compareDay(new Date(viewYear, i, 1), max) > 0),
    );

  const days = calendarDays(month, weekStartsOn);
  const weeks = Array.from({ length: 6 }, (_, i) =>
    days.slice(i * 7, i * 7 + 7),
  );
  const names = weekdayNames(locale, weekStartsOn);
  const headers = headerNames(names);
  const title = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(month);
  const prevDisabled = min && compareDay(addDays(month, -1), min) < 0;
  const nextDisabled = max && compareDay(addMonths(month, 1), max) > 0;
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: "full" });

  return (
    <div
      ref={ref}
      {...accent(color)}
      // Day cells are 2rem on phones and 2.25rem from sm up. On a very narrow
      // screen they shrink so 7 columns always fit.
      className={cn(
        "w-max max-sm:text-xs text-(--ui-fg) select-none sm:text-sm",
        className,
      )}
      onMouseLeave={() => setHovered(null)}
    >
      <div className="mb-2 flex items-center justify-between gap-1">
        <button
          type="button"
          className={navButton}
          aria-label={t.previousMonth}
          disabled={prevDisabled}
          onClick={() => showMonth(-1)}
        >
          <ChevronLeftIcon />
        </button>
        <div className="flex min-w-0 items-center justify-center gap-0.5">
          <span aria-live="polite" className="sr-only">
            {title}
          </span>
          <CaptionSelect
            label={t.month}
            value={month.getMonth()}
            onChange={(e) => showMonthOf(viewYear, Number(e.target.value))}
          >
            {monthLabels.map((name, i) => (
              <option key={i} value={i} disabled={monthOutOfRange(i)}>
                {name}
              </option>
            ))}
          </CaptionSelect>
          <CaptionSelect
            label={t.year}
            value={viewYear}
            onChange={(e) =>
              showMonthOf(Number(e.target.value), month.getMonth())
            }
          >
            {yearLabels.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </CaptionSelect>
        </div>
        <button
          type="button"
          className={navButton}
          aria-label={t.nextMonth}
          disabled={nextDisabled}
          onClick={() => showMonth(1)}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <table
        ref={gridRef}
        role="grid"
        aria-label={title}
        className="m-0 border-collapse"
      >
        <thead>
          <tr>
            {names.map((n, i) => (
              <th
                key={n.long}
                scope="col"
                abbr={n.long}
                className="max-sm:size-[min(2rem,calc((100vw-4rem)/7))] p-0 text-xs font-medium text-(--ui-fg-muted) sm:size-9"
              >
                {headers[i]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((d) => {
                const outside = !isSameMonth(d, month);
                const disabled = isDisabled(d);
                const endpoint = isEndpoint(d);
                const middle = inRange(d);
                const isStart =
                  mode === "range" && isSameDay(d, from) && rangeEnd;
                const isEnd =
                  mode === "range" && rangeEnd && isSameDay(d, rangeEnd);
                // A lone start date (no end yet) is a range start too.
                const rangeAttrs = {
                  "data-range-start":
                    mode === "range" && isSameDay(d, from) ? "" : undefined,
                  "data-range-end": isEnd ? "" : undefined,
                  "data-in-range": middle ? "" : undefined,
                };
                return (
                  <td
                    key={toISODate(d)}
                    {...rangeAttrs}
                    className={cn(
                      "p-0 py-0.5",
                      middle && "bg-(--ui-primary-soft)",
                      isStart && "rounded-l-[0.375rem] bg-(--ui-primary-soft)",
                      isEnd && "rounded-r-[0.375rem] bg-(--ui-primary-soft)",
                    )}
                  >
                    <button
                      type="button"
                      data-date={toISODate(d)}
                      tabIndex={isSameDay(d, tabbable) ? 0 : -1}
                      aria-label={fullDate.format(d)}
                      aria-pressed={endpoint || undefined}
                      aria-current={isSameDay(d, today) ? "date" : undefined}
                      aria-disabled={disabled || undefined}
                      onClick={() => select(d)}
                      onKeyDown={(e) => handleKeyDown(e, d)}
                      onMouseEnter={() => mode === "range" && setHovered(d)}
                      onFocus={() => setFocused(d)}
                      data-selected={endpoint ? "" : undefined}
                      data-today={isSameDay(d, today) ? "" : undefined}
                      data-outside={outside ? "" : undefined}
                      data-disabled={disabled ? "" : undefined}
                      {...rangeAttrs}
                      className={cn(
                        "m-0 flex max-sm:size-[min(2rem,calc((100vw-4rem)/7))] items-center justify-center rounded-[0.375rem] border-0 [font:inherit] tabular-nums transition-colors sm:size-9",
                        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ui-primary)",
                        endpoint
                          ? // Selected date (single) or range start / end: solid primary.
                            "bg-(--ui-primary) font-semibold text-(--ui-primary-fg) shadow-sm hover:bg-(--ui-primary-hover)"
                          : cn(
                              // Only unselected days are transparent, so this never
                              // competes with the primary background above.
                              "bg-transparent",
                              middle || isEnd
                                ? cn(
                                    "font-medium text-(--ui-fg)",
                                    !disabled &&
                                      "hover:ring-2 hover:ring-(--ui-primary)/50 hover:ring-inset",
                                  )
                                : !disabled && "hover:bg-(--ui-bg-subtle)",
                              !middle &&
                                !isEnd &&
                                (outside
                                  ? "text-(--ui-fg-subtle)"
                                  : "text-(--ui-fg)"),
                              // Hover preview of the range end while picking the second date.
                              isEnd && "ring-2 ring-(--ui-primary) ring-inset",
                              isSameDay(d, today) &&
                                "font-semibold underline decoration-(--ui-primary) decoration-2 underline-offset-4",
                            ),
                        // Days before min, after max or rejected by isDateDisabled
                        // keep their normal color and are dimmed with opacity.
                        disabled
                          ? "cursor-not-allowed opacity-40"
                          : "cursor-pointer",
                      )}
                    >
                      {d.getDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});

export default Calendar;
