import Code from "../../components/Code";
import CodeBlock from "../../components/CodeBlock";
import { Example } from "./shared";

export default function WithoutFormPage() {
  return (
    <>
      <h1>Without Form</h1>
      <p className="lead">
        Don&apos;t want React Hook Form or Zod? Every input from{" "}
        <Code>narasphere-ui</Code> is a regular component and works with any
        form library, or with none.
      </p>

      <h2 id="plain-state">Plain React state</h2>
      <p>
        Inputs are controlled with <Code>value</Code> and <Code>onChange</Code>,
        and show messages through <Code>error</Code>. Validate however you like:
      </p>
      <Example path="form/PlainState" />

      <h2 id="react-hook-form">React Hook Form directly</h2>
      <p>
        Native-based inputs (Input, PasswordInput, Textarea, SearchInput,
        Select, Checkbox, Switch) take <Code>{'{...register("name")}'}</Code>.
        The others return their value directly and go inside a{" "}
        <Code>{"<Controller>"}</Code>:
      </p>
      <Example path="forms/ManualRHF" />

      <h2 id="other-libraries">Other form libraries</h2>
      <p>
        The same idea works everywhere: pass the value, the change handler and
        the error message. For example with Formik and TanStack Form:
      </p>
      <CodeBlock
        code={`// Formik
<CurrencyInput
  label="Salary"
  value={formik.values.salary}
  onChange={(v) => formik.setFieldValue("salary", v)}
  onBlur={() => formik.setFieldTouched("salary")}
  error={formik.touched.salary && formik.errors.salary}
/>

// TanStack Form
<form.Field name="salary">
  {(field) => (
    <CurrencyInput
      label="Salary"
      value={field.state.value}
      onChange={field.handleChange}
      onBlur={field.handleBlur}
      error={field.state.meta.errors[0]}
    />
  )}
</form.Field>`}
      />
      <p>
        Each component page lists its value type, for example{" "}
        <Code>number | null</Code> for CurrencyInput and{" "}
        <Code>Date | null</Code> for DatePicker.
      </p>
    </>
  );
}
