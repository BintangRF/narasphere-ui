import { forwardRef } from "react";
import SelectBase from "../SelectDropdown/SelectBase";
import { useLabels } from "../../lib/labels";

/**
 * Dropdown with a search box. Filters locally, or pass `onSearch` +
 * `loading` to fetch options from an API.
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: `data-open`, `data-invalid`,
 * `data-disabled`, `data-selected` / `data-active` / `data-disabled` (option),
 * `data-checked` (box), `data-loading` (empty). See SelectBase.
 */
const SearchSelect = /* @__PURE__ */ forwardRef(function SearchSelect(
  { placeholder, ...props },
  ref,
) {
  const t = useLabels(
    "SearchSelect",
    { placeholder: "Search…" },
    { placeholder },
  );
  return (
    <SelectBase
      ref={ref}
      placeholder={t.placeholder}
      {...props}
      searchable
      multiple={false}
    />
  );
});

export default SearchSelect;
