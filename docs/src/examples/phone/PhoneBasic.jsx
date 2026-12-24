import { useState } from "react";
import { PhoneInput } from "narasphere-ui";

export default function PhoneBasic() {
  const [phone, setPhone] = useState("");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <PhoneInput
        label="WhatsApp number"
        value={phone}
        onChange={setPhone}
        hint="Typing 0812… is fine, the 0 is removed"
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Value: {JSON.stringify(phone)}
      </p>
    </div>
  );
}
