import { useState } from "react";
import { Switch } from "narasphere-ui";

export default function SwitchBasic() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <Switch
        label="Two-factor authentication"
        description={
          enabled
            ? "Your account is protected."
            : "Add an extra layer of security."
        }
        checked={enabled}
        onChange={(e) => setEnabled(e.target.checked)}
      />
      <Switch label="Disabled" disabled />
    </div>
  );
}
