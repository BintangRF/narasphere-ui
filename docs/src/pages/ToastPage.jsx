import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";

import ToastVariants from "../examples/toast/ToastVariants";
import variantsCode from "../examples/toast/ToastVariants.jsx?raw";
import ToastAction from "../examples/toast/ToastAction";
import actionCode from "../examples/toast/ToastAction.jsx?raw";
import ToastPromise from "../examples/toast/ToastPromise";
import promiseCode from "../examples/toast/ToastPromise.jsx?raw";
import ToastPersistent from "../examples/toast/ToastPersistent";
import persistentCode from "../examples/toast/ToastPersistent.jsx?raw";
import ToastPosition from "../examples/toast/ToastPosition";
import positionCode from "../examples/toast/ToastPosition.jsx?raw";
import ToastColors from "../examples/toast/ToastColors";
import colorsCode from "../examples/toast/ToastColors.jsx?raw";
import ToastTimer from "../examples/toast/ToastTimer";
import timerCode from "../examples/toast/ToastTimer.jsx?raw";

const functions = [
  {
    name: "toast(message, options?)",
    type: "string",
    description:
      "Show a toast with no icon. Returns its id. The message is text or any element.",
  },
  {
    name: "toast.success / .info / .warning",
    type: "string",
    description: "Same as toast(), with the icon and color of that variant.",
  },
  {
    name: "toast.error / toast.danger",
    type: "string",
    description: "Two names for the same red variant.",
  },
  {
    name: "toast.loading(message, options?)",
    type: "string",
    description:
      "A toast with a spinner that stays until you dismiss or replace it (duration is Infinity unless you set one).",
  },
  {
    name: "toast.promise(promise, messages, options?)",
    type: "Promise",
    description:
      "Shows messages.loading, then messages.success or messages.error when the promise settles. A message can be a function that receives the result or the error. Leave success or error out to just close the loading toast. Returns the same promise.",
  },
  {
    name: "toast.dismiss(id?)",
    type: "void",
    description: "Close one toast, or all of them when called without an id.",
  },
];

const options = [
  {
    name: "id",
    type: "string",
    description:
      "Your own id. Calling toast again with the same id replaces that toast (in the same place, with its time restarted) instead of adding a new one.",
  },
  {
    name: "description",
    type: "ReactNode",
    description: "Smaller text under the message.",
  },
  {
    name: "duration",
    type: "number",
    description:
      "Milliseconds before it closes. Infinity or 0 keeps it until it is closed. Default: the duration of the Toaster.",
  },
  {
    name: "action",
    type: "{ label: string, onClick: () => void }",
    description:
      "A button inside the toast. It runs onClick and closes the toast.",
  },
  {
    name: "position",
    type: `"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"`,
    description:
      "The corner of this toast. Default: the position of the Toaster. Toasts with different positions are on screen at the same time.",
  },
  {
    name: "timer",
    type: "boolean",
    description:
      "Show a bar that shrinks over the time left. Default: the timer setting of the Toaster (off). A toast that stays until it is closed has no bar.",
  },
  {
    name: "color",
    type: "string",
    description:
      "Any CSS color for this toast, instead of the color of its variant. A toast without a variant gets a colored border.",
  },
  {
    name: "closeButton",
    type: "boolean",
    description:
      "Show or hide the close button of this toast. Default: the Toaster setting.",
  },
  {
    name: "onDismiss",
    type: "(id: string) => void",
    description: "Called once when the toast closes, by time or by the user.",
  },
];

const toasterProps = [
  {
    name: "position",
    type: `"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"`,
    default: `"bottom-right"`,
    description:
      "The corner for toasts that do not set their own position. The newest one is always the closest to the edge. An unknown value falls back to bottom-right.",
  },
  {
    name: "duration",
    type: "number",
    default: "4000",
    description: "Milliseconds before a toast closes by itself.",
  },
  {
    name: "limit",
    type: "number",
    default: "5",
    description:
      "Most toasts on screen at once, counting all corners. Older ones close first.",
  },
  {
    name: "closeButton",
    type: "boolean",
    default: "true",
    description: "Show a close button on every toast.",
  },
  {
    name: "closeLabel",
    type: "string",
    default: `"Close"`,
    description:
      "Accessible name of the close button, for a screen reader. Translate it for your users.",
  },
  {
    name: "timer",
    type: "boolean",
    default: "false",
    description:
      "Show the timer bar on every toast that closes by itself. Optional: nothing is shown until you set it here or on a toast.",
  },
  {
    name: "label",
    type: "string",
    default: `"Notifications"`,
    description: "Name of the region for screen readers.",
  },
  {
    name: "className",
    type: "string",
    default: `""`,
    description:
      "Extra classes appended to the full-screen layer that holds the corners (it ignores the pointer, so it never blocks the page).",
  },
  {
    name: "...props",
    type: "HTMLAttributes<HTMLDivElement>",
    description: "Any native <div> attribute for the layer.",
  },
];

