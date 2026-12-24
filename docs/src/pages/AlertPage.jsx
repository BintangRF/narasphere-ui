import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";

import AlertVariants from "../examples/alert/AlertVariants";
import variantsCode from "../examples/alert/AlertVariants.jsx?raw";
import AlertMessageOnly from "../examples/alert/AlertMessageOnly";
import messageOnlyCode from "../examples/alert/AlertMessageOnly.jsx?raw";
import AlertDismissible from "../examples/alert/AlertDismissible";
import dismissibleCode from "../examples/alert/AlertDismissible.jsx?raw";
import AlertAction from "../examples/alert/AlertAction";
import actionCode from "../examples/alert/AlertAction.jsx?raw";
import AlertCustomIcon from "../examples/alert/AlertCustomIcon";
import customIconCode from "../examples/alert/AlertCustomIcon.jsx?raw";
import AlertOnClick from "../examples/alert/AlertOnClick";
import onClickCode from "../examples/alert/AlertOnClick.jsx?raw";
import AlertFormValidation from "../examples/alert/AlertFormValidation";
import formValidationCode from "../examples/alert/AlertFormValidation.jsx?raw";
import AlertFormRHF from "../examples/alert/AlertFormRHF";
import formRHFCode from "../examples/alert/AlertFormRHF.jsx?raw";
import AlertUnsaved from "../examples/alert/AlertUnsaved";
import unsavedCode from "../examples/alert/AlertUnsaved.jsx?raw";
import AlertColors from "../examples/alert/AlertColors";
import colorsCode from "../examples/alert/AlertColors.jsx?raw";

const props = [
  {
    name: "variant",
    type: `"info" | "success" | "warning" | "danger"`,
    default: `"info"`,
    description: "Color and icon. An unknown value falls back to info.",
  },
  {
    name: "color",
    type: "string",
    description:
      "Any CSS color for this alert, instead of the color of its variant. The icon and the role stay.",
  },
  {
    name: "title",
    type: "ReactNode",
    description: "Bold first line.",
  },
  {
    name: "children",
    type: "ReactNode",
    description: "The message.",
  },
  {
    name: "icon",
    type: "ReactNode | false",
    description:
      "Replaces the icon of the variant. Pass false to hide the icon.",
  },
  {
    name: "action",
    type: "ReactNode",
    description: "Content below the message, usually one or two small buttons.",
  },
  {
    name: "onClose",
    type: "() => void",
    description:
      "Optional. Nothing is shown until you set it: then a close button appears and calls it. The alert does not hide itself, you decide what happens (see the example).",
  },
  {
    name: "showClose",
    type: "boolean",
    description: "Show the close button. Default: only when onClose is set.",
  },
  {
    name: "closeLabel",
    type: "string",
    default: `"Dismiss"`,
    description: "Accessible name of the close button.",
  },
  {
    name: "role",
    type: "string",
    description:
      'Default: "alert" for warning and danger, "status" for info and success.',
  },
  {
    name: "className",
    type: "string",
    default: `""`,
    description: "Extra classes appended to the root element.",
  },
  {
    name: "...props",
    type: "HTMLAttributes<HTMLDivElement>",
    description: "Any native <div> attribute.",
  },
];

export default function AlertPage() {
  return (
    <>
      <h1>Alert</h1>
      <p className="lead">
        A message with a status: information, a result, a warning or an error.
        It is part of the page and takes its own room, like a paragraph.
      </p>

      <Preview code={variantsCode}>
        <AlertVariants />
      </Preview>

      <h2 id="usage">Usage</h2>
      <CodeBlock code={`import { Alert } from "narasphere-ui";`} />
      <CodeBlock
        code={`<Alert variant="danger" title="Could not save">
  Check your connection and try again.
</Alert>`}
      />
      <p>
        An Alert stays until you stop rendering it. For a message that hangs
        over the page and closes by itself, use a{" "}
        <a href="#/components/toast">Toast</a>, which also keeps a message on
        screen (<Code>duration: Infinity</Code>) and shows a list in its{" "}
        <Code>description</Code>. For a question that needs an answer, use a{" "}
        <a href="#/components/dialog">Dialog</a>.
      </p>

      <h2 id="colors">Colors</h2>
      <p>
        Each variant has its own color. To color one alert differently, pass{" "}
        <Code>color</Code>, any CSS color. To change the colors of every alert
        and toast, see <a href="#/theming#status">Theming</a>.
      </p>
      <Preview code={colorsCode}>
        <AlertColors />
      </Preview>

      <h2 id="in-your-app">In your app</h2>
      <p>
        An Alert does not show or hide itself. You render it when something
        happens, so the pattern is always the same: keep the result in state,
        and render the Alert from that state.
      </p>

      <h3 id="on-click">After a button click</h3>
      <p>
        Show the result of an action. The danger alert has a retry action, and
        both have a close button through <Code>onClose</Code>.
      </p>
      <Preview code={onClickCode}>
        <AlertOnClick />
      </Preview>

      <h3 id="form-validation">Form validation summary</h3>
      <p>
        Put a danger alert at the top of a form that lists what to fix, next to
        the <Code>error</Code> under each field. Submit the form empty to see
        it.
      </p>
      <Preview code={formValidationCode}>
        <AlertFormValidation />
      </Preview>

      <h3 id="form-rhf">React Hook Form: validation and server errors</h3>
      <p>
        With <Code>narasphere-ui/form</Code>, <Code>onInvalid</Code> gives you
        the validation errors for a summary, and{" "}
        <Code>form.setError(&quot;root&quot;, ...)</Code> keeps an error that
        belongs to the whole form, such as a wrong password from the server. Use
        a different password than <Code>password123</Code> to see it.
      </p>
      <Preview code={formRHFCode}>
        <AlertFormRHF />
      </Preview>

      <h3 id="conditional">Shown while a condition is true</h3>
      <p>
        An alert that depends on state needs no close button: it goes away when
        the condition is no longer true. Change the text to see it.
      </p>
      <Preview code={unsavedCode}>
        <AlertUnsaved />
      </Preview>

      <h2 id="examples">More examples</h2>

      <h3 id="message-only">Message only, without icon</h3>
      <Preview code={messageOnlyCode}>
        <AlertMessageOnly />
      </Preview>

      <h3 id="dismissible">Dismissible</h3>
      <p>
        Pass <Code>onClose</Code> to show a close button. Remove the alert from
        the page (or hide it) in that function.
      </p>
      <Preview code={dismissibleCode}>
        <AlertDismissible />
      </Preview>

      <h3 id="action">With actions</h3>
      <Preview code={actionCode}>
        <AlertAction />
      </Preview>

      <h3 id="icon">Custom icon</h3>
      <Preview code={customIconCode}>
        <AlertCustomIcon />
      </Preview>

      <h2 id="accessibility">Accessibility</h2>
      <p>
        A warning or danger alert has <Code>role=&quot;alert&quot;</Code>, so a
        screen reader announces it as soon as it appears. Info and success use{" "}
        <Code>role=&quot;status&quot;</Code>, which waits for a pause. Pass{" "}
        <Code>role</Code> to change it. The icon is hidden from screen readers,
        so the title or the message must say what happened.
      </p>

      <h2 id="props">Props</h2>
      <PropsTable rows={withCommonProps("Alert", props)} />
    </>
  );
}
