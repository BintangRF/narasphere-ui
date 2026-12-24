import { useState } from "react";
import { Alert, Button, Input, PasswordInput } from "narasphere-ui";

function validate({ email, password }) {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Enter a valid email address.";
  if (password.length < 8)
    errors.password = "The password needs at least 8 characters.";
  return errors;
}

export default function AlertFormValidation() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [created, setCreated] = useState(false);
  const problems = Object.values(errors);

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setCreated(Object.keys(found).length === 0);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid w-full max-w-sm gap-4"
    >
      {/* A summary at the top, next to the error under each field. */}
      {problems.length > 0 && (
        <Alert
          variant="danger"
          title={`Fix ${problems.length} ${problems.length === 1 ? "field" : "fields"} to continue`}
        >
          <ul className="m-0 list-disc pl-5">
            {problems.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </Alert>
      )}
      {created && <Alert variant="success" title="Account created" />}

      <Input
        label="Email"
        value={values.email}
        onChange={(e) => setValues({ ...values, email: e.target.value })}
        error={errors.email}
      />
      <PasswordInput
        label="Password"
        value={values.password}
        onChange={(e) => setValues({ ...values, password: e.target.value })}
        error={errors.password}
      />
      <Button type="submit">Create account</Button>
    </form>
  );
}
