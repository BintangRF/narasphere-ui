import { useState } from "react";
import { Sortable } from "narasphere-ui";

export default function SortableBasic() {
  const [steps, setSteps] = useState([
    { id: "approve", label: "Manager approval" },
    { id: "finance", label: "Finance check" },
    { id: "legal", label: "Legal review" },
    { id: "ship", label: "Release" },
  ]);

  return (
    <div className="grid max-w-sm gap-3">
      <Sortable items={steps} onChange={setSteps} />
      <span>Order: {steps.map((s) => s.label).join(" > ")}</span>
    </div>
  );
}
