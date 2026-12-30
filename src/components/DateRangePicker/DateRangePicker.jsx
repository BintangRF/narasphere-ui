import { forwardRef, useState } from "react";
import Calendar from "../Calendar/Calendar";
import PickerShell from "../DatePicker/PickerShell";
import { useControllableState } from "../../lib/hooks";
import { formatDate, toISODate } from "../../lib/date";
import { CalendarIcon } from "../../lib/icons";
import {
  fitsLimits,
  resolvePreset,
  sameRange,
} from "../../lib/dateRangePresets";
import { cn } from "../../lib/cn";
import { useLabels, useLocale } from "../../lib/labels";

/**
 * Pick a start and end date. Value is { from: Date | null, to: Date | null } (or null).
 * onChange fires once both dates are picked (or when cleared). Picking only a
 * start date and closing the calendar keeps the previous range.
 * Value-based → use with React Hook Form's <Controller>.
 *
 * `presets` ([{ label, range }]) adds quick ranges next to the calendar, one
 * click each. A `range` is `{ from, to }` or a function of today's date; the
 * ready-made list is `dateRangePresets`. A preset outside `min` / `max` is
 * disabled. `presetsLabel` names the group. Nothing is shown without `presets`.
 * The ready-made presets have a `labelKey` ("today", "last7Days"...), so
 * <LabelsProvider> can rename them: `DateRangePicker: { today: "Hari ini" }`.
 *
 * State attributes: `data-open` (frame, control),
 * `data-invalid` / `data-disabled` (root, frame, control), `data-placeholder`
 * (value), `data-selected` / `data-today` / `data-outside` / `data-disabled` /
 * `data-range-start` / `data-range-end` / `data-in-range` (day), and
 * `data-range-start` / `data-range-end` / `data-in-range` (cell).
 */
const DateRangePicker = /* @__PURE__ */ forwardRef(function DateRangePicker(
  {
    value,
    defaultValue = null,
    onChange,
    name,
    placeholder,
    clearable = true,
    format,
    locale: localeProp,
    weekStartsOn = 1,
    yearRange,
    min,
    max,
    isDateDisabled,
    presets,
    presetsLabel,

    ...props
  },
  ref,
) {
  const [range, setRange] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const locale = useLocale(localeProp, "en-US");
  const t = useLabels(
    "DateRangePicker",
    {
      placeholder: "Select date range",
      popoverLabel: "Choose date range",
      clearLabel: "Clear",
      presetsLabel: "Quick ranges",
    },
    { placeholder, presetsLabel },
  );
  // Start date picked, end date not yet: shown in the calendar only.
  const [draft, setDraft] = useState(null);
  const fmt = (d) => (d ? (format ? format(d) : formatDate(d, locale)) : "");
  const display = range?.from
    ? `${fmt(range.from)} – ${range.to ? fmt(range.to) : "…"}`
    : "";

  const quick = Array.isArray(presets)
    ? presets
        .map((preset) => ({ preset, resolved: resolvePreset(preset) }))
        .filter((q) => q.resolved)
    : [];

  return (
    <PickerShell
      ref={ref}
      icon={<CalendarIcon />}
      display={display}
      placeholder={t.placeholder}
      clearLabel={t.clearLabel}
      clearable={clearable}
      onClear={() => {
        setDraft(null);
        setRange(null);
      }}
      onOpenChange={(open) => !open && setDraft(null)}
      popoverLabel={t.popoverLabel}

      hidden={
        name && (
          <>
            <input
              type="hidden"
              name={`${name}.from`}
              value={toISODate(range?.from)}
            />
            <input
              type="hidden"
              name={`${name}.to`}
              value={toISODate(range?.to)}
            />
          </>
        )
      }
      {...props}
    >
      {(close) => {
        const calendar = (
          <Calendar
            mode="range"
            selected={draft ?? range}
            onSelect={(r) => {
              if (r.from && r.to) {
                setDraft(null);
                setRange(r);
                close();
              } else {
                setDraft(r);
              }
            }}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            locale={locale}
            weekStartsOn={weekStartsOn}
            yearRange={yearRange}
            autoFocus={quick.length === 0}
          />
        );
        if (quick.length === 0) return calendar;
        return (
          <div className="max-sm:flex max-sm:flex-col sm:flex sm:flex-row">
            <div
              role="group"
              aria-label={t.presetsLabel}
              className="m-0 border-(--ui-border-subtle) p-2 max-sm:flex max-sm:flex-row max-sm:flex-wrap max-sm:gap-1 max-sm:border-b sm:flex sm:w-40 sm:flex-col sm:gap-0.5 sm:border-r"
            >
              {quick.map(({ preset, resolved }, i) => {
                const fits = fitsLimits(resolved, min, max);
                const on = sameRange(resolved, range);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={!fits}
                    aria-pressed={on}
                    data-selected={on ? "" : undefined}
                    onClick={() => {
                      setDraft(null);
                      setRange(resolved);
                      close();
                    }}
                    className={cn(
                      "m-0 box-border cursor-pointer rounded-[0.375rem] border-0 px-2 py-1.5 text-left font-[inherit] transition-colors outline-hidden max-sm:text-xs sm:text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50",
                      on
                        ? "bg-(--ui-primary) text-(--ui-primary-fg)"
                        : "bg-transparent text-(--ui-fg) hover:bg-(--ui-bg-muted) disabled:hover:bg-transparent",
                    )}
                  >
                    {t[preset.labelKey] ?? preset.label}
                  </button>
                );
              })}
            </div>
            {calendar}
          </div>
        );
      }}
    </PickerShell>
  );
});

export default DateRangePicker;
