import Input from "../Input";
import { dateRangeCore, withControl } from "./filterDefs.js";

function DateRangeControl({ id, value, onChange, label, column, labels }) {
  const range = value ?? {};
  const set = (key, text) => onChange({ ...range, [key]: text });
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0 sm:col-span-2">
      <legend className="mb-1.5 p-0 font-medium text-(--ui-fg-label) max-sm:text-xs sm:text-sm">
        {label}
      </legend>
      <div className="grid grid-cols-2 gap-2">
        <Input
          id={id}
          type="date"
          aria-label={`${label}, ${column.fromLabel ?? labels?.from ?? "from"}`}
          value={range.from ?? ""}
          max={range.to || undefined}
          onChange={(e) => set("from", e.target.value)}
        />
        <Input
          type="date"
          aria-label={`${label}, ${column.toLabel ?? labels?.to ?? "to"}`}
          value={range.to ?? ""}
          min={range.from || undefined}
          onChange={(e) => set("to", e.target.value)}
        />
      </div>
    </fieldset>
  );
}

/**
 * A date range for a column: `{ from, to }` as "YYYY-MM-DD", either may be
 * empty. The cell is a Date or an ISO string. Import it only when a column
 * needs it: `filter: dateRangeFilter`.
 */
export const dateRangeFilter = /* @__PURE__ */ withControl(
  dateRangeCore,
  DateRangeControl,
);
