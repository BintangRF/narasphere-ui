import { useState } from "react";
import { Button, DropdownMenu } from "narasphere-ui";

const columns = ["Invoice", "Customer", "Due date", "Amount", "Status"];

// A checkbox item is on or off. You keep `checked`, the menu stays open.
export default function DropdownMenuChecks() {
  const [shown, setShown] = useState(["Invoice", "Customer", "Amount"]);
  const toggle = (name) => (on) =>
    setShown((list) => (on ? [...list, name] : list.filter((n) => n !== name)));

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DropdownMenu
        label="Columns"
        items={[
          { type: "label", label: "Columns" },
          ...columns.map((name) => ({
            type: "checkbox",
            label: name,
            checked: shown.includes(name),
            onCheckedChange: toggle(name),
          })),
        ]}
      >
        <Button variant="outline">Columns</Button>
      </DropdownMenu>
      <span>
        Showing: {columns.filter((n) => shown.includes(n)).join(", ") || "none"}
      </span>
    </div>
  );
}
