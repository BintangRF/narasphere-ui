import { useState } from "react";
import { NumberInput } from "narasphere-ui";

export default function NumberComma() {
  const [weight, setWeight] = useState(1234.5);

  return (
    <div className="grid w-full max-w-xs gap-2">
      <NumberInput
        label="Weight (kg)"
        step={0.1}
        decimalSeparator=","
        value={weight}
        onChange={setWeight}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {weight === null ? "empty" : weight}
      </p>
    </div>
  );
}
