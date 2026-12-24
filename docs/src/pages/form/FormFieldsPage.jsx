import Code from "../../components/Code";
import CodeBlock from "../../components/CodeBlock";
import PropsTable from "../../components/PropsTable";
import { componentDocs } from "../../content/components";
import { humanize } from "../../humanize";
import { Example } from "./shared";

const commonProps = [
  {
    name: "name",
    type: "string",
    description:
      'Field name in the form values. Dot paths work, e.g. "address.city".',
  },
  {
    name: "rules",
    type: "RegisterOptions",
    description:
      "Extra React Hook Form rules. Rarely needed when you use a schema.",
  },
  {
    name: "onChange / onBlur",
    type: "function",
    description:
      "Optional. Still called, after the form has been updated. It gets the same argument as on the regular input: the new value for value-based inputs, and the change event for native ones.",
  },
  {
    name: "...props",
    type: "",
    description:
      "Every prop of the regular input, such as label, hint, placeholder, options or min. Each component page lists them.",
  },
];

export default function FormFieldsPage() {
  const sections = [...new Set(componentDocs.map((d) => d.section))];

  return (
    <>
      <h1>Form Fields</h1>
      <p className="lead">
        Every input has a form version that connects to the parent{" "}
        <Code>{"<Form>"}</Code> by <Code>name</Code>.
      </p>

      <Example path="input/InputRHF" />

      <h2 id="usage">Usage</h2>
      <p>
        Take the input name and add <Code>Form</Code> in front. It accepts the
        same props as the regular input, plus <Code>name</Code>. The error
        message, value type and focus on error are handled for you.
      </p>
      <CodeBlock
        code={`import { Form, FormInput, FormDatePicker, FormMultiSelect } from "narasphere-ui/form";

<Form schema={schema} defaultValues={defaultValues} onSubmit={save}>
  <FormInput name="name" label="Name" />
  <FormDatePicker name="birthDate" label="Birth date" />
  <FormMultiSelect name="skills" label="Skills" options={skills} />
</Form>`}
      />

      <h2 id="list">All form fields</h2>
      <div className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
            <tr>
              <th className="px-4 py-3 font-semibold">Form field</th>
              <th className="px-4 py-3 font-semibold">Based on</th>
              <th className="px-4 py-3 font-semibold">Value</th>
            </tr>
          </thead>
          {sections.map((section) => (
            <tbody
              key={section}
              className="divide-y divide-slate-200 dark:divide-slate-800"
            >
              <tr className="bg-slate-50/60 dark:bg-slate-900/60">
                <td
                  colSpan={3}
                  className="px-4 py-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
                >
                  {section}
                </td>
              </tr>
              {componentDocs
                .filter((d) => d.section === section)
                .map((d) => (
                  <tr key={d.slug}>
                    <td className="px-4 py-2.5 font-mono text-[0.8125rem] font-medium text-brand dark:text-brand-light">
                      Form{d.title}
                    </td>
                    <td className="px-4 py-2.5">
                      <a href={`#/components/${d.slug}`}>{humanize(d.title)}</a>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[0.8125rem] text-slate-600 dark:text-slate-400">
                      {d.valueType}
                    </td>
                  </tr>
                ))}
            </tbody>
          ))}
        </table>
      </div>
      <p>
        Every component page also has an &ldquo;In a form&rdquo; section with a
        working example.
      </p>

      <h2 id="props">Props</h2>
      <p>Added to the props of the regular input:</p>
      <PropsTable rows={commonProps} />
      <p>
        Need to connect your own component? See{" "}
        <a href="#/form/custom-field">Custom Field</a>.
      </p>
    </>
  );
}
