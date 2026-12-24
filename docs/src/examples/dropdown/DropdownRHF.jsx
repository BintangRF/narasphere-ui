import { useState } from "react";
import { z } from "zod";
import { Form, FormSelectDropdown, FormSubmit } from "narasphere-ui/form";

const priorities = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

const schema = z.object({
  priority: z.enum(["low", "medium", "high", "urgent"], {
    error: "Please select a priority",
  }),
});

export default function DropdownRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ priority: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSelectDropdown
        name="priority"
        label="Priority"
        required
        options={priorities}
      />
      <FormSubmit>Create ticket</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
