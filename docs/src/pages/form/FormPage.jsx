import Callout from "../../components/Callout";
import Code from "../../components/Code";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { Example } from "./shared";

const formProps = [
  {
    name: "schema",
    type: "Standard Schema",
    description:
      "The rules for the form, from Zod, Valibot, ArkType or any Standard Schema library. onSubmit receives the schema's output, so transforms and defaults are already applied.",
  },
  {
    name: "defaultValues",
    type: "object",
    description:
      "The starting value of every field, as an object keyed by field name. Use null for empty dates, selects and currency, and [] for lists.",
  },
  {
    name: "onSubmit",
    type: "(values, form) => void | Promise",
    description:
      "Called with valid values. While it runs, FormSubmit shows its loading state. If it throws, the error message is shown in FormRootError.",
  },
  {
    name: "onInvalid",
    type: "(errors) => void",
    description:
      "Called with the errors when the user submits and the validation fails. onSubmit is not called then.",
  },
  {
    name: "mode",
    type: `"onSubmit" | "onBlur" | "onChange" | "onTouched" | "all"`,
    default: `"onSubmit"`,
    description:
      'When a field is checked. "onSubmit" only on submit, "onBlur" when a field loses focus, "onChange" on every change, "onTouched" on the first blur and then on every change, "all" on blur and on change. After the first failed submit, fields are rechecked as the user types.',
  },
  {
    name: "resetOnSuccess",
    type: "boolean",
    default: "false",
    description:
      "Puts every field back to defaultValues after onSubmit finishes without an error.",
  },
  {
    name: "resolver",
    type: "Resolver",
    description:
      "A React Hook Form resolver to use instead of schema, for example Yup or Joi through @hookform/resolvers.",
  },
  {
    name: "form",
    type: "UseFormReturn",
    description:
      "Your own useForm() result. Pass it when you need to control the form from outside, for example to call reset() from a parent component.",
  },
  {
    name: "children",
    type: "ReactNode | (form) => ReactNode",
    description:
      "The fields and buttons. Pass a function instead to receive the form and use watch(), setValue() and more inside it.",
  },
  {
    name: "className",
    type: "string",
    description:
      "Extra classes for the <form> element. The fields are stacked in a grid with a gap by default.",
  },
  {
    name: "...props",
    type: "FormHTMLAttributes",
    description: "Any other native <form> attribute, such as id or aria-label.",
  },
];

export default function FormPage() {
  return (
    <>
      <h1>Form</h1>
      <p className="lead">
        Validated forms with almost no wiring: one <Code>{"<Form>"}</Code>, one
        form field per input and a schema.
      </p>

      <h2 id="install">Install</h2>
      <p>
        The form components live in <Code>narasphere-ui/form</Code> and use
        React Hook Form under the hood. Install it with a schema library, for
        example Zod:
      </p>
      <CodeBlock language="bash" code="npm install react-hook-form zod" />
      <p>
        Both are optional. The regular inputs from <Code>narasphere-ui</Code>{" "}
        don&apos;t need them, and you can build forms without this package (see{" "}
        <a href="#/form/without-form">Without Form</a>).
      </p>

      <h2 id="quick-start">Quick start</h2>
      <CodeBlock
        code={`import { z } from "zod";
import { Form, FormInput, FormCurrencyInput, FormSubmit } from "narasphere-ui/form";

const schema = z.object({
  email: z.email("Enter a valid email"),
  salary: z.number({ error: "Salary is required" }),
});

export default function SalaryForm() {
  return (
    <Form schema={schema} defaultValues={{ email: "", salary: null }} onSubmit={(values) => save(values)}>
      <FormInput name="email" label="Email" />
      <FormCurrencyInput name="salary" label="Salary" />
      <FormSubmit>Save</FormSubmit>
    </Form>
  );
}`}
      />
      <ul>
        <li>
          Every input has a form version: <Code>FormInput</Code>,{" "}
          <Code>FormCurrencyInput</Code>, <Code>FormDatePicker</Code>… See{" "}
          <a href="#/form/fields">Form Fields</a>.
        </li>
        <li>
          Each one shows its error message and is focused when it is the first
          invalid field.
        </li>
        <li>
          Values come out with the right type: numbers, <Code>Date</Code>,
          arrays.
        </li>
      </ul>

      <h2 id="example">Full example</h2>
      <p>
        A job application with 11 fields and one schema. Submit it empty to see
        every error.
      </p>
      <Example path="forms/RegistrationForm" />

      <h2 id="watch">Reacting to values</h2>
      <p>
        Pass a function as children to get the form, for example to compute a
        total with <Code>watch()</Code>:
      </p>
      <Example path="forms/WatchValues" />

      <h2 id="schemas">Schema libraries</h2>
      <p>
        <Code>schema</Code> accepts any library that implements{" "}
        <a href="https://standardschema.dev" target="_blank" rel="noreferrer">
          Standard Schema
        </a>
        , such as Zod, Valibot and ArkType. For other validators, pass a React
        Hook Form <Code>resolver</Code> instead:
      </p>
      <CodeBlock
        code={`// Valibot
<Form schema={v.object({ email: v.pipe(v.string(), v.email()) })} …>

// Yup (npm install @hookform/resolvers yup)
import { yupResolver } from "@hookform/resolvers/yup";
<Form resolver={yupResolver(yupSchema)} …>`}
      />

      <h2 id="api">API</h2>
      <PropsTable rows={formProps} />
      <Callout title="Tips">
        <p>
          Always pass <Code>defaultValues</Code>, using <Code>null</Code> for
          empty dates, selects and currency, and <Code>[]</Code> for arrays.{" "}
          <Code>{"<Form>"}</Code> sets <Code>noValidate</Code>, so the browser
          never shows its own popups. The <Code>required</Code> prop only shows
          the asterisk; the rule lives in your schema.
        </p>
      </Callout>
    </>
  );
}
