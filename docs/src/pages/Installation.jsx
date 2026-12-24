import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import { PACKAGE_NAME, VERSION } from "../config";

export default function Installation() {
  return (
    <>
      <h1>Installation</h1>
      <p className="lead">
        Add {PACKAGE_NAME} to an existing React project in two steps.
      </p>

      <h2 id="requirements">Requirements</h2>
      <ul>
        <li>
          React <Code>18</Code> or newer (<Code>react</Code> and{" "}
          <Code>react-dom</Code> are peer dependencies and are not bundled).
        </li>
        <li>
          Any bundler that can import CSS files, such as Vite, Next.js or Create
          React App.
        </li>
        <li>
          Tailwind CSS is <strong>not</strong> required.
        </li>
      </ul>

      <h2 id="install">1. Install the package</h2>
      <CodeBlock language="bash" code={`npm install ${PACKAGE_NAME}`} />
      <p>
        Using another package manager? <Code>{`yarn add ${PACKAGE_NAME}`}</Code>{" "}
        or <Code>{`pnpm add ${PACKAGE_NAME}`}</Code> work too.
      </p>

      <h2 id="styles">2. Import the stylesheet</h2>
      <p>
        Import <Code>{`${PACKAGE_NAME}/style.css`}</Code> <strong>once</strong>,
        at the root of your app (for example <Code>src/main.jsx</Code>):
      </p>
      <CodeBlock
        title="src/main.jsx"
        code={`import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "${PACKAGE_NAME}/style.css";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);`}
      />
      <Callout title="Using Next.js (App Router)?">
        <p>
          Import the stylesheet in <Code>app/layout.jsx</Code>. Components that
          use state or event handlers must live in a file marked with{" "}
          <Code>{`"use client"`}</Code>.
        </p>
      </Callout>

      <h2 id="usage">3. Use the components</h2>
      <CodeBlock
        title="src/App.jsx"
        code={`import { Button, Card, Input } from "${PACKAGE_NAME}";

export default function App() {
  return (
    <Card title="Login" footer={<Button>Submit</Button>}>
      <Input label="Username" placeholder="Enter username" />
    </Card>
  );
}`}
      />

      <h2 id="local">Testing a local build</h2>
      <p>
        Before a release is published, you can install the library from a packed
        archive. In the library folder run:
      </p>
      <CodeBlock
        language="bash"
        code={`npm run build
npm pack`}
      />
      <p>
        This creates <Code>{`${PACKAGE_NAME}-${VERSION}.tgz`}</Code>. Then
        install it in another project:
      </p>
      <CodeBlock
        language="bash"
        code={`npm install ../${PACKAGE_NAME}/${PACKAGE_NAME}-${VERSION}.tgz`}
      />
      <Callout type="warning" title="Re-install after every change">
        <p>
          The archive is a snapshot. After editing the library, run{" "}
          <Code>npm run build</Code> and <Code>npm pack</Code> again, then
          re-run the install command.
        </p>
      </Callout>

      <h2 id="examples-note">A note on the examples</h2>
      <p>
        The examples in these docs use a few Tailwind classes for{" "}
        <em>layout</em> around the components (for example{" "}
        <Code>w-full max-w-sm</Code> or <Code>grid gap-4</Code>). Those are not
        part of the library. If your project doesn&apos;t use Tailwind, replace
        them with your own CSS.
      </p>
    </>
  );
}
