import { useState } from "react";
import { z } from "zod";
import { Form, FormField, FormSubmit } from "narasphere-ui/form";

// Any component with value / onChange can join a form through FormField.
function StarRating({ value = 0, onChange, onBlur, error, label }) {
  return (
    <fieldset className="m-0 grid gap-1.5 border-0 p-0" onBlur={onBlur}>
      <legend className="mb-1.5 p-0 text-sm font-medium text-(--ui-fg-label)">
        {label}
      </legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            aria-pressed={n <= value}
            onClick={() => onChange(n)}
            className="cursor-pointer border-0 bg-transparent p-0 text-2xl leading-none"
            style={{ color: n <= value ? "#f59e0b" : "var(--ui-border)" }}
          >
            ★
          </button>
        ))}
      </div>
      {error && <p className="m-0 text-xs text-(--ui-danger)">{error}</p>}
    </fieldset>
  );
}

const schema = z.object({
  rating: z.number().min(1, "Please give a rating"),
});

export default function CustomField() {
  const [result, setResult] = useState(null);

  return (
    <Form
      schema={schema}
      defaultValues={{ rating: 0 }}
      onSubmit={setResult}
      className="w-full max-w-sm"
    >
      <FormField
        name="rating"
        render={({ field, error }) => (
          <StarRating
            label="Rate your stay"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            error={error}
          />
        )}
      />
      <FormSubmit>Send review</FormSubmit>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </Form>
  );
}
