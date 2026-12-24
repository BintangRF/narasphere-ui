import { useState } from "react";
import { z } from "zod";
import { Form, FormSearchSelect, FormSubmit } from "narasphere-ui/form";

const banks = [
  "BCA",
  "BNI",
  "BRI",
  "Mandiri",
  "CIMB Niaga",
  "Permata",
  "Danamon",
  "BSI",
].map((b) => ({ value: b, label: b }));

const schema = z.object({
  bank: z.string({ error: "Please select your bank" }),
});

export default function SearchSelectRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ bank: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSearchSelect name="bank" label="Bank" required options={banks} />
      <FormSubmit>Save</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
