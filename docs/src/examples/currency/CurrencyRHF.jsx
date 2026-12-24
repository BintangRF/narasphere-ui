import { useState } from "react";
import { z } from "zod";
import { Form, FormCurrencyInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  salary: z
    .number({ error: "Salary is required" })
    .min(1000000, "Minimum Rp 1,000,000"),
});

export default function CurrencyRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ salary: null }}
      onSubmit={setResult}
      className="w-full max-w-xs"
    >
      <FormCurrencyInput name="salary" label="Expected salary" required />
      <FormSubmit />
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
