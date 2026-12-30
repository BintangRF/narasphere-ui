import Code from "../components/Code";
import PropsTable from "../components/PropsTable";
import { fieldProps } from "./components";

// Pages of the components added later: Indicator, TimeAgo, InlineEdit and the
// ones that follow. Same page as the other components (pages/ComponentDoc.jsx).

export const extraDocs = [
  {
    section: "Display",
    slug: "indicator",
    title: "Indicator",
    description:
      "A dot or a number on the corner of another element, like the count on a bell.",
    hero: "indicator/IndicatorBasic",
    usage: `<Indicator content={3} label="unread messages">
  <Button variant="outline">Inbox</Button>
</Indicator>`,
    examples: [
      {
        title: "Placement",
        description: "Any of the four corners.",
        example: "indicator/IndicatorPlacement",
      },
    ],
    notes: (
      <>
        <p>
          Without <Code>content</Code> it is a dot. A number over{" "}
          <Code>max</Code> reads "99+", and a count of 0 is hidden unless{" "}
          <Code>showZero</Code>. A dot says nothing to a screen reader, so give
          it a <Code>label</Code> ("online"); with a number the label is read
          after it ("3 unread messages").
        </p>
        <p>
          It is not a <Code>Badge</Code>: a Badge is a label by itself, an
          Indicator is a mark that sits on something else.
        </p>
      </>
    ),
    props: [
      {
        name: "content",
        type: "number | string | ReactNode",
        description:
          "What the mark says. Nothing: a dot. A number is cut at max.",
      },
      {
        name: "max",
        type: "number",
        default: "99",
        description: 'The biggest number written in full ("99+" after it).',
      },
      {
        name: "showZero",
        type: "boolean",
        default: "false",
        description: "Shows a count of 0, which is hidden by default.",
      },
      {
        name: "hidden",
        type: "boolean",
        default: "false",
        description: "Hides the mark and keeps the wrapper.",
      },
      {
        name: "variant",
        type: `"neutral" | "primary" | "info" | "success" | "warning" | "danger"`,
        default: `"danger"`,
        description: "Color, the same as Badge.",
      },
      {
        name: "placement",
        type: `"top-right" | "top-left" | "bottom-right" | "bottom-left"`,
        default: `"top-right"`,
        description: "The corner.",
      },
      {
        name: "label",
        type: "string",
        description: "Read by screen readers after the content.",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color, for this mark only.",
      },
    ],
  },
  {
    section: "Display",
    slug: "time-ago",
    title: "TimeAgo",
    description:
      'A date as words, like "3 minutes ago", that keeps itself up to date.',
    hero: "timeago/TimeAgoBasic",
    usage: `<TimeAgo value={order.createdAt} />`,
    examples: [
      {
        title: "Language and length",
        description:
          "The words come from Intl, so locale changes the language.",
        example: "timeago/TimeAgoOptions",
      },
    ],
    notes: (
      <>
        <p>
          It writes itself again only when the words would change: every few
          seconds at first, then once a minute, once an hour. It waits while the
          tab is hidden. The full date is the tooltip and the{" "}
          <Code>dateTime</Code> of the <Code>&lt;time&gt;</Code> element, so the
          exact moment is never lost.
        </p>
        <p>
          On a server-rendered page the words may differ by a moment from the
          browser, which is expected: the element is marked so React does not
          warn. Give <Code>now</Code> to count from a fixed time (a test, or a
          page that must look the same on both sides).
        </p>
      </>
    ),
    props: [
      {
        name: "value",
        type: "Date | number | string",
        description: "The moment: a Date, milliseconds or a date text.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language of the words. The browser's by default.",
      },
      {
        name: "length",
        type: `"long" | "short" | "narrow"`,
        default: `"long"`,
        description: '"3 minutes ago", "3 min. ago" or "3m ago".',
      },
      {
        name: "numeric",
        type: `"auto" | "always"`,
        default: `"auto"`,
        description: 'auto says "yesterday", always says "1 day ago".',
      },
      {
        name: "live",
        type: "boolean",
        default: "true",
        description: "Writes itself again over time. false: once.",
      },
      {
        name: "now",
        type: "Date | number",
        description: "The time to count from. Fixes the words, no updates.",
      },
      {
        name: "title",
        type: "string | null",
        description:
          "The tooltip. The full date by default; null or an empty text for none.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description: "Shown when value is not a date.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "inline-edit",
    title: "InlineEdit",
    description:
      "Text you click to edit where it is: Enter saves, Escape goes back.",
    hero: "inlineedit/InlineEditBasic",
    usage: `<InlineEdit label="Order name" value={name} onChange={setName} />`,
    examples: [
      {
        title: "Waiting for a server",
        description:
          "onChange may return a promise. While it waits the field is locked, and a thrown error stays under the field.",
        example: "inlineedit/InlineEditAsync",
      },
      {
        title: "Several lines",
        example: "inlineedit/InlineEditMultiline",
      },
    ],
    notes: (
      <>
        <p>
          Leaving the field saves it, as Enter does (turn that off with{" "}
          <Code>saveOnBlur=&#123;false&#125;</Code>). Escape puts the old text
          back, and does not close a Dialog around it. Give a <Code>label</Code>
          : the text is a button, and the label is how a screen reader names it.
        </p>
        <p>
          The value is always a text, also for <Code>type="number"</Code>; use{" "}
          <Code>format</Code> to show it as a price while the field keeps the
          raw number. For a touch screen with no Escape key, add{" "}
          <Code>showActions</Code>.
        </p>
      </>
    ),
    props: [
      {
        name: "value",
        type: "string",
        description: "The saved text. Pass it with onChange to control it.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "The text at the start when you do not use value.",
      },
      {
        name: "onChange",
        type: "(next: string) => void | Promise<void>",
        description:
          "Called when it saves. Return a promise to wait; throw to refuse (the message is shown).",
      },
      {
        name: "label",
        type: "string",
        description: "Names the field for screen readers.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Click to edit"`,
        description: "Shown when there is no text.",
      },
      {
        name: "validate",
        type: "(next: string) => string | null | void",
        description:
          "Returns a message to refuse the text before onChange is called.",
      },
      {
        name: "required",
        type: "boolean",
        default: "false",
        description: "Refuses an empty text.",
      },
      {
        name: "multiline",
        type: "boolean",
        default: "false",
        description:
          "A textarea. Enter adds a line, Ctrl or Cmd with Enter saves.",
      },
      {
        name: "type",
        type: "string",
        default: `"text"`,
        description: "The input type: text, number, email, tel, url...",
      },
      {
        name: "format",
        type: "(value: string) => ReactNode",
        description: "How the saved text is shown (not what is edited).",
      },
      {
        name: "saveOnBlur",
        type: "boolean",
        default: "true",
        description: "Leaving the field saves it.",
      },
      {
        name: "showActions",
        type: "boolean",
        default: "false",
        description: "Save and Cancel buttons next to the field.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Shows the text and cannot be edited.",
      },
    ],
  },
  {
    section: "Dropdowns",
    slug: "tree-select",
    title: "TreeSelect",
    description:
      "A field that picks one node of a tree, like an account or a category.",
    rhf: "controller",
    valueType: "string | number | null",
    hero: "treeselect/TreeSelectBasic",
    usage: `<TreeSelect label="Parent account" items={accounts} value={id} onChange={setId} />`,
    examples: [
      {
        title: "Only the last level",
        description:
          "onlyLeaves: a branch opens and closes but cannot be chosen. showPath writes the whole way in the field.",
        example: "treeselect/TreeSelectLeaves",
      },
    ],
    rhfExample: "treeselect/TreeSelectRHF",
    notes: (
      <>
        <p>
          <Code>items</Code> is the same tree as{" "}
          <a href="#/components/tree-view">TreeView</a>:{" "}
          <Code>[&#123; id, label, icon, disabled, children &#125;]</Code>. The
          panel opens with the chosen branch already open and the focus on the
          tree: the arrow keys move, <Code>Enter</Code> or <Code>Space</Code>{" "}
          chooses, <Code>Esc</Code> closes and gives the focus back to the
          field.
        </p>
      </>
    ),
    props: [
      ...fieldProps,
      {
        name: "readOnly",
        type: "boolean",
        default: "false",
        description: "Shows the chosen node and cannot be changed.",
      },
      {
        name: "items",
        type: "TreeNode[]",
        description: "The tree: [{ id, label, icon, disabled, children }].",
      },
      {
        name: "value",
        type: "string | number | null",
        description: "The id of the chosen node. Pass it with onChange.",
      },
      {
        name: "defaultValue",
        type: "string | number | null",
        description: "The id chosen at the start when you do not use value.",
      },
      {
        name: "onChange",
        type: "(id: any, node: TreeNode | null) => void",
        description: "Called with the id and the node; both null when cleared.",
      },
      {
        name: "onlyLeaves",
        type: "boolean",
        default: "false",
        description:
          "Only the nodes at the end of a branch can be chosen; a branch just opens.",
      },
      {
        name: "showPath",
        type: "boolean",
        default: "false",
        description:
          'Writes the whole way in the field ("Assets / Cash / Bank").',
      },
      {
        name: "pathSeparator",
        type: "string",
        default: `" / "`,
        description: "What goes between the names of showPath.",
      },
      {
        name: "clearable",
        type: "boolean",
        default: "false",
        description: "A button to empty the field.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Select…"`,
        description: "Shown while nothing is chosen.",
      },
      {
        name: "emptyMessage",
        type: "ReactNode",
        default: `"Nothing to choose"`,
        description: "Shown when items has no node.",
      },
      {
        name: "maxHeight",
        type: "string",
        default: `"min(20rem, 50vh)"`,
        description: "Any CSS length. The panel scrolls inside it.",
      },
      {
        name: "name",
        type: "string",
        description: "Adds a hidden input with the id, for a plain <form>.",
      },
      {
        name: "clearLabel",
        type: "string",
        default: '"Clear selection"',
        description: "Accessible name of the clear button.",
      },
    ],
  },
  {
    section: "Feedback",
    slug: "tour",
    title: "Tour",
    description:
      "A guided walk through a page: it lights up one element at a time with a short note.",
    hero: "tour/TourBasic",
    usage: `<Tour
  steps={[{ target: "#new-order", title: "Create an order", content: "Start here." }]}
  open={open}
  onOpenChange={setOpen}
/>`,
    notes: (
      <>
        <p>
          <Code>target</Code> is a CSS selector, an element, a ref, or a
          function that returns one. A step with no target, or a target that is
          not on the page (yet), is shown in the middle of the screen, which is
          also how you write a welcome. The panel goes on the side you ask for
          with <Code>placement</Code> and moves to the other when there is no
          room.
        </p>
        <p>
          The page cannot be clicked while the tour is open, but it scrolls, and
          the lit element is scrolled into view. The focus goes to the panel at
          each step, <Code>Tab</Code> stays inside it, <Code>Esc</Code> ends the
          tour, and the focus goes back to what had it. Keep track of whether
          someone has seen a tour in your own storage: Tour does not remember.
        </p>
      </>
    ),
    props: [
      {
        name: "steps",
        type: "TourStep[]",
        description:
          "The steps: [{ target, title, content, placement }]. target is a selector, an element, a ref or a function.",
      },
      {
        name: "open",
        type: "boolean",
        description:
          "Whether the tour is on screen. Pass it with onOpenChange.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "false",
        description:
          "Starts the tour when it mounts, when you do not use open.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called with false by Skip, Escape and Done.",
      },
      {
        name: "step",
        type: "number",
        description:
          "The number of the step, from 0. Pass it with onStepChange.",
      },
      {
        name: "defaultStep",
        type: "number",
        default: "0",
        description: "The first step when you do not use step.",
      },
      {
        name: "onStepChange",
        type: "(step: number) => void",
        description: "Called with the number of the next step.",
      },
      {
        name: "onFinish",
        type: "() => void",
        description: "Called when Done is pressed on the last step.",
      },
      {
        name: "labels",
        type: "{ back?, next?, skip?, done? }",
        description: "The text of the buttons.",
      },
      {
        name: "stepLabel",
        type: "(index: number, count: number) => string",
        default: '"1 / 4"',
        description: "The text that says which step it is.",
      },
    ],
  },
  {
    section: "Date & Time",
    slug: "scheduler",
    title: "Scheduler",
    description:
      "A calendar with events in a month, week and day view, for plans, leave and deliveries.",
    hero: "scheduler/SchedulerBasic",
    usage: `<Scheduler
  editable
  events={events}
  onEventCreate={(event) => setEvents([...events, event])}
  onEventUpdate={(event) => setEvents(events.map((e) => (e.id === event.id ? event : e)))}
  onEventDelete={(event) => setEvents(events.filter((e) => e.id !== event.id))}
/>`,
    examples: [
      {
        title: "Your own fields",
        description:
          "fields picks the built-in fields and their order, and adds fields of your own (text, textarea, number, select, switch, date, time). The form waits for an async handler, and a thrown error stays in the form. validate adds a check of your own.",
        example: "scheduler/SchedulerFields",
      },
      {
        title: "Your own form",
        description:
          "renderForm replaces the fields with your own. change(patch) puts values on the draft; Save, Cancel and Delete stay.",
        example: "scheduler/SchedulerCustomForm",
      },
      {
        title: "Only listen to clicks",
        description:
          "Without editable the Scheduler only reports: onEventClick and onSlotClick. Use them to open your own screen.",
        example: "scheduler/SchedulerClicks",
      },
      {
        title: "Week and day, in another language",
        description:
          "views limits the views offered, locale changes the names, and renderEvent draws the inside of an event.",
        example: "scheduler/SchedulerWeek",
      },
    ],
    notes: (
      <>
        <p>
          It shows events and tells you what was pressed; it does not move them.
          Add <Code>editable</Code> and an empty day (or an empty place in the
          week and day grid) opens a form to add an event, an event opens the
          same form to change or delete it, and a New button in the bar does the
          same for a keyboard user. The Scheduler keeps no events: the form
          hands the result to <Code>onEventCreate</Code>,{" "}
          <Code>onEventUpdate</Code> or <Code>onEventDelete</Code> and you
          update <Code>events</Code>. An event with <Code>readOnly: true</Code>{" "}
          does not open the form. An event with no <Code>end</Code> lasts an
          hour, and an <Code>allDay</Code> one covers whole days, from the day
          of <Code>start</Code> to the day of <Code>end</Code>, both included.
          Events that overlap in a day share its width. In the month view, a day
          with more than <Code>maxEventsPerDay</Code> events shows "+3 more",
          which opens that day.
        </p>
        <p>
          The month can be walked with Tab (each day number and each event is a
          button). An empty place in the week or day grid is reached by the
          pointer only; with <Code>editable</Code> the New button covers the
          keyboard, otherwise add one yourself. Colors: <Code>variant</Code> on
          an event is the same as Badge, <Code>color</Code> is any CSS color.
        </p>
      </>
    ),
    props: [
      {
        name: "events",
        type: "SchedulerEvent[]",
        description:
          "[{ id, title, start, end, allDay, variant, color }]. start and end are Dates, numbers or date texts.",
      },
      {
        name: "view",
        type: `"month" | "week" | "day"`,
        description: "The view. Pass it with onViewChange.",
      },
      {
        name: "defaultView",
        type: `"month" | "week" | "day"`,
        default: `"month"`,
        description: "The view at the start when you do not use view.",
      },
      {
        name: "onViewChange",
        type: "(view: string) => void",
        description: "Called with the view that was chosen.",
      },
      {
        name: "date",
        type: "Date",
        description: "The day on screen. Pass it with onDateChange.",
      },
      {
        name: "defaultDate",
        type: "Date",
        default: "today",
        description: "The day at the start when you do not use date.",
      },
      {
        name: "onDateChange",
        type: "(date: Date) => void",
        description:
          "Called with the day after Previous, Next, Today or a click.",
      },
      {
        name: "views",
        type: "string[]",
        default: `["month", "week", "day"]`,
        description: "The views offered. With one, the switch is hidden.",
      },
      {
        name: "weekStartsOn",
        type: "number",
        default: "1",
        description: "0 is Sunday, 1 is Monday.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language of the names. The browser's by default.",
      },
      {
        name: "maxEventsPerDay",
        type: "number",
        default: "3",
        description: 'Events shown in a day of the month before "+N more".',
      },
      {
        name: "slotMinutes",
        type: "number",
        default: "30",
        description: "A click in the time grid is rounded down to this.",
      },
      {
        name: "onEventClick",
        type: "(event: SchedulerEvent) => void",
        description: "Called when an event is pressed.",
      },
      {
        name: "onSlotClick",
        type: "(date: Date) => void",
        description:
          "Called when an empty day (month) or an empty place in the day (week, day) is pressed, with the date and the time of that place.",
      },
      {
        name: "renderEvent",
        type: "(event: SchedulerEvent, state: { view: string }) => ReactNode",
        description: "Draws the inside of an event yourself.",
      },
      {
        name: "editable",
        type: "boolean",
        default: "false",
        description:
          "Turns on the form: add, change and delete events, with a New button in the bar.",
      },
      {
        name: "onEventCreate",
        type: "(event: SchedulerEvent) => void | Promise<void>",
        description:
          "Called with the new event (it has an id) when Save is pressed. Return a promise and the form waits; throw and it stays open with the message.",
      },
      {
        name: "onEventUpdate",
        type: "(event: SchedulerEvent) => void | Promise<void>",
        description: "Called with the changed event. Works like onEventCreate.",
      },
      {
        name: "onEventDelete",
        type: "(event: SchedulerEvent) => void | Promise<void>",
        description:
          "Called with the event when Delete is pressed. Without it there is no Delete button.",
      },
      {
        name: "fields",
        type: "(string | SchedulerField)[]",
        default: `["title", "allDay", "start", "end", "color", "notes"]`,
        description:
          "The fields of the form, in order. A text is a built-in one (title, allDay, start, end, color, notes). An object is your own: { name, label, type, options, required, placeholder, hint, defaultValue }, saved on the event under name.",
      },
      {
        name: "validate",
        type: "(event: SchedulerEvent, state: { isNew: boolean }) => string | void",
        description:
          "A check of your own, run after the built-in ones. Return a message to keep the form open.",
      },
      {
        name: "renderForm",
        type: "(form: { draft, change, isNew, error }) => ReactNode",
        description:
          "Draws the fields yourself. change(patch) merges values into the draft. Save, Cancel and Delete are still the Scheduler's.",
      },
      {
        name: "labels",
        type: "{ today?, previous?, next?, month?, week?, day?, allDay?, more?, new?, newEvent?, editEvent?, title?, starts?, ends?, time?, color?, notes?, save?, cancel?, delete?, required?, endError?, colors? }",
        description:
          "The words of the bar, the grid and the form. more is (n) => text; colors is { primary, info, success, warning, danger, neutral }.",
      },
      {
        name: "label",
        type: "string",
        default: `"Schedule"`,
        description: "The name of the calendar for screen readers.",
      },
    ],
  },
  {
    section: "Display",
    slug: "qr-code",
    title: "QRCode",
    description:
      "A QR code for a link, an order number or a few lines of text, drawn as an SVG.",
    hero: "qrcode/QRCodeBasic",
    usage: `<QRCode value="https://example.com/orders/1042" />`,
    examples: [
      {
        title: "HTML under the code",
        description:
          "text takes any React content, so the caption can be a name, a price and a line of small print.",
        example: "qrcode/QRCodeCaption",
      },
      {
        title: "Error correction level",
        description:
          "A higher level can lose more of the code and still be read, and makes the code denser. M is enough for a screen or a clean label; use Q or H for a label that will get scratched.",
        example: "qrcode/QRCodeLevels",
      },
    ],
    notes: (
      <>
        <p>
          It only draws; <a href="#/components/scanner">Scanner</a> reads. Like
          Barcode, the code is always dark on white with an empty margin around
          it, also in the dark theme, because that is what a scanner can read.{" "}
          <Code>color</Code> changes the dark parts: keep it dark.
        </p>
        <p>
          The text can be anything (UTF-8). Numbers and capital letters take
          less room than lower case and signs, and the size of the code follows
          the text, up to about 2,900 characters. An empty text, or one that is
          too long, shows <Code>fallback</Code>. The encoder has no library: it
          was checked by reading 549 codes back with an independent decoder, for
          every size, every level and every mask.
        </p>
      </>
    ),
    props: [
      {
        name: "value",
        type: "string | number",
        description: "What the code says.",
      },
      {
        name: "level",
        type: `"L" | "M" | "Q" | "H"`,
        default: `"M"`,
        description: "How much of the code can be lost: 7%, 15%, 25% or 30%.",
      },
      {
        name: "showText",
        type: "boolean",
        default: "false",
        description: "Writes the value under the code.",
      },
      {
        name: "text",
        type: "ReactNode",
        description:
          "Content under the code in place of the value: any HTML you write in React (bold, two lines, a price). It shows without showText.",
      },
      {
        name: "label",
        type: "string",
        description:
          'The name for screen readers. "QR code: value" by default.',
      },
      {
        name: "color",
        type: "string",
        default: `"#000"`,
        description: "The color of the dark parts. Keep it dark.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description: "Shown when the value cannot be drawn.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "scanner",
    title: "Scanner",
    description:
      "Reads QR codes and barcodes with the camera, or from a picture. A USB scanner has a hook.",
    hero: "scanner/ScannerBasic",
    usage: `<Scanner onScan={({ value, format }) => find(value)} />`,
    examples: [
      {
        title: "A USB or Bluetooth scanner",
        description:
          "These scanners type the code and press Enter. useKeyboardScanner tells them from a person by speed.",
        example: "scanner/ScannerKeyboard",
      },
      {
        title: "Your own reader, and a field as the fallback",
        description:
          "detector replaces the browser's reader, and fallback is shown where nothing can read.",
        example: "scanner/ScannerCustom",
      },
    ],
    notes: (
      <>
        <p>
          The camera opens when someone presses Start (or with{" "}
          <Code>defaultActive</Code>), needs https or localhost, and is released
          when it stops or the component goes away. It reads with the{" "}
          <Code>BarcodeDetector</Code> of the browser, which Chrome on Android
          and on a Mac has;{" "}
          <strong>Firefox, Safari and Chrome on Windows do not yet</strong>.
          There it shows <Code>fallback</Code> (or a message), so always keep a
          way to type the code, or give a <Code>detector</Code>
          that reads with a library. The same code is not reported again for{" "}
          <Code>repeatDelay</Code>.
        </p>
        <p>
          A scanner that types needs no camera and works in every browser: use{" "}
          <Code>useKeyboardScanner</Code>. A person typing is not mistaken for
          it, because the keys of a scanner come a few milliseconds apart.
        </p>
      </>
    ),
    extra: (
      <>
        <h2 id="use-keyboard-scanner">useKeyboardScanner</h2>
        <p>
          <Code>useKeyboardScanner(onScan, options)</Code> calls{" "}
          <Code>onScan(value)</Code> for each code a typing scanner sends. It
          ignores keys typed in a field, so a scanner pointed at a search box
          fills it as usual; with <Code>inFields</Code> it listens there too
          (the code is still typed into the field, so clear it in{" "}
          <Code>onScan</Code>). The Enter that ends a code does not submit a
          form.
        </p>
        <PropsTable
          nameLabel="Option"
          rows={[
            {
              name: "minLength",
              type: "number",
              default: "4",
              description: "Shorter text is not a code.",
            },
            {
              name: "maxGap",
              type: "number",
              default: "50",
              description:
                "The most milliseconds between two keys of a code. A person is slower.",
            },
            {
              name: "enabled",
              type: "boolean",
              default: "true",
              description: "Nothing listens while it is false.",
            },
            {
              name: "inFields",
              type: "boolean",
              default: "false",
              description: "Also listens while a field has the focus.",
            },
          ]}
        />
      </>
    ),
    props: [
      {
        name: "onScan",
        type: "(read: { value: string, format: string }) => void",
        description:
          "Called for each code. format is qr_code, code_128, ean_13...",
      },
      {
        name: "formats",
        type: "string[]",
        default: "QR, Code 128, Code 39, EAN, UPC, ITF, Data Matrix",
        description:
          "What to look for. The ones the browser cannot read are dropped.",
      },
      {
        name: "detector",
        type: "(source) => Promise<{ rawValue, format }[]>",
        description:
          "Your own reader, given a video or an image. Replaces the browser's.",
      },
      {
        name: "active",
        type: "boolean",
        description: "Whether the camera is on. Pass it with onActiveChange.",
      },
      {
        name: "defaultActive",
        type: "boolean",
        default: "false",
        description: "Starts the camera when it mounts.",
      },
      {
        name: "onActiveChange",
        type: "(active: boolean) => void",
        description:
          "Called when it is started or stopped, also by once or an error.",
      },
      {
        name: "once",
        type: "boolean",
        default: "false",
        description: "Stops the camera after the first code.",
      },
      {
        name: "repeatDelay",
        type: "number",
        default: "1500",
        description: "Milliseconds before the same code is reported again.",
      },
      {
        name: "facingMode",
        type: `"environment" | "user"`,
        default: `"environment"`,
        description: "The back camera, or the front one.",
      },
      {
        name: "allowImage",
        type: "boolean",
        default: "false",
        description: "Adds a button to read a code from a picture.",
      },
      {
        name: "showResult",
        type: "boolean",
        default: "true",
        description: "Writes the last code under the picture.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description:
          "Shown instead of the whole scanner where nothing can read codes.",
      },
      {
        name: "onError",
        type: "(error: Error) => void",
        description: "Called when the camera cannot start.",
      },
      {
        name: "labels",
        type: "Record<string, string>",
        description:
          "Every word: start, stop, image, idle, starting, scanning, read, noCode, unsupported, denied, noCamera, failed.",
      },
      {
        name: "label",
        type: "string",
        default: `"Camera"`,
        description: "The name of the picture for screen readers.",
      },
    ],
  },
  {
    section: "Display",
    slug: "file-preview",
    title: "FilePreview",
    description:
      "Shows a file in the page: a picture, PDF, video, audio, text, JSON, CSV, Excel or Word file.",
    hero: "filepreview/FilePreviewBasic",
    usage: `<FilePreview file={file} toolbar />
<FilePreview src="/files/delivery-note.pdf" />`,
    examples: [
      {
        title: "A file from your own computer",
        description:
          "Any File works: from an input, a drop or a request. It is read in the browser and sent nowhere.",
        example: "filepreview/FilePreviewUpload",
      },
      {
        title: "In a dialog",
        description:
          "Attachments on a record: a button opens the file in a Dialog. className sets the height of the box.",
        example: "filepreview/FilePreviewDialog",
      },
    ],
    notes: (
      <>
        <p>
          <strong>What it shows.</strong> Pictures (with zoom in the toolbar),
          PDF in the viewer of the browser, video and audio in their own player,
          text and JSON as text, CSV and Excel (<Code>.xlsx</Code>) as a table,
          and Word (<Code>.docx</Code>) with its headings, lists, tables, links
          and pictures. Anything else shows a note and a Download link, or your{" "}
          <Code>fallback</Code>. The kind is found from the type and the
          extension of the name; give <Code>type</Code> or <Code>kind</Code>{" "}
          when an address has no extension.
        </p>
        <p>
          <strong>No library, nothing sent.</strong> Word and Excel files are
          opened in the browser (a ZIP read with the{" "}
          <Code>DecompressionStream</Code> of the browser, then the XML), so the
          file never leaves the page and the package has no new dependency. Word
          shows text and structure, not the page: layout, headers and footers,
          footnotes, text boxes, comments and charts are left out, and the old{" "}
          <Code>.doc</Code> and <Code>.xls</Code> formats are not read. A table
          shows the first 1000 rows and 50 columns, a text file the first 1 MB,
          and a Word or Excel file over 25 MB shows the Download link. Dates in
          Excel are written as dates and formulas show their last saved result.
        </p>
        <p>
          <strong>Safe by design.</strong> The content is drawn with React,
          never as HTML from the file, and a link in a Word file is used only
          when it is <Code>http</Code>, <Code>https</Code> or{" "}
          <Code>mailto</Code>. HTML and SVG files are not run: HTML is shown as
          text and SVG as a picture.
        </p>
        <p>
          <strong>Good to know.</strong> A <Code>src</Code> from another site
          has to allow it (CORS) to be read as text, CSV, Word or Excel;
          pictures, video and audio do not need that. The PDF viewer is the
          browser's, so a phone that cannot show a PDF in a page gets the
          Download link instead, and a PDF a site refuses to be framed is shown
          the same way. The toolbar is off until you ask for it.
        </p>
      </>
    ),
    props: [
      {
        name: "file",
        type: "File | Blob",
        description:
          "The file to show: from an input, a drop or a request. Used before src.",
      },
      {
        name: "src",
        type: "string",
        description:
          "The address of the file, when you do not have it as a File.",
      },
      {
        name: "name",
        type: "string",
        description:
          "The name shown and used to download. The name of the file, or the end of the address, by default.",
      },
      {
        name: "type",
        type: "string",
        description:
          'The MIME type, when the file does not carry one ("application/pdf").',
      },
      {
        name: "kind",
        type: '"image" | "pdf" | "video" | "audio" | "text" | "json" | "csv" | "docx" | "xlsx"',
        description:
          "Says what the file is, ahead of the type and the extension.",
      },
      {
        name: "toolbar",
        type: "boolean",
        default: "false",
        description:
          "A bar with the name, the size of a file, the zoom of a picture and the Open and Download links.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description:
          "Shown in place of the note when the file cannot be shown (a kind it does not know, a file that failed, one too large).",
      },
      {
        name: "labels",
        type: "object",
        description:
          "The texts, to translate: loading, download, open, zoomIn, zoomOut, resetZoom, noPreview, noPdf, tooLarge(limit), failed, empty, textCut(limit), rowsCut(rows), blocksCut.",
      },
      {
        name: "onError",
        type: "(error: Error) => void",
        description: "Called when a file cannot be loaded or read.",
      },
    ],
  },
  {
    section: "Display",
    slug: "barcode",
    title: "Barcode",
    description:
      "A Code 128 barcode for labels, waybills and invoices, drawn as an SVG.",
    hero: "barcode/BarcodeBasic",
    usage: `<Barcode value="INV-2026-0042" />`,
    examples: [
      {
        title: "On a label",
        description:
          "className sizes the bars, wrapperClassName the box, and text takes any React content for the caption.",
        example: "barcode/BarcodeLabel",
      },
    ],
    notes: (
      <>
        <p>
          It only draws; it does not read. The bars are always black on white
          with an empty margin on both sides, also in the dark theme, because
          that is what a scanner can read. <Code>color</Code> changes the bars,
          and the pale ones will not scan.
        </p>
        <p>
          The text can be letters, digits and signs of ASCII (Code 128 has no
          more). Digits in a row are packed two to a symbol, so they take less
          room. Anything else, or an empty text, shows <Code>fallback</Code>.
          The symbols were checked by reading the bars back with an independent
          decoder.
        </p>
      </>
    ),
    props: [
      {
        name: "value",
        type: "string | number",
        description: "What the barcode says.",
      },
      {
        name: "showText",
        type: "boolean",
        default: "true",
        description: "Writes the value under the bars.",
      },
      {
        name: "text",
        type: "ReactNode",
        description:
          "Content under the bars in place of the value: any HTML you write in React (spaced digits, a name in bold, two lines). It shows without showText.",
      },
      {
        name: "label",
        type: "string",
        description:
          'The name for screen readers. "Barcode: value" by default.',
      },
      {
        name: "color",
        type: "string",
        default: `"#000"`,
        description: "The color of the bars. Keep it dark.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description: "Shown when the value cannot be drawn.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "signature-pad",
    title: "SignaturePad",
    description:
      "A box to sign in with a finger, a pen or a mouse, saved as an image.",
    hero: "signaturepad/SignaturePadBasic",
    usage: `<SignaturePad label="Delivery signature" onChange={setImage} />`,
    examples: [
      {
        title: "In a form, with a typed name",
        description:
          "name adds a hidden input with the image, and typed lets people who cannot draw type their name instead.",
        example: "signaturepad/SignaturePadTyped",
      },
    ],
    notes: (
      <>
        <p>
          The image is a PNG with a transparent background and dark ink,
          whatever the theme, so it can go on a document as it is. On the page
          the ink follows the theme (or <Code>color</Code>). The drawing is kept
          in fractions of the width, so resizing the box does not break it.
        </p>
        <p>
          It cannot be drawn with the keyboard: the Clear button works with it,
          and <Code>typed</Code> adds a field for the name, which is written in
          a script font. Whether a typed name is enough as a signature is for
          your app to decide. The <Code>ref</Code> is not a DOM node: it gives{" "}
          <Code>clear()</Code>, <Code>isEmpty()</Code> and{" "}
          <Code>toDataURL(type)</Code>.
        </p>
      </>
    ),
    props: [
      {
        name: "onChange",
        type: "(dataUrl: string | null) => void",
        description:
          "Called when a stroke ends, with the image; null when cleared.",
      },
      {
        name: "name",
        type: "string",
        description: "Adds a hidden input with the data URL, for a <form>.",
      },
      {
        name: "label",
        type: "string",
        default: `"Signature"`,
        description: "The name of the box for screen readers.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Sign here"`,
        description: "Shown in the box while it is empty.",
      },
      {
        name: "typed",
        type: "boolean",
        default: "false",
        description: "Adds a field to type the name instead of drawing it.",
      },
      {
        name: "color",
        type: "string",
        description: "The ink. On the page it follows the theme without it.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Cannot be drawn on or cleared.",
      },
      {
        name: "typedLabel",
        type: "string",
        default: `"Or type your name"`,
        description: "The label of the typed field.",
      },
      {
        name: "clearLabel",
        type: "string",
        default: `"Clear"`,
        description: "The text of the Clear button.",
      },
    ],
  },
];
