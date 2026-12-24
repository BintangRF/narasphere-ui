import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import RefTable from "../components/RefTable";
import { getExample } from "../examples";

function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}

export default function Customizing() {
  return (
    <>
      <h1>Customizing</h1>
      <p className="lead">
        Everything that is not a color: size, height, width, thickness, spacing
        and corners. You change it with a class, on one component.
      </p>

      <h2 id="rule">One rule for every component</h2>
      <RefTable
        columns={["I want to change", "Use"]}
        rows={[
          [
            "The colors",
            <>
              The <Code>color</Code> prop or a CSS variable. See{" "}
              <a href="#/theming">Theming</a>.
            </>,
          ],
          [
            "The size, height, width, thickness, padding or corners of a component",
            <>
              <Code>className</Code>
            </>,
          ],
          [
            "The width or the margin of a whole field (label, box and hint)",
            <>
              <Code>wrapperClassName</Code>
            </>,
          ],
        ]}
      />
      <p>
        There is no <Code>size</Code> prop, no CSS variable for a size, and no
        part names or selectors to learn. A component already has a size, set
        inside it and responsive (a step smaller below <Code>40rem</Code>), so
        it is ready to use as it is.
      </p>

      <h2 id="classname">className and wrapperClassName</h2>
      <ul>
        <li>
          <Code>className</Code> goes to the component itself, the part you see.
          For a button it is the button, for an input the bordered box, for a
          checkbox the box, for a switch the track, for a slider the bar and for
          a rating the row of stars.
        </li>
        <li>
          <Code>wrapperClassName</Code> goes to the whole field: the label, the
          box and the hint. Every field has it.
        </li>
        <li>
          The <Code>className</Code> row in the props table of each component
          says which element it is.
        </li>
        <li>
          Your classes win over the library&apos;s at every screen width,
          whether your stylesheet loads before or after{" "}
          <Code>narasphere-ui/style.css</Code>. Breakpoints work too, for
          example <Code>md:h-14</Code> or <Code>max-sm:w-full</Code>. The hover,
          focus and disabled looks keep the library&apos;s own rules, so use{" "}
          <Code>color</Code> or the variables for colors.
        </li>
      </ul>
      <CodeBlock
        language="jsx"
        code={`<Input label="Email" wrapperClassName="max-w-xs" />
<Input label="Email" className="h-14 border-2 text-lg" />
<Button className="w-full">Save</Button>`}
      />
      <Example path="customizing/WhichClass" />

      <h2 id="sizes">Size, height, width and thickness</h2>
      <RefTable
        columns={["I want", "Put in className", "On"]}
        rows={[
          [
            "Taller or shorter",
            <Code key="h">h-8, h-14</Code>,
            "Button, Input, Select and every other field",
          ],
          [
            "Wider or narrower",
            <Code key="w">w-64, max-w-sm, w-full</Code>,
            <>
              Any component. For a field, use <Code>wrapperClassName</Code> to
              move the label and the hint with it
            </>,
          ],
          [
            "Bigger or smaller text",
            <Code key="t">text-xs, text-lg</Code>,
            "Any component",
          ],
          [
            "More or less padding",
            <Code key="p">px-8, py-3</Code>,
            "Button, Badge, Card, Alert",
          ],
          [
            "A thicker or thinner border",
            <Code key="b">border, border-2, border-4</Code>,
            "Button, Card, and the box of a field",
          ],
          [
            "A thicker or thinner bar",
            <Code key="bar">h-1, h-3</Code>,
            <>
              <Code>Slider</Code>, <Code>RangeSlider</Code>,{" "}
              <Code>Progress</Code>
            </>,
          ],
          [
            "A bigger or smaller box",
            <Code key="s">size-6, w-14 h-8</Code>,
            <>
              <Code>Checkbox</Code> (the tick follows), <Code>Switch</Code> (the
              thumb follows), <Code>Avatar</Code>, <Code>Spinner</Code>
            </>,
          ],
          [
            "Bigger or smaller stars",
            <Code key="r">text-2xl, text-4xl</Code>,
            <Code key="rating">Rating</Code>,
          ],
          [
            "Rounder or squarer corners",
            <Code key="rd">rounded-none, rounded-full</Code>,
            "Any component. The default is 0.5rem",
          ],
        ]}
      />
      <Example path="customizing/CustomSizes" />
      <p>
        A field has a fixed height, so use <Code>h-*</Code> and not{" "}
        <Code>py-*</Code>. <Code>TagInput</Code> and <Code>MultiSelect</Code>{" "}
        grow with their tags: use <Code>min-h-*</Code> for their smallest
        height.
      </p>

      <h2 id="parts">Parts inside a component</h2>
      <p>
        Some components are made of many parts, such as the options of a group
        or the boxes of a code input. Their <Code>className</Code> is the
        container. To change every part, use Tailwind&apos;s child selector{" "}
        <Code>{"[&>*]:"}</Code> or the element name, for example{" "}
        <Code>{"[&_input]:"}</Code>.
      </p>
      <RefTable
        columns={["Component", "Put in className", "It changes"]}
        rows={[
          [
            <Code key="ag">AvatarGroup</Code>,
            <Code key="ag-c">{"[&>*]:size-12 [&>*]:text-base"}</Code>,
            "Every avatar and the +N",
          ],
          [
            <Code key="otp">OTPInput</Code>,
            <Code key="otp-c">{"[&>*]:h-16 [&>*]:w-14 [&>*]:text-2xl"}</Code>,
            "Every box (gap-* changes the space between them)",
          ],
          [
            <Code key="cg">CheckboxGroup</Code>,
            <Code key="cg-c">{"[&_input]:size-6"}</Code>,
            "Every checkbox, the tick follows",
          ],
          [
            <Code key="rg">RadioGroup</Code>,
            <Code key="rg-c">{"[&_input]:size-6"}</Code>,
            "Every radio, the dot follows",
          ],
          [
            <Code key="sc">SegmentedControl</Code>,
            <Code key="sc-c">{"[&>*]:min-h-12 [&>*]:px-6"}</Code>,
            "Every option",
          ],
          [
            <Code key="sl">Slider</Code>,
            <Code key="sl-c">{"[&>[role=slider]]:size-6"}</Code>,
            "The thumb",
          ],
        ]}
      />

      <h2 id="shape">Corners, fonts and spacing</h2>
      <ul>
        <li>
          <strong>Corners.</strong> They are fixed at <Code>0.5rem</Code> and
          there is no CSS variable for them. Put a <Code>rounded-*</Code> class
          in <Code>className</Code>: <Code>rounded-none</Code> makes one
          component square, <Code>rounded-full</Code> makes a pill.
          <CodeBlock
            language="jsx"
            code={`<Button className="rounded-full">Pill</Button>
<Input className="rounded-none" />`}
          />
        </li>
        <li>
          <strong>Fonts.</strong> The components do not set a font family. They
          inherit it from the page, so set <Code>font-family</Code> on{" "}
          <Code>body</Code> and every control follows.
        </li>
        <li>
          <strong>Spacing.</strong> The gaps inside a component are fixed. Space
          between components is yours: use <Code>wrapperClassName</Code> or{" "}
          <Code>className</Code> with <Code>m-*</Code>, or a <Code>gap-*</Code>{" "}
          on the parent.
        </li>
      </ul>

      <h2 id="field">Your own control inside a field</h2>
      <p>
        <Code>Field</Code> is the label, hint and error wrapper that every input
        uses. Put your own element inside it and you get the same label, hint
        and error look, and the <Code>color</Code> prop:
      </p>
      <CodeBlock
        language="jsx"
        code={`import { Field } from "narasphere-ui";

<Field label="Rating" hint="From 1 to 5" color="#8b5cf6">
  <MyStars />
</Field>`}
      />

      <h2 id="limits">What cannot be customized</h2>
      <ul>
        <li>
          <strong>The label, the hint and the popovers.</strong> The text around
          a field and the open list or calendar cannot be styled one by one.
          Their colors come from the variables and the <Code>color</Code> prop.
          For a very different look, build your own control inside a{" "}
          <Code>Field</Code>.
        </li>
        <li>
          <strong>The structure.</strong> The order of label, control and hint
          cannot change.
        </li>
        <li>
          <strong>Behavior.</strong> How a component behaves, such as which
          columns a time picker shows or how tall an open list can get, is set
          by props like <Code>precision</Code> and <Code>maxHeight</Code>.
        </li>
      </ul>
    </>
  );
}
