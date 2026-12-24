import { useState } from "react";
import { z } from "zod";
import { Form, FormRating, FormSubmit } from "narasphere-ui/form";

// 0 means no rating, so min(1) makes the field required.
const schema = z.object({
  quality: z.number().min(1, "Please give a rating"),
});

export default function RatingRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ quality: 0 }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormRating name="quality" label="Quality" required />
      <FormSubmit>Send review</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
