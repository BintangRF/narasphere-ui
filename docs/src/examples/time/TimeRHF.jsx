import { useState } from "react";
import { z } from "zod";
import { Form, FormSubmit, FormTimePicker } from "narasphere-ui/form";

const schema = z
  .object({
    start: z.string({ error: "Start time is required" }),
    end: z.string({ error: "End time is required" }),
  })
  .refine((d) => d.end > d.start, {
    path: ["end"],
    message: "End must be after start",
  });

export default function TimeRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ start: null, end: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormTimePicker name="start" label="Start" />
        <FormTimePicker name="end" label="End" />
      </div>
      <FormSubmit>Save shift</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
