import { useState } from "react";
import { z } from "zod";
import { Form, FormSelect, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  plan: z.string().min(1, "Please choose a plan"),
});

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
];

export default function SelectRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ plan: "" }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSelect
        name="plan"
        label="Plan"
        placeholder="Choose a plan"
        options={plans}
      />
      <FormSubmit>Continue</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
