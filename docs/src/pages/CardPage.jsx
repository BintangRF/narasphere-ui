import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";

import CardFooter from "../examples/card/CardFooter";
import footerCode from "../examples/card/CardFooter.jsx?raw";
import CardBasic from "../examples/card/CardBasic";
import basicCode from "../examples/card/CardBasic.jsx?raw";
import CardHeader from "../examples/card/CardHeader";
import headerCode from "../examples/card/CardHeader.jsx?raw";
import CardLoginForm from "../examples/card/CardLoginForm";
import loginFormCode from "../examples/card/CardLoginForm.jsx?raw";

const props = [
  {
    name: "title",
    type: "ReactNode",
    description: "Heading shown in the card header.",
  },
  {
    name: "description",
    type: "ReactNode",
    description: "Secondary text below the title.",
  },
  {
    name: "footer",
    type: "ReactNode",
    description:
      "Content of the footer bar, right-aligned (typically buttons).",
  },
  {
    name: "children",
    type: "ReactNode",
    description: "Card body. Children are stacked vertically with a gap.",
  },
  {
    name: "className",
    type: "string",
    default: `""`,
    description: "Extra classes appended to the outer element.",
  },
  {
    name: "...props",
    type: "HTMLAttributes<HTMLDivElement>",
    description: "Any native <div> attribute.",
  },
];

export default function CardPage() {
  return (
    <>
      <h1>Card</h1>
      <p className="lead">
        A container that groups related content, with optional header and
        footer.
      </p>

      <Preview code={footerCode}>
        <CardFooter />
      </Preview>

      <h2 id="usage">Usage</h2>
      <CodeBlock code={`import { Card } from "narasphere-ui";`} />
      <CodeBlock
        code={`<Card title="Title" description="Description" footer={<Button>Save</Button>}>
  Content
</Card>`}
      />
      <p>
        The header is rendered only when <Code>title</Code> or{" "}
        <Code>description</Code> is set, and the footer only when{" "}
        <Code>footer</Code> is set.
      </p>

      <h2 id="examples">Examples</h2>

      <h3 id="basic">Body only</h3>
      <Preview code={basicCode}>
        <CardBasic />
      </Preview>

      <h3 id="header">With header</h3>
      <Preview code={headerCode}>
        <CardHeader />
      </Preview>

      <h3 id="form">Form</h3>
      <p>
        Wrap the card in a <Code>{"<form>"}</Code> and use{" "}
        <Code>{`type="submit"`}</Code> on the footer button.
      </p>
      <Preview code={loginFormCode}>
        <CardLoginForm />
      </Preview>

      <h2 id="props">Props</h2>
      <PropsTable rows={withCommonProps("Card", props)} />
    </>
  );
}