export default function ToastPage() {
  return (
    <>
      <h1>Toast</h1>
      <p className="lead">
        A short message that appears in a corner of the screen and goes away by
        itself. Call it from anywhere, inside or outside React.
      </p>

      <Preview code={variantsCode}>
        <ToastVariants />
      </Preview>

      <h2 id="usage">Usage</h2>
      <p>
        Mount <Code>Toaster</Code> <strong>once</strong>, near the root of your
        app and inside <Code>ThemeProvider</Code>. Then call <Code>toast</Code>{" "}
        wherever you need it.
      </p>
      <CodeBlock
        code={`import { Toaster, toast } from "narasphere-ui";

// once, in your root component
<ThemeProvider>
  <App />
  <Toaster />
</ThemeProvider>

// anywhere
toast.success("Changes saved");`}
      />
      <p>
        <Code>toast</Code> is a plain function, so it also works in an event
        handler, an API client or a query library&apos;s error callback. It does
        nothing on the server.
      </p>
      <Callout type="warning" title="One Toaster">
        <p>
          Every <Code>Toaster</Code> shows every toast, so two of them would
          show each message twice. Mount a single one.
        </p>
      </Callout>

      <h2 id="position">Position</h2>
      <p>
        Set the default corner on the <Code>Toaster</Code> with{" "}
        <Code>position</Code>, and override it for one toast with the{" "}
        <Code>position</Code> option. Toasts in different corners are on screen
        at the same time, and in every corner the newest toast is the closest to
        the edge. On a phone the toasts use the full width.
      </p>
      <CodeBlock
        code={`<Toaster position="top-center" />

toast("Saved");                                   // top-center
toast.error("Offline", { position: "bottom-left" }); // this one: bottom-left`}
      />
      <Preview code={positionCode}>
        <ToastPosition />
      </Preview>

      <h2 id="timer">Timer bar</h2>
      <p>
        A bar at the bottom of the toast shows how long is left. It is optional
        and nothing is shown until you set <Code>timer</Code>, on one toast or
        on the whole <Code>Toaster</Code> (<Code>&lt;Toaster timer /&gt;</Code>
        ). It takes the color of the variant, stops while the pointer is over
        the toasts or the keyboard focus is in them, and restarts when a toast
        is replaced. A toast that stays until it is closed has no bar, and with{" "}
        <Code>prefers-reduced-motion</Code> the bar is hidden.
      </p>
      <Preview code={timerCode}>
        <ToastTimer />
      </Preview>

      <h2 id="colors">Colors</h2>
      <p>
        Each variant has its own color. To color one toast differently, pass{" "}
        <Code>color</Code>, any CSS color. To change the colors of every toast
        and alert, see <a href="#/theming#status">Theming</a>.
      </p>
      <Preview code={colorsCode}>
        <ToastColors />
      </Preview>

      <h2 id="examples">More examples</h2>

      <h3 id="action">Description and action</h3>
      <Preview code={actionCode}>
        <ToastAction />
      </Preview>

      <h3 id="promise">Follow a promise</h3>
      <Preview code={promiseCode}>
        <ToastPromise />
      </Preview>

      <h3 id="persistent">Replace, keep and dismiss</h3>
      <p>
        Calling <Code>toast</Code> with the id of an existing toast replaces it,
        which is how a loading toast turns into a result.
      </p>
      <Preview code={persistentCode}>
        <ToastPersistent />
      </Preview>

      <h2 id="behavior">What it does for you</h2>
      <ul>
        <li>
          <strong>Time stops</strong> while the pointer is over the toasts or
          the keyboard focus is inside them, and continues with what was left
          (the timer bar stops too).
        </li>
        <li>
          <strong>Keyboard.</strong> Escape closes the toast that has the focus.
        </li>
        <li>
          <strong>Screen readers.</strong> The layer is a polite live region
          named by <Code>label</Code>. Warning and error toasts use{" "}
          <Code>role=&quot;alert&quot;</Code>.
        </li>
        <li>
          <strong>Above everything.</strong> It is drawn above dialogs, so a
          toast shown when a dialog closes (or while it is open) is visible.
        </li>
        <li>
          <strong>Motion.</strong> A short slide and fade. With{" "}
          <Code>prefers-reduced-motion</Code> there is no animation.
        </li>
      </ul>

      <h2 id="toast-api">The toast function</h2>
      <PropsTable rows={functions} />

      <h3 id="toast-options">Options</h3>
      <p>The second argument of every function above.</p>
      <PropsTable rows={options} />

      <h2 id="props">Toaster props</h2>
      <PropsTable rows={withCommonProps("Toaster", toasterProps)} />
    </>
  );
}
