import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { getExample } from "../examples";

function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}

const componentProps = [
  {
    name: "errorFallback",
    type: "ReactNode | ({ error, reset, name, label }) => ReactNode",
    description: "Replaces the default fallback for this component.",
  },
  {
    name: "onComponentError",
    type: "(error, info) => void",
    description:
      "Called when this component crashes. info.component holds its name.",
  },
];

const boundaryProps = [
  { name: "children", type: "ReactNode", description: "Content to protect." },
  {
    name: "name",
    type: "string",
    default: `"This component"`,
    description:
      "Passed to error handlers. Shown in the default fallback when there is no label.",
  },
  {
    name: "label",
    type: "string",
    description:
      "Shown in the default fallback instead of name, e.g. a field's label. Library components fill this in from their own label prop.",
  },
  {
    name: "fallback",
    type: "ReactNode | ({ error, reset, name, label }) => ReactNode",
    description: "What to render after a crash. Call reset() to try again.",
  },
  {
    name: "onError",
    type: "(error, info) => void",
    description: "Called once per crash.",
  },
  {
    name: "resetKeys",
    type: "unknown[]",
    description:
      "When any value changes, the boundary resets and renders the children again.",
  },
  { name: "onReset", type: "() => void", description: "Called after a reset." },
];

export default function ErrorHandling() {
  return (
    <>
      <h1>Error handling</h1>
      <p className="lead">
        Every component has its own error boundary. If one crashes, only that
        component is replaced by a small message and the rest of the page keeps
        working.
      </p>

      <Example path="errors/BrokenComponent" />

      <h2 id="how">How it works</h2>
      <ul>
        <li>
          Each exported component is wrapped in an error boundary automatically.
          There is nothing to set up.
        </li>
        <li>
          When a component throws while rendering (a bad prop, a logic bug,
          unexpected data), it shows{" "}
          <em>&ldquo;Country could not be displayed. Try again&rdquo;</em> in
          its place. The name comes from the component&apos;s <Code>label</Code>{" "}
          prop. Without a label it uses the component name, for example
          &ldquo;SelectDropdown could not be displayed&rdquo;. The layout, the
          other components and the page stay usable.
        </li>
        <li>
          <strong>Try again</strong> renders the component again. The boundary
          also retries by itself when a simple prop (string, number, boolean)
          changes.
        </li>
        <li>
          Refs still work, so <Code>register()</Code> and{" "}
          <Code>{"<Controller>"}</Code> behave exactly as before.
        </li>
      </ul>

      <h2 id="custom-fallback">Custom fallback</h2>
      <p>
        Pass <Code>errorFallback</Code> to any component to show your own
        message, and <Code>onComponentError</Code> to be notified:
      </p>
      <Example path="errors/CustomFallback" />

      <h2 id="logging">Logging errors</h2>
      <p>
        Register one handler for every component, for example to report errors
        to Sentry. Call it once, at app start:
      </p>
      <CodeBlock
        title="src/main.jsx"
        code={`import { setErrorHandler } from "narasphere-ui";

setErrorHandler((error, info) => {
  // info.component is the name of the component that crashed, e.g. "DatePicker"
  Sentry.captureException(error, { extra: info });
});`}
      />

      <h2 id="own-components">Protecting your own components</h2>
      <p>
        Use <Code>{"<ErrorBoundary>"}</Code> around any part of your app. Click
        the button three times:
      </p>
      <Example path="errors/OwnBoundary" />
      <p>
        Or wrap a component once with <Code>withErrorBoundary</Code>. This is
        exactly how the library wraps its own components:
      </p>
      <CodeBlock
        code={`import { withErrorBoundary } from "narasphere-ui";

function ProductCard(props) { /* … */ }

export default withErrorBoundary(ProductCard, "ProductCard");`}
      />

      <h2 id="limits">What it can&apos;t catch</h2>
      <p>
        Error boundaries are a React feature and catch errors thrown while
        rendering. They do not catch:
      </p>
      <ul>
        <li>
          Errors inside event handlers (<Code>onClick</Code>,{" "}
          <Code>onSubmit</Code>). Use <Code>try / catch</Code> there.
        </li>
        <li>
          Async errors (<Code>fetch</Code>, <Code>setTimeout</Code>, promises)
          unless you store the error in state and throw it during render.
        </li>
        <li>
          Syntax errors. These stop the build (or the dev server shows them), so
          they never reach the browser in production.
        </li>
      </ul>
      <Callout title="ThemeProvider is not wrapped">
        <p>
          <Code>ThemeProvider</Code> wraps your whole app, so a boundary there
          would replace the entire page. Add your own{" "}
          <Code>{"<ErrorBoundary>"}</Code> at the app root if you want a
          page-level fallback too.
        </p>
      </Callout>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        In development, React still logs the original error to the console so
        you can find the bug.
      </p>

      <h2 id="api">API</h2>
      <h3 id="component-props">Props on every component</h3>
      <PropsTable rows={componentProps} />
      <h3 id="boundary-props">ErrorBoundary</h3>
      <PropsTable rows={boundaryProps} />
    </>
  );
}
