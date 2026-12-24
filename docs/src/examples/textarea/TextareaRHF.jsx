import { useState } from "react";
import { z } from "zod";
import { Form, FormSubmit, FormTextarea } from "narasphere-ui/form";

const schema = z.object({
  feedback: z.string().min(10, "Please write at least 10 characters").max(200),
});

export default function TextareaRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ feedback: "" }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormTextarea
        name="feedback"
        label="Feedback"
        maxLength={200}
        showCount
        autoResize
      />
      <FormSubmit>Send</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
