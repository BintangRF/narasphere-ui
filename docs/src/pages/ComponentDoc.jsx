import { Fragment } from "react";
import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";
import { getExample } from "../examples";
import { humanize } from "../humanize";

function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** Generic documentation page driven by an entry from content/components.jsx. */
export default function ComponentDoc({ doc }) {
  // Inputs have a value and a form version; display components do not.
  const isInput = Boolean(doc.valueType);
  const isRegister = doc.rhf === "register";

  return (
    <>
      <h1>{humanize(doc.title)}</h1>
      <p className="lead">{doc.description}</p>
      {isInput && (
        <p className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-slate-200 dark:border-slate-800 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-400">
            RHF: {isRegister ? "register()" : "<Controller>"}
          </span>
          <span className="rounded-full border border-slate-200 dark:border-slate-800 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-400">
            Value: <span className="font-mono">{doc.valueType}</span>
          </span>
        </p>
      )}

      <Example path={doc.hero} />

      <h2 id="usage">Usage</h2>
      <CodeBlock code={`import { ${doc.title} } from "narasphere-ui";`} />
      <CodeBlock code={doc.usage} />
      {doc.notes}

      {doc.examples?.length > 0 && (
        <>
          <h2 id="examples">Examples</h2>
          {doc.examples.map((ex) => (
            <Fragment key={ex.example}>
              <h3 id={slug(ex.title)}>{ex.title}</h3>
              {ex.description && <p>{ex.description}</p>}
              <Example path={ex.example} />
            </Fragment>
          ))}
        </>
      )}

      {isInput && (
        <>
          <h2 id="forms">In a form</h2>
          <p>
            Inside a <a href="#/form">{"<Form>"}</a>, use{" "}
            <Code>{`Form${doc.title}`}</Code> from{" "}
            <Code>narasphere-ui/form</Code>. It takes the same props plus{" "}
            <Code>name</Code>, and handles validation, error messages and the
            value type (<Code>{doc.valueType}</Code>) for you:
          </p>
          <CodeBlock
            code={`import { Form${doc.title} } from "narasphere-ui/form";

<Form${doc.title} name="fieldName" label="Label" />`}
          />
          {doc.rhfExample && <Example path={doc.rhfExample} />}
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Not using <Code>{"<Form>"}</Code>? <Code>{doc.title}</Code> is a
            regular input and works with any form library or plain state (see{" "}
            <a href="#/form/without-form">Without Form</a>). With React Hook
            Form directly,{" "}
            {isRegister ? (
              <>
                spread <Code>{'register("name")'}</Code> onto it
                {doc.rhfNote ? <> ({doc.rhfNote})</> : null}.
              </>
            ) : (
              <>
                wrap it in a <Code>{"<Controller>"}</Code> and spread{" "}
                <Code>{"{...field}"}</Code>.
              </>
            )}
          </p>
        </>
      )}

      <h2 id="props">Props</h2>
      <PropsTable
        rows={withCommonProps(doc.title, doc.props, { color: doc.color })}
      />
      {doc.nativeProps && (
        <p className="text-sm text-slate-500">
          Any other prop is passed to the underlying{" "}
          <Code>{doc.nativeProps}</Code> element.
        </p>
      )}
      {doc.extra}
    </>
  );
}
