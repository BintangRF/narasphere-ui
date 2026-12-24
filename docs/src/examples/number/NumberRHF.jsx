import { useState } from "react";
import { z } from "zod";
import { Form, FormNumberInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  guests: z
    .number({ error: "Number of guests is required" })
    .int()
    .min(1, "At least 1 guest")
    .max(8, "Maximum 8 guests"),
});

export default function NumberRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ guests: 2 }}
      onSubmit={setResult}
      className="w-full max-w-xs"
    >
      {/* FormNumberInput stores the value as a number automatically */}
      <FormNumberInput name="guests" label="Guests" min={1} max={8} />
      <FormSubmit>Book</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
