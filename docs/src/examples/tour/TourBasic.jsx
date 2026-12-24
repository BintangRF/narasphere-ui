import { useState } from "react";
import { Badge, Button, Tour } from "narasphere-ui";

/** @type {import("narasphere-ui").TourStep[]} */
const steps = [
  {
    title: "Welcome to orders",
    content: "A short walk through the three things you will use most.",
  },
  {
    target: "#tour-new",
    title: "Create an order",
    content: "Start here. The form remembers the last customer you used.",
  },
  {
    target: "#tour-filter",
    title: "Find an order",
    content: "Filter by status or date.",
    placement: "right",
  },
  {
    target: "#tour-status",
    title: "Status",
    content: "Orders that need you are marked here.",
    placement: "top",
  },
];

export default function TourBasic() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button id="tour-new">New order</Button>
        <Button id="tour-filter" variant="outline">
          Filter
        </Button>
        <span id="tour-status">
          <Badge variant="warning" dot>
            3 waiting
          </Badge>
        </span>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Start the tour
      </Button>
      {done && <p className="m-0 text-sm">You finished the tour.</p>}
      <Tour
        steps={steps}
        open={open}
        onOpenChange={setOpen}
        onFinish={() => setDone(true)}
      />
    </div>
  );
}
