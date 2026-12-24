import Checkbox from "../Checkbox";
import { multiSelectCore, withControl } from "./filterDefs.js";

function MultiSelectControl({ id, value, onChange, label, column }) {
  const chosen = Array.isArray(value) ? value : [];
  const options = column.filterOptions ?? [];
  const has = (v) => chosen.some((x) => String(x) === String(v));
  const toggle = (v, on) => {
    const rest = chosen.filter((x) => String(x) !== String(v));
    onChange(on ? [...rest, v] : rest);
  };
  return (
    <fieldset id={id} className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1.5 p-0 font-medium text-(--ui-fg-label) max-sm:text-xs sm:text-sm">
        {label}
      </legend>
      <div className="ui-scroll flex max-h-48 flex-col gap-2 overflow-y-auto py-0.5">
        {options.map((o) => (
          <Checkbox
            key={String(o.value)}
            label={String(o.label ?? o.value)}
            checked={has(o.value)}
            onChange={(e) => toggle(o.value, e.target.checked)}
          />
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Several values for a column: the row matches when its cell is one of the
 * checked options (`filterOptions` on the column). Import it only when a column
 * needs it: `filter: multiSelectFilter`.
 */
export const multiSelectFilter = /* @__PURE__ */ withControl(
  multiSelectCore,
  MultiSelectControl,
);
