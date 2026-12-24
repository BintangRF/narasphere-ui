import { useState } from "react";
import { z } from "zod";
import { Form, FormSubmit, FormTreeSelect } from "narasphere-ui/form";
import { accounts } from "./accounts";

const schema = z.object({
  account: z.string({ error: "Please choose an account" }),
});

export default function TreeSelectRHF() {
  const [result, setResult] = useState(null);
  return (
    <Form
      schema={schema}
      defaultValues={{ account: null }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormTreeSelect
        name="account"
        label="Account"
        items={accounts}
        onlyLeaves
        showPath
        required
      />
      <FormSubmit>Post</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
