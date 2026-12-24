import { useState } from "react";
import { OTPInput } from "narasphere-ui";

export default function OTPBasic() {
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(null);

  return (
    <div className="grid gap-3">
      <OTPInput
        label="Verification code"
        hint="Enter the 6-digit code sent to your phone"
        value={code}
        onChange={(v) => {
          setCode(v);
          setVerified(null);
        }}
        onComplete={(v) => setVerified(v === "123456")}
      />
      {verified !== null && (
        <p
          className={`m-0 text-sm ${verified ? "text-emerald-600" : "text-red-600"}`}
        >
          {verified ? "Verified!" : "Wrong code, try 123456"}
        </p>
      )}
    </div>
  );
}
