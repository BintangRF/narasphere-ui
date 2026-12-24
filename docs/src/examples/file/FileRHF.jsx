import { useState } from "react";
import { z } from "zod";
import { Form, FormFileUpload, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  documents: z.array(z.instanceof(File)).min(1, "Upload at least one document"),
});

export default function FileRHF() {
  const [result, setResult] = useState(null);

  // In a real app, send the files with FormData.
  const onSubmit = (data) =>
    setResult({ documents: data.documents.map((f) => f.name) });

  return (
    <Form
      schema={schema}
      defaultValues={{ documents: [] }}
      onSubmit={onSubmit}
      className="w-full max-w-md"
    >
      <FormFileUpload
        name="documents"
        label="KTP / ID card"
        required
        multiple
        accept="image/*,.pdf"
      />
      <FormSubmit>Upload</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
