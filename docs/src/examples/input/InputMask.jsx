import { useState } from "react";
import { Input } from "narasphere-ui";

// 9 takes a digit, a a letter, * either. Anything else is a fixed separator.
export default function InputMask() {
  const [npwp, setNpwp] = useState("");
  const digits = npwp.replace(/\D/g, "");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Input
        label="NPWP"
        mask="99.999.999.9-999.999"
        placeholder="00.000.000.0-000.000"
        value={npwp}
        onChange={(e) => setNpwp(e.target.value)}
        hint="Type or paste the digits. The separators appear by themselves."
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Digits only: {digits || "nothing yet"}
      </p>
    </div>
  );
}
