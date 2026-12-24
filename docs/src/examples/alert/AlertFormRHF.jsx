import { useState } from "react";
import { z } from "zod";
import { Alert } from "narasphere-ui";
import {
  Form,
  FormInput,
  FormPasswordInput,
  FormSubmit,
} from "narasphere-ui/form";

const schema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(8, "The password needs at least 8 characters."),
});

// A fake login API that only accepts one password.
const login = ({ password }) =>
  new Promise((resolve, reject) =>
    setTimeout(
      () =>
        password === "password123"
          ? resolve()
          : reject(new Error("Wrong email or password.")),
      600,
    ),
  );

export default function AlertFormRHF() {
  const [problems, setProblems] = useState([]);
  const [signedIn, setSignedIn] = useState(false);

  async function onSubmit(values, form) {
    setProblems([]);
    setSignedIn(false);
    try {
      await login(values);
      setSignedIn(true);
    } catch (err) {
      // A form level error: shown below, in an Alert.
      form.setError("root", { message: err.message });
    }
  }

  return (
    <Form
      schema={schema}
      defaultValues={{ email: "", password: "" }}
      onSubmit={onSubmit}
      onInvalid={(errors) => {
        setSignedIn(false);
        setProblems(Object.values(errors).map((error) => error.message));
      }}
      className="w-full max-w-sm"
    >
      {(form) => (
        <>
          {problems.length > 0 && (
            <Alert variant="warning" title="Check the form">
              <ul className="m-0 list-disc pl-5">
                {problems.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            </Alert>
          )}
          {form.formState.errors.root && (
            <Alert variant="danger" title="Could not sign in">
              {form.formState.errors.root.message}
            </Alert>
          )}
          {signedIn && <Alert variant="success" title="Signed in" />}

          <FormInput name="email" label="Email" type="email" />
          <FormPasswordInput
            name="password"
            label="Password"
            hint="Use password123 to succeed."
          />
          <FormSubmit loadingText="Signing in...">Sign in</FormSubmit>
        </>
      )}
    </Form>
  );
}
