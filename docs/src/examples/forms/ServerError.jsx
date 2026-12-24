import { z } from "zod";
import {
  Form,
  FormInput,
  FormPasswordInput,
  FormRootError,
  FormSubmit,
} from "narasphere-ui/form";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

// Simulates a login API that rejects every attempt.
const login = () =>
  new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Wrong email or password")), 500),
  );

export default function ServerError() {
  async function onSubmit(values, form) {
    try {
      await login(values);
    } catch (err) {
      form.setError("root", { message: err.message });
    }
  }

  return (
    <Form
      schema={schema}
      defaultValues={{ email: "", password: "" }}
      onSubmit={onSubmit}
      className="w-full max-w-sm"
    >
      <FormRootError />
      <FormInput name="email" label="Email" type="email" />
      <FormPasswordInput name="password" label="Password" />
      <FormSubmit loadingText="Signing in…">Sign in</FormSubmit>
    </Form>
  );
}
