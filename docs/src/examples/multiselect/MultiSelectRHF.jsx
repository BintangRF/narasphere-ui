import { useState } from "react";
import { z } from "zod";
import { Form, FormMultiSelect, FormSubmit } from "narasphere-ui/form";

const categories = [
  "Electronics",
  "Fashion",
  "Home",
  "Sports",
  "Books",
  "Toys",
].map((c) => ({ value: c, label: c }));

const schema = z.object({
  interests: z.array(z.string()).min(2, "Pick at least 2 categories"),
});

export default function MultiSelectRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ interests: [] }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormMultiSelect
        name="interests"
        label="Interests"
        options={categories}
      />
      <FormSubmit>Save preferences</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
