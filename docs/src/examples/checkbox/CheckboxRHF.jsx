import { useState } from "react";
import { z } from "zod";
import { Form, FormCheckbox, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  terms: z.literal(true, { error: "You must accept the terms" }),
  newsletter: z.boolean(),
});

export default function CheckboxRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ terms: false, newsletter: true }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormCheckbox name="terms" label="I accept the terms and conditions" />
      <FormCheckbox name="newsletter" label="Subscribe to the newsletter" />
      <FormSubmit>Create account</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
