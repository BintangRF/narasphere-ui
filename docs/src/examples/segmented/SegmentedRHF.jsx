import { useState } from "react";
import { z } from "zod";
import { Form, FormSegmentedControl, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  plan: z.enum(["monthly", "yearly"], { error: "Choose a plan" }),
});

export default function SegmentedRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ plan: undefined }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSegmentedControl
        name="plan"
        label="Billing"
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly" },
        ]}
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
