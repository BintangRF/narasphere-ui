import { RadioGroup } from "narasphere-ui";

const plans = [
  { value: "starter", label: "Starter", description: "Rp 49,000 / month" },
  { value: "business", label: "Business", description: "Rp 149,000 / month" },
  { value: "enterprise", label: "Enterprise", description: "Contact sales" },
];

export default function RadioCard() {
  return (
    <div className="w-full">
      <RadioGroup
        label="Plan"
        variant="card"
        orientation="horizontal"
        options={plans}
        defaultValue="business"
      />
    </div>
  );
}
