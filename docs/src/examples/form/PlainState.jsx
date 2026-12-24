import { useState } from "react";
import { Button, CurrencyInput, Input } from "narasphere-ui";

// No form library: the inputs are regular controlled components.
// Validate however you like (by hand, Yup, Joi, Valibot, your own rules…).
function validate(values) {
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Enter a valid email";
  if (values.budget == null) errors.budget = "Budget is required";
  else if (values.budget < 100000) errors.budget = "Minimum Rp 100,000";
  return errors;
}

export default function PlainState() {
  const [values, setValues] = useState({ email: "", budget: null });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) setSent(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid w-full max-w-sm gap-4"
    >
      <Input
        label="Email"
        value={values.email}
        onChange={(e) => setValues({ ...values, email: e.target.value })}
        error={errors.email}
      />
      <CurrencyInput
        label="Budget"
        value={values.budget}
        onChange={(budget) => setValues({ ...values, budget })}
        error={errors.budget}
      />
      <Button type="submit">Send</Button>
      {sent && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(sent, null, 2)}
        </pre>
      )}
    </form>
  );
}
