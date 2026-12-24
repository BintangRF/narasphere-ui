import Callout from "../components/Callout";
import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import PropsTable from "../components/PropsTable";
import { withCommonProps } from "../components/commonProps";

import DialogBasic from "../examples/dialog/DialogBasic";
import basicCode from "../examples/dialog/DialogBasic.jsx?raw";
import DialogTrigger from "../examples/dialog/DialogTrigger";
import triggerCode from "../examples/dialog/DialogTrigger.jsx?raw";
import DialogConfirm from "../examples/dialog/DialogConfirm";
import confirmCode from "../examples/dialog/DialogConfirm.jsx?raw";
import DialogForm from "../examples/dialog/DialogForm";
import formCode from "../examples/dialog/DialogForm.jsx?raw";
import DialogWidth from "../examples/dialog/DialogWidth";
import widthCode from "../examples/dialog/DialogWidth.jsx?raw";
import DialogScroll from "../examples/dialog/DialogScroll";
import scrollCode from "../examples/dialog/DialogScroll.jsx?raw";
import DialogNested from "../examples/dialog/DialogNested";
import nestedCode from "../examples/dialog/DialogNested.jsx?raw";
import DialogPlacement from "../examples/dialog/DialogPlacement";
import placementCode from "../examples/dialog/DialogPlacement.jsx?raw";
import DialogControlled from "../examples/dialog/DialogControlled";
import controlledCode from "../examples/dialog/DialogControlled.jsx?raw";

const functions = [
  {
    name: "dialog.open(id, data?)",
    type: "void",
    description:
      "Open the dialog with this id. data is any value: the dialog reads it back with useDialog(id).data. Opening a dialog that is already open with other data replaces the data.",
  },
  {
    name: "dialog.close(id?)",
    type: "void",
    description:
      "Close the dialog with this id, or every open dialog when called without an id.",
  },
  {
    name: "dialog.toggle(id, data?)",
    type: "void",
    description: "Open it when it is closed, close it when it is open.",
  },
  {
    name: "dialog.isOpen(id)",
    type: "boolean",
    description:
      "Whether the dialog is open right now. It does not re-render anything: to react to it, use useDialog.",
  },
  {
    name: "useDialog(id)",
    type: "{ isOpen, data, open, close, toggle }",
    description:
      "A hook for a component that must re-render with the dialog: isOpen and data are the current values, open(data?), close() and toggle(data?) are bound to the id. The data is kept while the dialog closes, so the content does not change during the exit animation.",
  },
];

const props = [
  {
    name: "id",
    type: "string",
    description:
      "Gives the dialog a global open state, so no useState is needed: dialog.open(id) opens it and dialog.close(id) closes it, from anywhere. Escape, the close button and a backdrop click close it too. Use a different id for each dialog.",
  },
  {
    name: "trigger",
    type: "ReactElement",
    description:
      "An element, usually a Button, that opens the dialog when clicked. It gets aria-haspopup and aria-expanded, and gets the focus back when the dialog closes. Works with an id too.",
  },
  {
    name: "open",
    type: "boolean",
    description:
      "Controlled: you own the open state. Use it with onOpenChange. It wins over id.",
  },
  {
    name: "defaultOpen",
    type: "boolean",
    default: "false",
    description:
      "Starts open. Only for a dialog that has neither id nor open: with an id, open it with dialog.open(id).",
  },
  {
    name: "onOpenChange",
    type: "(open: boolean) => void",
    description:
      "Called when the dialog asks to open or close: Escape, the close button, a click on the backdrop or the trigger. It is called with an id too.",
  },
  {
    name: "title",
    type: "ReactNode",
    description:
      "Heading of the dialog. It names the dialog for screen readers. Without a title, pass aria-label.",
  },
  {
    name: "description",
    type: "ReactNode",
    description:
      "Text under the title. It describes the dialog for screen readers.",
  },
  {
    name: "children",
    type: "ReactNode",
    description:
      "The body. The body section is only rendered when there are children.",
  },
  {
    name: "footer",
    type: "ReactNode",
    description:
      "Content of the footer bar, right-aligned (typically buttons). Wraps on narrow screens.",
  },
  {
    name: "placement",
    type: `"center" | "top" | "left" | "right"`,
    default: `"center"`,
    description:
      "Where the box sits. left and right make a drawer (full height, max 20rem wide); top is a window near the top of the screen. An unknown value is center.",
  },
  {
    name: "role",
    type: `"dialog" | "alertdialog"`,
    default: `"dialog"`,
    description:
      'Use "alertdialog" for a question that needs an answer, such as confirming a delete. A click on the backdrop then does not close it (see closeOnOverlayClick).',
  },
  {
    name: "showClose",
    type: "boolean",
    default: "true",
    description: "Show the close button in the top right corner.",
  },
  {
    name: "closeLabel",
    type: "string",
    default: `"Close"`,
    description: "Accessible name of the close button.",
  },
  {
    name: "closeOnOverlayClick",
    type: "boolean",
    default: `true (false for role="alertdialog")`,
    description:
      "Close when the backdrop is clicked. The press and the release must both be on the backdrop, so selecting text and letting go outside the box does not close it.",
  },
  {
    name: "closeOnEscape",
    type: "boolean",
    default: "true",
    description: "Close when Escape is pressed.",
  },
  {
    name: "container",
    type: "HTMLElement",
    default: "document.body",
    description:
      "Where the dialog is drawn. Only needed for a scoped theme, see the note below.",
  },
  {
    name: "className",
    type: "string",
    default: `""`,
    description: "Extra classes appended to the dialog box.",
  },
  {
    name: "...props",
    type: "HTMLAttributes<HTMLDivElement>",
    description:
      "Any native <div> attribute for the dialog box (aria-label, data-*...).",
  },
];

