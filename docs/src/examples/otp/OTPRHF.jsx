import { useState } from "react";
import { z } from "zod";
import { Form, FormOTPInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  otp: z.string().length(6, "Enter all 6 digits"),
});

export default function OTPRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form schema={schema} defaultValues={{ otp: "" }} onSubmit={setResult}>
      <FormOTPInput name="otp" label="One-time password" />
      <FormSubmit className="justify-self-start">Verify</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
