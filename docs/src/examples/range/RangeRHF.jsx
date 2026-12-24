import { useState } from "react";
import { z } from "zod";
import { Form, FormRangeSlider, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  age: z
    .tuple([z.number(), z.number()])
    .refine(([min, max]) => max - min >= 5, "Range must span at least 5 years"),
});

export default function RangeRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ age: [25, 27] }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormRangeSlider
        name="age"
        label="Target age"
        min={17}
        max={65}
        formatValue={(v) => `${v} yrs`}
      />
      <FormSubmit>Save audience</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
