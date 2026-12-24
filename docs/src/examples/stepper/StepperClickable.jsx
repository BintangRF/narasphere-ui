import { useState } from "react";
import { Button, Stepper } from "narasphere-ui";

const steps = [
  { label: "Cart" },
  { label: "Shipping" },
  { label: "Payment" },
  { label: "Done" },
];

// onStepClick makes the steps before the current one buttons.
export default function StepperClickable() {
  const [current, setCurrent] = useState(2);

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Stepper steps={steps} current={current} onStepClick={setCurrent} />
      <div>
        <Button
          disabled={current >= steps.length - 1}
          onClick={() => setCurrent((c) => c + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
