import { useState } from "react";
import { Form, FormInput, FormSubmit } from "narasphere-ui/form";

// A value that arrives unformatted (from an API, a default) is masked too.
export default function InputMaskForm() {
  const [result, setResult] = useState(null);

  return (
    <Form
      defaultValues={{ plate: "b1234xyz" }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormInput name="plate" label="Plate" mask="a 9999 aaa" />
      <FormSubmit />
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
