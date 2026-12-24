import { useState } from "react";
import { z } from "zod";
import { Form, FormSubmit, FormTagInput } from "narasphere-ui/form";

const schema = z.object({
  keywords: z
    .array(z.string())
    .min(3, "Add at least 3 keywords")
    .max(8, "Maximum 8 keywords"),
});

export default function TagRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ keywords: [] }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormTagInput name="keywords" label="SEO keywords" />
      <FormSubmit>Save</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
