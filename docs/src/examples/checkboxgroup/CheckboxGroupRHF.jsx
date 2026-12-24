import { useState } from "react";
import { z } from "zod";
import { Form, FormCheckboxGroup, FormSubmit } from "narasphere-ui/form";

const permissions = [
  { value: "read", label: "Read" },
  { value: "write", label: "Write" },
  { value: "delete", label: "Delete" },
  { value: "admin", label: "Manage users" },
];

const schema = z.object({
  permissions: z.array(z.string()).min(1, "Select at least one permission"),
});

export default function CheckboxGroupRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ permissions: [] }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormCheckboxGroup
        name="permissions"
        label="Permissions"
        required
        options={permissions}
      />
      <FormSubmit>Save role</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
