import { useState } from "react";
import { CheckboxGroup } from "narasphere-ui";

const channels = [
  { value: "email", label: "Email", description: "Daily digest of activity" },
  { value: "sms", label: "SMS", description: "Only urgent alerts" },
  {
    value: "push",
    label: "Push notification",
    description: "On your mobile device",
  },
];

export default function CheckboxGroupBasic() {
  const [value, setValue] = useState(["email"]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <CheckboxGroup
        label="Notify me via"
        options={channels}
        value={value}
        onChange={setValue}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(value)}
      </p>
    </div>
  );
}
