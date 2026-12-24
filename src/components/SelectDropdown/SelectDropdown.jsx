import { forwardRef } from "react";
import SelectBase from "./SelectBase";

/**
 * Custom dropdown with icons, descriptions and groups.
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: `data-open`, `data-invalid`,
 * `data-disabled`, `data-selected` / `data-active` / `data-disabled` (option),
 * `data-checked` (box), `data-loading` (empty). See SelectBase.
 */
const SelectDropdown = /* @__PURE__ */ forwardRef(
  function SelectDropdown(props, ref) {
    return <SelectBase ref={ref} {...props} multiple={false} />;
  },
);

export default SelectDropdown;
