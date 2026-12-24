import { useState } from "react";
import { Checkbox } from "narasphere-ui";

const items = ["Invoices", "Receipts", "Reports"];

export default function CheckboxIndeterminate() {
  const [checked, setChecked] = useState(["Invoices"]);
  const all = checked.length === items.length;
  const some = checked.length > 0 && !all;

  return (
    <div className="grid gap-3">
      <Checkbox
        label="Select all"
        checked={all}
        indeterminate={some}
        onChange={() => setChecked(all ? [] : items)}
      />
      <div className="grid gap-3 pl-6">
        {items.map((item) => (
          <Checkbox
            key={item}
            label={item}
            checked={checked.includes(item)}
            onChange={(e) =>
              setChecked(
                e.target.checked
                  ? [...checked, item]
                  : checked.filter((c) => c !== item),
              )
            }
          />
        ))}
      </div>
    </div>
  );
}
