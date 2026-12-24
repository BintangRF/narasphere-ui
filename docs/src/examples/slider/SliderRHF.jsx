import { useState } from "react";
import { z } from "zod";
import { formatCurrency } from "narasphere-ui";
import { Form, FormSlider, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  budget: z.number().min(500000, "Budget must be at least Rp 500,000"),
});

export default function SliderRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ budget: 250000 }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSlider
        name="budget"
        label="Monthly budget"
        min={0}
        max={5000000}
        step={50000}
        formatValue={(v) => `Rp ${formatCurrency(v)}`}
      />
      <FormSubmit>Apply</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