export default function DialogPage() {
  return (
    <>
      <h1>Dialog</h1>
      <p className="lead">
        A window on top of the page that asks for attention. The page behind it
        cannot be scrolled or reached with the keyboard until it closes.
      </p>

      <Preview code={basicCode}>
        <DialogBasic />
      </Preview>

      <h2 id="usage">Usage</h2>
      <CodeBlock code={`import { Dialog, dialog } from "narasphere-ui";`} />
      <p>
        Give the dialog an <Code>id</Code>. Its open state is then global, so
        you do not create any state: open and close it by id from any component,
        an event handler or plain code.
      </p>
      <CodeBlock
        code={`<Button onClick={() => dialog.open("invite")}>Invite</Button>

<Dialog
  id="invite"
  title="Invite your team"
  footer={<Button onClick={() => dialog.close("invite")}>Done</Button>}
>
  Content
</Dialog>`}
      />
      <p>
        The button and the dialog do not have to be near each other, or even in
        the same file. Put the <Code>Dialog</Code> where it belongs (next to the
        data it shows) and call <Code>dialog.open</Code> from wherever the
        action happens.
      </p>

      <h2 id="examples">Examples</h2>

      <h3 id="trigger">With a trigger</h3>
      <p>
        For a button and a dialog that live together, <Code>trigger</Code> needs
        no id and no code to open it.
      </p>
      <Preview code={triggerCode}>
        <DialogTrigger />
      </Preview>

      <h3 id="confirm">Confirm a destructive action</h3>
      <p>
        <Code>role=&quot;alertdialog&quot;</Code> tells assistive technology
        that the user must answer. A click on the backdrop does not dismiss it.
        Give the focus to the safe choice with <Code>autoFocus</Code>. One
        dialog serves every row: each button passes its own project as the
        second argument of <Code>dialog.open</Code>, and the dialog reads it
        with <Code>useDialog</Code>.
      </p>
      <Preview code={confirmCode}>
        <DialogConfirm />
      </Preview>

      <h3 id="form">Form inside a dialog</h3>
      <p>
        Dropdowns and date pickers open inside the dialog without being cut off,
        because the whole dialog scrolls instead of its body. The fields live in
        a child component, so they start empty each time the dialog opens.
      </p>
      <Preview code={formCode}>
        <DialogForm />
      </Preview>

      <h3 id="sizes">Width</h3>
      <p>
        The dialog is at most 32rem wide and never wider than the screen. For
        another width, put a <Code>max-w-*</Code> class in{" "}
        <Code>className</Code>, which lands on the panel.
      </p>
      <Preview code={widthCode}>
        <DialogWidth />
      </Preview>

      <h3 id="placement">Drawer and top window</h3>
      <p>
        <Code>placement</Code> is "center" (default), "top" (a window near the
        top, for a search), or "left" and "right": a panel along the edge, full
        height, that slides in. It is the same dialog, so the focus trap, Escape
        and the backdrop work as before.
      </p>
      <Preview code={placementCode}>
        <DialogPlacement />
      </Preview>

      <h3 id="scroll">Long content</h3>
      <Preview code={scrollCode}>
        <DialogScroll />
      </Preview>

      <h3 id="nested">A dialog on top of a dialog</h3>
      <p>
        Only the top dialog reacts to Escape and keeps the focus. Closing it
        returns the focus to the dialog below. <Code>dialog.close()</Code>{" "}
        without an id closes all of them.
      </p>
      <Preview code={nestedCode}>
        <DialogNested />
      </Preview>

      <h3 id="controlled">Your own state</h3>
      <p>
        If the open state must live in your own code, for example to sync it
        with the URL, pass <Code>open</Code> and <Code>onOpenChange</Code>. It
        wins over <Code>id</Code>.
      </p>
      <Preview code={controlledCode}>
        <DialogControlled />
      </Preview>

      <h2 id="behavior">What it does for you</h2>
      <ul>
        <li>
          <strong>Focus.</strong> On open, the focus moves to the first field or
          button of the body or footer (or to an element with{" "}
          <Code>autoFocus</Code>). Tab and Shift+Tab stay inside. On close, the
          focus returns to the element that had it, usually the button that
          opened the dialog.
        </li>
        <li>
          <strong>Keyboard.</strong> Escape closes the top dialog. An open
          dropdown or date picker inside it closes first.
        </li>
        <li>
          <strong>Scroll.</strong> The page behind does not scroll or shift
          sideways. <Code>--ui-scroll-gap</Code> on <Code>&lt;html&gt;</Code>{" "}
          holds the width of the hidden scrollbar, for your own fixed elements.
        </li>
        <li>
          <strong>Screen readers.</strong> The box has{" "}
          <Code>aria-modal=&quot;true&quot;</Code> and is named by the title and
          the description.
        </li>
        <li>
          <strong>Motion.</strong> A short fade and pop in and out. With{" "}
          <Code>prefers-reduced-motion</Code> there is no animation.
        </li>
      </ul>

      <Callout title="Good to know">
        <ul>
          <li>
            <strong>Global state.</strong> The state of a dialog with an{" "}
            <Code>id</Code> lives outside your components and survives a route
            change. Call <Code>dialog.close()</Code> before its page goes away,
            and keep the ids unique.
          </li>
          <li>
            <strong>Themes.</strong> It is drawn in <Code>document.body</Code>.
            For a theme set on a wrapper, pass the wrapper as{" "}
            <Code>container</Code> (see <a href="#/theming">Theming</a>).
          </li>
        </ul>
      </Callout>

      <h2 id="dialog-api">Open and close from anywhere</h2>
      <PropsTable rows={functions} />

      <h2 id="props">Props</h2>
      <PropsTable rows={withCommonProps("Dialog", props)} />
    </>
  );
}
