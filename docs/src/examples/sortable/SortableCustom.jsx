import { useState } from "react";
import { Badge, Sortable } from "narasphere-ui";

export default function SortableCustom() {
  const [columns, setColumns] = useState([
    { id: "no", name: "Invoice no.", required: true },
    { id: "date", name: "Date", required: false },
    { id: "customer", name: "Customer", required: true },
    { id: "total", name: "Total", required: true },
  ]);

  return (
    <div className="max-w-sm">
      <Sortable
        items={columns}
        onChange={setColumns}
        getLabel={(c) => c.name}
        renderItem={(c, { index }) => (
          <div className="flex items-center justify-between gap-2">
            <span>
              {index + 1}. {c.name}
            </span>
            {c.required && <Badge variant="primary">Required</Badge>}
          </div>
        )}
      />
    </div>
  );
}
