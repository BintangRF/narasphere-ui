import { useState } from "react";
import { z } from "zod";
import { Form, FormDateRangePicker, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  period: z.object(
    {
      from: z.date({ error: "Pick a start date" }),
      to: z.date({ error: "Pick an end date" }),
    },
    { error: "Select a date range" },
  ),
});

export default function DateRangeRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ period: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      {/* Nested errors (period.to) are shown automatically */}
      <FormDateRangePicker name="period" label="Leave period" required />
      <FormSubmit>Request leave</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
