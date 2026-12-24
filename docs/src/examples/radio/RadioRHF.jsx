import { useState } from "react";
import { z } from "zod";
import { Form, FormRadioGroup, FormSubmit } from "narasphere-ui/form";

const methods = [
  { value: "transfer", label: "Bank transfer" },
  { value: "ewallet", label: "E-wallet" },
  { value: "card", label: "Credit card" },
];

const schema = z.object({
  payment: z.enum(["transfer", "ewallet", "card"], {
    error: "Choose a payment method",
  }),
});

export default function RadioRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ payment: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormRadioGroup
        name="payment"
        label="Payment method"
        required
        options={methods}
      />
      <FormSubmit>Pay now</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
