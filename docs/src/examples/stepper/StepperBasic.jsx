import { useState } from "react";
import { Button, Stepper } from "narasphere-ui";

const steps = [{ label: "Account" }, { label: "Profile" }, { label: "Review" }];

export default function StepperBasic() {
  const [current, setCurrent] = useState(1);

  return (
    <div className="flex w-full max-w-lg flex-col gap-6">
      <Stepper steps={steps} current={current} />
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={current === 0}
          onClick={() => setCurrent((c) => c - 1)}
        >
          Back
        </Button>
        <Button
          disabled={current === steps.length}
          onClick={() => setCurrent((c) => c + 1)}
        >
          {current === steps.length - 1 ? "Finish" : "Next"}
        </Button>
      </div>
    </div>
  );
}
