import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, CurrencyInput, Input } from "narasphere-ui";

const schema = z.object({
  email: z.email("Enter a valid email"),
  salary: z.number({ error: "Salary is required" }),
});

// Without <Form>: native inputs use register(), custom ones use <Controller>.
export default function ManualRHF() {
  const [result, setResult] = useState(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", salary: null },
  });

  return (
    <form
      onSubmit={handleSubmit(setResult)}
      noValidate
      className="grid w-full max-w-sm gap-4"
    >
      <Input
        label="Email"
        {...register("email")}
        error={errors.email?.message}
      />
      <Controller
        name="salary"
        control={control}
        render={({ field, fieldState }) => (
          <CurrencyInput
            {...field}
            label="Salary"
            error={fieldState.error?.message}
          />
        )}
      />
      <Button type="submit">Submit</Button>
      {result && (
        <pre className="m-0 overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-gray-100">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </form>
  );
}
