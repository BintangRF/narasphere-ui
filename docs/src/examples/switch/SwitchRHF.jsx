import { useState } from "react";
import { z } from "zod";
import { Form, FormSubmit, FormSwitch } from "narasphere-ui/form";

const schema = z.object({
  publicProfile: z.boolean(),
  emailAlerts: z.boolean(),
});

export default function SwitchRHF() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ publicProfile: false, emailAlerts: true }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormSwitch name="publicProfile" label="Public profile" />
      <FormSwitch name="emailAlerts" label="Email alerts" />
      <FormSubmit>Save settings</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
