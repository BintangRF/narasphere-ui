import { useState } from "react";
import { z } from "zod";
import { Form, FormDatePicker, FormSubmit } from "narasphere-ui/form";

const today = new Date();
const eighteenYearsAgo = new Date(
  today.getFullYear() - 18,
  today.getMonth(),
  today.getDate(),
);

const schema = z.object({
  birthDate: z
    .date({ error: "Birth date is required" })
    .max(eighteenYearsAgo, "You must be at least 18 years old"),
});

export default function DatePickerRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ birthDate: null }}
      onSubmit={setResult}
      className="w-full max-w-xs"
    >
      <FormDatePicker name="birthDate" label="Birth date" required />
      <FormSubmit>Verify</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
