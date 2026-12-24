import Code from "../../components/Code";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { Example } from "./shared";

const submitProps = [
  {
    name: "children",
    type: "ReactNode",
    default: `"Submit"`,
    description: "Button label.",
  },
  {
    name: "loadingText",
    type: "ReactNode",
    description:
      "Label shown in place of children while onSubmit is running. The button is disabled meanwhile.",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description:
      "Keeps the button disabled. It is also disabled automatically while the form is submitting.",
  },
  {
    name: "...props",
    type: "Button props",
    description:
      "Any Button prop, such as variant, color or className. The type is always submit.",
  },
];

const resetProps = [
  {
    name: "children",
    type: "ReactNode",
    default: `"Reset"`,
    description: "Button label.",
  },
  {
    name: "variant",
    type: "Button variant",
    default: `"outline"`,
    description: "Button style.",
  },
  {
    name: "onClick",
    type: "(event) => void",
    description: "Called after the form is reset.",
  },
];

const rootErrorProps = [
  {
    name: "className",
    type: "string",
    description: "Extra classes for the alert box.",
  },
];

export default function FormActionsPage() {
  return (
    <>
      <h1>Form Actions</h1>
      <p className="lead">
        Submit and reset buttons, and a place for errors that don&apos;t belong
        to one field.
      </p>

      <Example path="forms/ServerError" />

      <h2 id="submit">FormSubmit</h2>
      <p>
        A submit button that is disabled and shows <Code>loadingText</Code>{" "}
        while <Code>onSubmit</Code> runs, which prevents double submits.
      </p>
      <CodeBlock code={`<FormSubmit loadingText="Saving…">Save</FormSubmit>`} />
      <PropsTable rows={submitProps} />

      <h2 id="reset">FormReset</h2>
      <p>Resets every field to its default value.</p>
      <CodeBlock code={`<FormReset>Clear form</FormReset>`} />
      <PropsTable rows={resetProps} />

      <h2 id="root-error">FormRootError</h2>
      <p>
        Shows errors from your API. <Code>onSubmit</Code> receives the form as
        its second argument, so you can call <Code>setError</Code> on it:
      </p>
      <CodeBlock
        code={`async function onSubmit(values, form) {
  try {
    await api.login(values);
  } catch (err) {
    form.setError("root", { message: err.message });
  }
}

<Form onSubmit={onSubmit} …>
  <FormRootError />
  …
</Form>`}
      />
      <p>
        If <Code>onSubmit</Code> throws (or returns a rejected promise) without
        setting a root error itself, the form catches it and shows the error
        message in <Code>FormRootError</Code>, so a failed request never becomes
        an unhandled error. The error is also logged with{" "}
        <Code>console.error</Code>.
      </p>
      <p>
        To mark a specific field instead, use its name:{" "}
        <Code>{`form.setError("email", { message: "Already registered" })`}</Code>
        .
      </p>
      <PropsTable rows={rootErrorProps} />
    </>
  );
}
