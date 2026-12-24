import { forwardRef } from "react";
import SelectBase from "../SelectDropdown/SelectBase";

/**
 * Select several options, shown as removable chips. Searchable by default.
 * The value is an array. Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: `data-open`, `data-invalid`,
 * `data-disabled`, `data-selected` / `data-active` / `data-disabled` (option),
 * `data-checked` (box), `data-loading` (empty). See SelectBase.
 */
const MultiSelect = /* @__PURE__ */ forwardRef(function MultiSelect(
  { searchable = true, ...props },
  ref,
) {
  return <SelectBase ref={ref} {...props} searchable={searchable} multiple />;
});

export default MultiSelect;
