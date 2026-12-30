import {
  Controller,
  FormProvider,
  get,
  useForm,
  useFormContext,
  useWatch,
} from "react-hook-form";
import Button from "../components/Button";
import { cn } from "../lib/cn";
import { AlertIcon } from "../lib/icons";
import { schemaResolver } from "./zodResolver";
import { useLabels } from "../lib/labels";

/** First error message in an error object (handles nested errors like { from, to }). */
export function messageOf(error) {
  if (!error) return undefined;
  if (typeof error.message === "string") return error.message;
  for (const value of Object.values(error)) {
    const m = value && typeof value === "object" ? messageOf(value) : undefined;
    if (m) return m;
  }
  return undefined;
}

export function useFormOrThrow(component) {
  const ctx = useFormContext();
  if (!ctx) throw new Error(`<${component}> must be used inside <Form>.`);
  return ctx;
}

const FORM_LABELS = {
  submitText: "Submit",
  resetText: "Reset",
  submitError: "Something went wrong. Please try again.",
};

/**
 * A <form> wired to React Hook Form.
 *
 * schema:   Standard Schema (Zod, Valibot, ArkType…) for validation
 * resolver: any RHF resolver instead of schema (Yup, Joi…)
 * form:     pass your own useForm() result to control it from outside
 * children: elements, or (form) => elements to access watch(), setValue()…
 *
 * `className` lands on the <form>.
 */
export function Form({
  schema,
  resolver,
  defaultValues,
  mode = "onSubmit",
  onSubmit,
  onInvalid,
  resetOnSuccess = false,
  form: externalForm,
  children,
  className,

  ...props
}) {
  const internalForm = useForm({
    resolver: resolver ?? (schema ? schemaResolver(schema) : undefined),
    defaultValues,
    mode,
  });
  const form = externalForm ?? internalForm;
  const t = useLabels("Form", FORM_LABELS);

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit?.(values, form);
    } catch (error) {
      // A failed request should not become an unhandled rejection: show it
      // in <FormRootError> (unless onSubmit already set one) and log it.
      if (!form.formState.errors.root) {
        form.setError("root", {
          type: "submit",
          message: error?.message || t.submitError,
        });
      }
      console.error(error);
      return;
    }
    if (resetOnSuccess) form.reset();
  }, onInvalid);

  return (
    <FormProvider {...form}>
      <form
        noValidate
        onSubmit={submit}
        className={cn("grid gap-4", className)}
        {...props}
      >
        {typeof children === "function" ? children(form) : children}
      </form>
    </FormProvider>
  );
}

/**
 * Escape hatch for custom components: connect anything with a render function.
 *
 * <FormField name="rating" render={({ field, error }) => <Stars {...field} error={error} />} />
 *
 * field = { name, value, onChange(value | event), onBlur, ref, disabled }
 */
export function FormField({ name, rules, render }) {
  const { control } = useFormOrThrow("FormField");
  if (typeof render !== "function")
    throw new Error("<FormField> needs a `render` function.");
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState, formState }) =>
        render({
          field,
          fieldState,
          formState,
          error: messageOf(fieldState.error),
        })
      }
    />
  );
}

/**
 * Submit button. Disabled and shows `loadingText` while onSubmit is running.
 *
 * It renders a Button: `className` and every other prop go to it.
 * State attributes: data-disabled, data-loading
 * (while onSubmit is running).
 */
export function FormSubmit({
  children,
  loadingText,
  disabled,

  ...props
}) {
  const { formState } = useFormOrThrow("FormSubmit");
  const busy = formState.isSubmitting;
  const t = useLabels("Form", FORM_LABELS);
  const content = children ?? t.submitText;
  return (
    <Button
      type="submit"
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      data-loading={busy ? "" : undefined}

      {...props}
    >
      {busy && loadingText ? loadingText : content}
    </Button>
  );
}

/**
 * Resets the form to its default values.
 *
 * It renders a Button: `className` and every other prop go to it.
 */
export function FormReset({
  children,
  variant = "outline",
  onClick,

  ...props
}) {
  const { reset } = useFormOrThrow("FormReset");
  const t = useLabels("Form", FORM_LABELS);
  return (
    <Button
      type="button"
      variant={variant}
      onClick={(e) => {
        reset();
        onClick?.(e);
      }}

      {...props}
    >
      {children ?? t.resetText}
    </Button>
  );
}

/**
 * Shows a form-level error, e.g. from the server:
 * form.setError("root", { message: "Email already registered" })
 *
 * `className` lands on the root.
 */
export function FormRootError({ className }) {
  const { formState } = useFormOrThrow("FormRootError");
  const message = messageOf(formState.errors.root);
  if (!message) return null;
  return (
    <div
      role="alert"
      className={cn(
        "box-border flex items-start gap-2 rounded-[0.5rem] border border-solid border-(--ui-danger)/40 bg-(--ui-danger)/5 px-3 py-2.5 text-sm text-(--ui-danger)",
        className,
      )}
    >
      <AlertIcon className="mt-0.5 size-4 shrink-0" />
      <span className="">{message}</span>
    </div>
  );
}

/**
 * Build a form-connected version of an input. The binding is fixed here, so
 * it never depends on detecting the component at runtime.
 *   "register"   → native inputs (Input, Select, Checkbox…)
 *   "controller" → value-based inputs (CurrencyInput, DatePicker…)
 */
export function createFormField(
  Component,
  displayName,
  { binding = "controller", registerOptions } = {},
) {
  function FormConnectedField({ name, rules, onChange, onBlur, ...props }) {
    const { register, control, formState } = useFormOrThrow(displayName);
    // Re-render on setValue() / reset() too, so components that mirror the
    // DOM value (Textarea counter, SearchInput clear button…) can re-read it.
    useWatch({ control, name, disabled: binding !== "register" });

    if (binding === "register") {
      return (
        <Component
          {...props}
          {...register(name, {
            ...registerOptions,
            ...rules,
            onChange,
            onBlur,
          })}
          error={messageOf(get(formState.errors, name))}
        />
      );
    }

    return (
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState }) => (
          <Component
            {...props}
            name={field.name}
            ref={field.ref}
            value={field.value}
            disabled={props.disabled ?? field.disabled}
            onChange={(value) => {
              field.onChange(value);
              onChange?.(value);
            }}
            onBlur={(e) => {
              field.onBlur();
              onBlur?.(e);
            }}
            error={messageOf(fieldState.error)}
          />
        )}
      />
    );
  }
  FormConnectedField.displayName = displayName;
  return FormConnectedField;
}
