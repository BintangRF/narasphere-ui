import { useState } from "react";
import { z } from "zod";
import { Form, FormPhoneInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  phone: z.string().regex(/^\+\d{9,15}$/, "Enter a valid phone number"),
});

export default function PhoneRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ phone: "" }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormPhoneInput name="phone" label="Phone number" required />
      <FormSubmit>Send code</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
