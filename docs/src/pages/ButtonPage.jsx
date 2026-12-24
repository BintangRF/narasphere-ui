import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";

import ButtonVariants from "../examples/button/ButtonVariants";
import variantsCode from "../examples/button/ButtonVariants.jsx?raw";
import ButtonCustomSize from "../examples/button/ButtonCustomSize";
import customSizeCode from "../examples/button/ButtonCustomSize.jsx?raw";
import ButtonDisabled from "../examples/button/ButtonDisabled";
import disabledCode from "../examples/button/ButtonDisabled.jsx?raw";
import ButtonWithIcon from "../examples/button/ButtonWithIcon";
import withIconCode from "../examples/button/ButtonWithIcon.jsx?raw";
import ButtonLoading from "../examples/button/ButtonLoading";
import loadingCode from "../examples/button/ButtonLoading.jsx?raw";
import ButtonCustom from "../examples/button/ButtonCustom";
import customCode from "../examples/button/ButtonCustom.jsx?raw";

const props = [
  {
    name: "variant",
    type: `"primary" | "secondary" | "outline" | "danger"`,
    default: `"primary"`,
    description: "Visual style of the button.",
  },
  {
    name: "type",
    type: `"button" | "submit" | "reset"`,
    default: `"button"`,
    description:
      'Native button type. Defaults to "button" so it never submits a form by accident.',
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description: "Disables interaction and dims the button.",
  },
  {
    name: "loading",
    type: "boolean",
    default: "false",
    description:
      "Shows a spinner before the content and blocks clicks while it is set. The button keeps its look and its focus.",
  },
  {
    name: "loadingText",
    type: "ReactNode",
    description:
      "Replaces the children while loading. Nothing changes unless you set it.",
  },
  {
    name: "className",
    type: "string",
    default: `""`,
    description: "Extra classes appended to the button.",
  },
  {
    name: "children",
    type: "ReactNode",
    description: "Button content: text, icons, or both.",
  },
  {
    name: "...props",
    type: "ButtonHTMLAttributes",
    description: "Any other native <button> attribute (onClick, aria-*, etc.).",
  },
];

export default function ButtonPage() {
  return (
    <>
      <h1>Button</h1>
      <p className="lead">
        Displays a button that triggers an action when clicked.
      </p>

      <Preview code={variantsCode}>
        <ButtonVariants />
      </Preview>

      <h2 id="usage">Usage</h2>
      <CodeBlock code={`import { Button } from "narasphere-ui";`} />
      <CodeBlock
        code={`<Button onClick={() => console.log("clicked")}>Click me</Button>`}
      />

      <h2 id="examples">Examples</h2>

      <h3 id="sizes">Size</h3>
      <p>
        A button has one size, set inside it and already responsive. To change
        it, put classes in <Code>className</Code>, for example{" "}
        <Code>h-12 px-8 text-base</Code>: they win over the button&apos;s own.
        See <a href="#/customizing#sizes">Customizing</a>.
      </p>
      <Preview code={customSizeCode}>
        <ButtonCustomSize />
      </Preview>

      <h3 id="disabled">Disabled</h3>
      <Preview code={disabledCode}>
        <ButtonDisabled />
      </Preview>

      <h3 id="icon">With icon</h3>
      <p>
        Place an icon next to the label. For icon-only buttons, add an{" "}
        <Code>aria-label</Code> so screen readers can announce it.
      </p>
      <Preview code={withIconCode}>
        <ButtonWithIcon />
      </Preview>

      <h3 id="loading">Loading state</h3>
      <p>
        <Code>loading</Code> shows a spinner and ignores clicks, so a request is
        never sent twice, and a submit button does not submit again. Unlike{" "}
        <Code>disabled</Code> it does not dim the button, and the focus stays.
        Add <Code>loadingText</Code> to change the text meanwhile.
      </p>
      <Preview code={loadingCode}>
        <ButtonLoading />
      </Preview>

      <h3 id="custom">Custom className</h3>
      <p>
        <Code>className</Code> is appended to the button&apos;s classes. Use it
        for the width (<Code>w-full</Code>), the corners (
        <Code>rounded-full</Code>), the border or the margin. To change colors,
        see <a href="#/theming">Theming</a>.
      </p>
      <Preview code={customCode}>
        <ButtonCustom />
      </Preview>

      <h2 id="props">Props</h2>
      <PropsTable rows={withCommonProps("Button", props)} />
    </>
  );
}
