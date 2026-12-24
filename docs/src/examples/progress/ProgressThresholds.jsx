import { useState } from "react";
import { Button, Progress } from "narasphere-ui";

const steps = [
  { at: 0, variant: "danger" },
  { at: 50, variant: "warning" },
  { at: 80, variant: "success" },
];

export default function ProgressThresholds() {
  const [value, setValue] = useState(30);

  return (
    <div className="grid w-72 gap-3">
      <Progress
        value={value}
        thresholds={steps}
        label="Budget used"
        showValue
      />
      <div className="flex gap-2">
        {[20, 60, 90].map((v) => (
          <Button key={v} variant="outline" onClick={() => setValue(v)}>
            {v}%
          </Button>
        ))}
      </div>
    </div>
  );
}
