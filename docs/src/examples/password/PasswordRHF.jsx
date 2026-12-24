import { useState } from "react";
import { z } from "zod";
import { Form, FormPasswordInput, FormSubmit } from "narasphere-ui/form";

const schema = z
  .object({
    password: z.string().min(8, "At least 8 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

export default function PasswordRHF() {
  const [done, setDone] = useState(false);

  return (
    <Form
      schema={schema}
      defaultValues={{ password: "", confirm: "" }}
      onSubmit={() => setDone(true)}
      className="w-full max-w-sm"
    >
      <FormPasswordInput
        name="password"
        label="New password"
        autoComplete="new-password"
      />
      <FormPasswordInput
        name="confirm"
        label="Confirm password"
        autoComplete="new-password"
      />
      <FormSubmit>Change password</FormSubmit>
      {done && (
        <p className="m-0 text-sm text-emerald-600">Password changed!</p>
      )}
    </Form>
  );
}
