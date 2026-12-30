import { forwardRef } from "react";
import Calendar from "../Calendar/Calendar";
import PickerShell from "./PickerShell";
import { useControllableState } from "../../lib/hooks";
import { formatDate, toISODate } from "../../lib/date";
import { CalendarIcon } from "../../lib/icons";
import { useLabels, useLocale } from "../../lib/labels";

/**
 * Date picker with a popover calendar. Value is a Date (or null).
 * Value-based → use with React Hook Form's <Controller> and `z.date()`.
 *
 * State attributes: `data-open` (frame, control),
 * `data-invalid` / `data-disabled` (root, frame, control), `data-placeholder`
 * (value), `data-selected` / `data-today` / `data-outside` / `data-disabled`
 * (day).
 */
const DatePicker = /* @__PURE__ */ forwardRef(function DatePicker(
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

    ...props
  },
  ref,
) {
  const [date, setDate] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const locale = useLocale(localeProp, "en-US");
  const t = useLabels(
    "DatePicker",
    {
      placeholder: "Select date",
      popoverLabel: "Choose date",
      clearLabel: "Clear",
    },
    { placeholder },
  );
  const display = date
    ? format
      ? format(date)
      : formatDate(date, locale)
    : "";

  return (
    <PickerShell
      ref={ref}
      icon={<CalendarIcon />}
      display={display}
      placeholder={t.placeholder}
      clearLabel={t.clearLabel}
      clearable={clearable}
      onClear={() => setDate(null)}
      popoverLabel={t.popoverLabel}

      hidden={
        name && <input type="hidden" name={name} value={toISODate(date)} />
      }
      {...props}
    >
      {(close) => (
        <Calendar
          mode="single"
          selected={date}
          onSelect={(d) => {
            setDate(d);
            close();
          }}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          locale={locale}
          weekStartsOn={weekStartsOn}
          yearRange={yearRange}

          autoFocus
        />
      )}
    </PickerShell>
  );
});

export default DatePicker;
