import Code from "../../components/Code";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { Example } from "./shared";

const fieldProps = [
  {
    name: "name",
    type: "string",
    description: "Field name in the form values.",
  },
  {
    name: "render",
    type: "({ field, error, fieldState, formState }) => ReactNode",
    description:
      "Renders your component. field = { name, value, onChange, onBlur, ref, disabled }.",
  },
  {
    name: "rules",
    type: "RegisterOptions",
    description:
      "Extra React Hook Form rules for this field, such as { required: true }. Use them when you do not validate with a schema.",
  },
];

const createOptions = [
  {
    name: "binding",
    type: `"controller" | "register"`,
    default: `"controller"`,
    description:
      'How the component is connected. "controller" is for components that give you the value itself in onChange (CurrencyInput, DatePicker). "register" is for native inputs that fire change events and forward a ref (Input, Select).',
  },
  {
    name: "registerOptions",
    type: "RegisterOptions",
    description:
      'Options passed to register() on every use, such as { valueAsNumber: true }. Only used with binding "register".',
  },
];

export default function CustomFieldPage() {
  return (
    <>
      <h1>Custom Field</h1>
      <p className="lead">
        Connect your own components to a <Code>{"<Form>"}</Code> with{" "}
        <Code>FormField</Code>.
      </p>

      <Example path="form/CustomField" />

      <h2 id="form-field">FormField</h2>
      <p>
        <Code>render</Code> receives the field and its error message. Pass{" "}
        <Code>field.value</Code> and <Code>field.onChange</Code> to your
        component. <Code>onChange</Code> accepts a value or a change event.
      </p>
      <CodeBlock
        code={`import { FormField } from "narasphere-ui/form";

<FormField
  name="rating"
  render={({ field, error }) => (
    <StarRating value={field.value} onChange={field.onChange} onBlur={field.onBlur} error={error} />
  )}
/>`}
      />
      <PropsTable rows={fieldProps} />

      <h2 id="create-form-field">Reusable form fields</h2>
      <p>
        Using the same custom component in many forms? Create a form version
        once with <Code>createFormField</Code>, exactly how the built-in form
        fields are made:
      </p>
      <CodeBlock
        code={`import { createFormField } from "narasphere-ui/form";

// "controller" for value-based components, "register" for native inputs
export const FormStarRating = createFormField(StarRating, "FormStarRating", { binding: "controller" });

<FormStarRating name="rating" label="Rate your stay" />`}
      />
      <p>
        <Code>createFormField(Component, displayName, options)</Code> returns a
        new component. <Code>displayName</Code> is the name shown in React
        DevTools and in the error message when it is used outside a{" "}
        <Code>{"<Form>"}</Code>. The options are:
      </p>
      <PropsTable rows={createOptions} />
      <p>
        The new component takes the same props as the original, plus{" "}
        <Code>name</Code> and <Code>rules</Code>.
      </p>
    </>
  );
}
