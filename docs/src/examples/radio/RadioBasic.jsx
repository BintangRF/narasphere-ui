import { useState } from "react";
import { RadioGroup } from "narasphere-ui";

const options = [
  {
    value: "standard",
    label: "Standard shipping",
    description: "3–5 business days",
  },
  {
    value: "express",
    label: "Express shipping",
    description: "1–2 business days",
  },
  { value: "pickup", label: "Store pickup", description: "Ready in 2 hours" },
];

export default function RadioBasic() {
  const [value, setValue] = useState("standard");

  return (
    <div className="w-full max-w-sm">
      <RadioGroup
        label="Delivery"
        options={options}
        value={value}
        onChange={setValue}
      />
    </div>
  );
}
