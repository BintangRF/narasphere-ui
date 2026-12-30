import Code from "../components/Code";
import { tableDocs } from "./tableDocs";
import { chartDocs } from "./chartDocs";
import { extraDocs } from "./extraDocs";

// Pages of the components that are not form inputs: display, navigation and
// the small feedback pieces. They use the same page as the inputs
// (pages/ComponentDoc.jsx) and have no "In a form" section, because they have
// no `rhf` and no `valueType`. Keep prop rows to one short sentence.

const variantNote = (
  <p>
    The color of a status is one variable, <Code>--ui-status</Code>. Where it
    comes from and how to change it for one component or for all of them is
    explained once on <a href="#/theming#status">Theming</a>.
  </p>
);

export const displayDocs = [
  // ===== Actions =====
  {
    section: "Actions",
    slug: "copy-button",
    title: "CopyButton",
    description:
      "A button that copies a text to the clipboard and shows a check for a moment.",
    hero: "copy/CopyButtonBasic",
    usage: `<CopyButton value="npm install narasphere-ui">Copy</CopyButton>`,
    examples: [
      {
        title: "Icon only",
        description:
          "Without children it is an icon button. Name it with aria-label.",
        example: "copy/CopyButtonIcon",
      },
      {
        title: "Next to a snippet",
        example: "copy/CopyButtonSnippet",
      },
    ],
    notes: (
      <p>
        It is a <a href="#/components/button">Button</a>, so every Button prop
        works. On a page that is not https or localhost the browser hides the
        clipboard, and the button falls back to an older method.
      </p>
    ),
    props: [
      {
        name: "value",
        type: "string | () => string",
        description:
          "The text to copy. A function is called when the button is clicked, so the text can be read at that moment.",
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "Text next to the icon. Without it the button is icon only.",
      },
      {
        name: "copiedText",
        type: "string",
        description:
          'Replaces the children after a copy, and is what screen readers hear ("Copied" when not set). Set it when your page is not in English.',
      },
      {
        name: "timeout",
        type: "number",
        default: "2000",
        description:
          "Milliseconds the check stays. 0 keeps it until the page changes.",
      },
      {
        name: "onCopy",
        type: "(text: string) => void",
        description: "Called after the text was copied.",
      },
      {
        name: "onError",
        type: "(error: Error) => void",
        description: "Called when the browser refused to copy.",
      },
      {
        name: "variant",
        type: `"primary" | "secondary" | "outline" | "danger"`,
        default: `"outline"`,
        description: "Button style.",
      },
      {
        name: "aria-label",
        type: "string",
        default: `"Copy"`,
        description: "Accessible name of an icon-only button.",
      },
      {
        name: "...props",
        type: "ButtonHTMLAttributes",
        description: "Any other Button prop.",
      },
    ],
  },

  {
    section: "Actions",
    slug: "dropdown-menu",
    title: "DropdownMenu",
    description:
      "A list of actions that opens from a button: edit, duplicate, delete. Fully usable with the keyboard.",
    hero: "dropdownmenu/DropdownMenuBasic",
    usage: `<DropdownMenu items={[{ label: "Edit", onSelect: edit }, { label: "Delete", variant: "danger", onSelect: remove }]}>
  <Button>Actions</Button>
</DropdownMenu>`,
    examples: [
      {
        title: "Groups, icons, links and disabled items",
        description:
          "A label names a group, a separator splits it, and an item with href is a link.",
        example: "dropdownmenu/DropdownMenuGroups",
      },
      {
        title: "Stay open",
        description:
          "closeOnSelect={false} keeps the menu open after a choice.",
        example: "dropdownmenu/DropdownMenuKeepOpen",
      },
      {
        title: "Items that are on or off",
        description:
          'An item with type: "checkbox" shows a check when checked is true. It stays open so several can be changed, for example the columns of a table.',
        example: "dropdownmenu/DropdownMenuChecks",
      },
    ],
    notes: (
      <>
        <p>
          Arrow Down or Arrow Up on the button open the menu on the first or the
          last item. Inside, the arrows move (they wrap, and skip separators and
          disabled items), Home and End jump, typing letters jumps to an item,
          Enter or Space chooses, Escape closes and puts the focus back on the
          button. A menu with nothing to choose does not open.
        </p>
        <p>
          For a panel with your own content (a form, details), use{" "}
          <a href="#/components/popover">Popover</a>.
        </p>
      </>
    ),
    props: [
      {
        name: "items",
        type: "Item[]",
        description:
          'The entries, in order. An item is { label, onSelect(item, event), icon, shortcut, href, target, rel, disabled, variant: "danger", textValue, closeOnSelect }. { type: "checkbox", label, checked, onCheckedChange(checked, event) } is an item that is on or off (the menu stays open). { type: "separator" } draws a line and { type: "label", label } names a group. Other values are skipped.',
      },
      {
        name: "children",
        type: "ReactElement",
        description:
          "The trigger, usually a Button. It gets aria-haspopup, aria-expanded and aria-controls. Text becomes a button.",
      },
      {
        name: "closeOnSelect",
        type: "boolean",
        default: "true",
        description: "Closes the menu after an item is chosen.",
      },
      {
        name: "align",
        type: `"start" | "end"`,
        default: `"start"`,
        description: "Which edge of the button the menu lines up with.",
      },
      {
        name: "open",
        type: "boolean",
        description: "Controls the menu. Pair it with onOpenChange.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "false",
        description: "Starts open, when the menu is not controlled.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called when the menu opens or closes.",
      },
      {
        name: "label",
        type: "string",
        description:
          "Names the menu for screen readers. Without it the button names it.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "The menu does not open (and closes when already open).",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color for the focus ring inside the menu.",
      },
    ],
  },

  // ===== Feedback =====
  {
    section: "Feedback",
    slug: "spinner",
    title: "Spinner",
    description: "Shows that something is loading.",
    hero: "spinner/SpinnerBasic",
    usage: `<Spinner />`,
    examples: [
      {
        title: "Color",
        description:
          "It uses the brand color. color sets any CSS color for one spinner.",
        example: "spinner/SpinnerColor",
      },
      {
        title: "In a button",
        description:
          "Button has a loading prop, which shows this spinner and blocks clicks.",
        example: "spinner/SpinnerButton",
      },
    ],
    props: [
      {
        name: "label",
        type: "string | null",
        default: `"Loading"`,
        description:
          "Accessible name, announced as a status. null hides the spinner from screen readers, for when the text next to it already says it.",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color, for this spinner only.",
      },
    ],
  },
  {
    section: "Feedback",
    slug: "progress",
    title: "Progress",
    description:
      "How far something has got, as a bar. Without a value it shows an endless bar.",
    hero: "progress/ProgressBasic",
    usage: `<Progress value={60} label="Uploading" showValue />`,
    examples: [
      {
        title: "Indeterminate",
        description: "Leave value out when you do not know how long it takes.",
        example: "progress/ProgressIndeterminate",
      },
      { title: "Colors", example: "progress/ProgressColors" },
      {
        title: "Color by value",
        description:
          "thresholds picks the variant from how far the bar has got: the step with the highest at that is not above the value wins.",
        example: "progress/ProgressThresholds",
      },
      { title: "Live", example: "progress/ProgressLive" },
      {
        title: "A ring",
        description:
          'shape="circle" draws a ring: showValue writes the percent in the middle and label goes under it. className is the size, and [&_circle]:stroke-[5] makes it thinner.',
        example: "progress/ProgressCircle",
      },
    ],
    notes: variantNote,
    props: [
      {
        name: "value",
        type: "number | null",
        description:
          "How much is done, from 0 to max. Not a number (or missing): the bar is indeterminate.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "The value that fills the bar.",
      },
      {
        name: "label",
        type: "ReactNode",
        description:
          "Text above the bar. Nothing is shown unless you set it. Without it, name the bar with aria-label.",
      },
      {
        name: "showValue",
        type: "boolean",
        default: "false",
        description: "Shows the percentage at the right of the text row.",
      },
      {
        name: "shape",
        type: `"bar" | "circle"`,
        default: `"bar"`,
        description:
          "A bar, or a ring. With a ring, className is the size of the ring instead of the thickness of the bar.",
      },
      {
        name: "thresholds",
        type: "{ at: number, variant: string }[]",
        description:
          'Colors the bar by its value in percent, for example [{ at: 0, variant: "danger" }, { at: 50, variant: "warning" }, { at: 80, variant: "success" }]. variant is used below the first step or without a value.',
      },
      {
        name: "variant",
        type: `"primary" | "info" | "success" | "warning" | "danger" | "neutral"`,
        default: `"primary"`,
        description: "Color of the bar.",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color, for this bar only.",
      },
      {
        name: "aria-label",
        type: "string",
        description: "Accessible name when there is no visible label.",
      },
    ],
  },
  {
    section: "Feedback",
    slug: "tooltip",
    title: "Tooltip",
    description:
      "A short hint that appears when the pointer rests on an element or the keyboard focuses it.",
    hero: "tooltip/TooltipBasic",
    usage: `<Tooltip content="Save the file">
  <Button>Save</Button>
</Tooltip>`,
    examples: [
      { title: "Sides", example: "tooltip/TooltipSides" },
      {
        title: "Icon button",
        description:
          "An icon needs its own aria-label. The tooltip is the visible hint for the same words.",
        example: "tooltip/TooltipIcon",
      },
    ],
    notes: (
      <p>
        A tooltip is a hint, never the only place for something important: a
        touch screen has no hover. It stays inside the screen by itself: it
        moves to the other side when there is no room and slides along the edge.
      </p>
    ),
    props: [
      {
        name: "color",
        type: "string",
        description:
          "Any CSS color for the bubble. The text on it is picked for contrast.",
      },
      {
        name: "content",
        type: "ReactNode",
        description: "The text. Nothing is shown when it is empty.",
      },
      {
        name: "children",
        type: "ReactElement",
        description:
          "The element the tooltip belongs to. It gets aria-describedby while the tooltip is open.",
      },
      {
        name: "side",
        type: `"top" | "bottom" | "left" | "right"`,
        default: `"top"`,
        description: "Where it opens.",
      },
      {
        name: "delay",
        type: "number",
        default: "100",
        description:
          "Milliseconds a hover waits before it opens. A keyboard focus opens it at once.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Turns the tooltip off.",
      },
    ],
  },

  {
    section: "Feedback",
    slug: "popover",
    title: "Popover",
    description:
      "A small panel that opens next to a button, for a few controls or some details that do not need a dialog.",
    hero: "popover/PopoverBasic",
    usage: `<Popover content="Due on 30 December">
  <Button>Details</Button>
</Popover>`,
    examples: [
      {
        title: "A small form",
        description:
          "content can be a function. It gets close, to shut the panel from a button inside it.",
        example: "popover/PopoverForm",
      },
      { title: "Alignment", example: "popover/PopoverAlign" },
      {
        title: "On hover",
        description:
          'trigger="hover" opens it when the mouse rests on the button and closes it when the mouse leaves. A click pins it open.',
        example: "popover/PopoverHover",
      },
    ],
    notes: (
      <>
        <p>
          It opens below the button, above when there is no room, moves to stay
          on screen and scrolls inside when it is taller than the room. The
          focus moves into the panel; Escape closes it and puts the focus back
          on the button, and so does a click outside or tabbing out. It is not
          modal: the page stays usable. For something that needs an answer, use{" "}
          <a href="#/components/dialog">Dialog</a>; for a list of actions,{" "}
          <a href="#/components/dropdown-menu">DropdownMenu</a>.
        </p>
        <p>
          Give <code>className</code> a width (<code>w-72</code>) to size the
          panel; by default it fits its content.
        </p>
      </>
    ),
    props: [
      {
        name: "content",
        type: "ReactNode | ({ close }) => ReactNode",
        description:
          "What the panel shows. A function gets close, to shut it from inside.",
      },
      {
        name: "children",
        type: "ReactElement",
        description:
          "The trigger, usually a Button. It gets aria-haspopup, aria-expanded and aria-controls. Text becomes a button.",
      },
      {
        name: "trigger",
        type: `"click" | "hover"`,
        default: `"click"`,
        description:
          "hover also opens it when a mouse rests on the button (touch just taps). The focus stays where it is; a click or the keyboard opens it and then it stays until Escape or a click outside.",
      },
      {
        name: "align",
        type: `"start" | "end"`,
        default: `"start"`,
        description: "Which edge of the button the panel lines up with.",
      },
      {
        name: "open",
        type: "boolean",
        description: "Controls the panel. Pair it with onOpenChange.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "false",
        description: "Starts open, when the panel is not controlled.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called when the panel opens or closes.",
      },
      {
        name: "label",
        type: "string",
        description:
          "Names the panel for screen readers. Without it the button names it.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "The panel does not open (and closes when already open).",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color for the focus ring inside the panel.",
      },
    ],
  },

  {
    section: "Navigation",
    slug: "app-shell",
    title: "AppShell",
    description:
      "The frame of an app page: a sidebar, a header and the page. The sidebar becomes a drawer on a small screen.",
    hero: "appshell/AppShellBasic",
    usage: `<AppShell sidebar={<NavMenu items={items} current={path} />} header={<Title />}>
  <Page />
</AppShell>`,
    notes: (
      <>
        <p>
          Give it the whole page. From 64rem up the sidebar stays on the left
          while the page scrolls; below that it hides, the header shows a menu
          button, and the sidebar opens as a drawer from the left. The drawer
          closes when you follow a link in it, with Escape or on a click
          outside, and the focus goes back to the menu button. A "Skip to
          content" link is the first thing the keyboard reaches.
        </p>
        <p>
          The example is boxed with a height and an overflow so it fits this
          page. In an app, leave those out. Put a{" "}
          <a href="#/components/nav-menu">NavMenu</a> in <code>sidebar</code>;
          change the sidebar width with <code>sidebarClassName</code> (
          <code>w-72</code>). The sidebar has no padding, so wrap the content (
          <code>p-3</code>) if you want space around it.
        </p>
      </>
    ),
    props: [
      {
        name: "sidebar",
        type: `ReactNode`,
        description:
          "The content of the sidebar, usually a NavMenu. Without it there is no sidebar and no menu button.",
      },
      {
        name: "header",
        type: `ReactNode`,
        description:
          "The content of the top bar. Without it there is no top bar (and so no menu button).",
      },
      {
        name: "children",
        type: `ReactNode`,
        description: "The page, drawn in the main area.",
      },
      {
        name: "sidebarOpen",
        type: `boolean`,
        description:
          "Controls the drawer of the small-screen sidebar. Pair it with onSidebarOpenChange.",
      },
      {
        name: "defaultSidebarOpen",
        type: `boolean`,
        default: `false`,
        description: "Starts with the drawer open, when it is not controlled.",
      },
      {
        name: "onSidebarOpenChange",
        type: `(open: boolean) => void`,
        description: "Called when the drawer opens or closes.",
      },
      {
        name: "menuLabel",
        type: `string`,
        default: `"Open menu"`,
        description: "The name of the menu button and of the drawer.",
      },
      {
        name: "skipLabel",
        type: `string`,
        default: `"Skip to content"`,
        description: "The text of the skip link.",
      },
      {
        name: "sidebarClassName",
        type: `string`,
        description:
          "Classes for the sidebar (the width is w-64). It has no padding: add it here (p-3) or on your own content. The drawer has none either.",
      },
      {
        name: "headerClassName",
        type: `string`,
        description: "Classes for the top bar.",
      },
      {
        name: "contentClassName",
        type: `string`,
        description: "Classes for the main area (the padding).",
      },
    ],
  },

  {
    section: "Navigation",
    slug: "command-palette",
    title: "CommandPalette",
    description:
      "A search box on top of the page that finds a command or a place as you type and runs it with Enter.",
    hero: "commandpalette/CommandPaletteBasic",
    usage: `<CommandPalette items={[{ label: "New invoice", onSelect: create }]} />`,
    notes: (
      <>
        <p>
          It opens with Ctrl+K (Cmd+K on a Mac) from anywhere on the page. Every
          word typed has to be found in the label, the group or the{" "}
          <code>keywords</code> (so "billing" finds "New invoice"). Arrow keys,
          Home and End move, Enter or a click runs it and closes the palette,
          Escape closes it. A disabled command is shown dimmed and skipped.
        </p>
        <p>
          It is a <a href="#/components/dialog">Dialog</a> placed near the top,
          so it traps the focus and gives it back on close. To go to a page,
          call your router in <code>onSelect</code>.
        </p>
      </>
    ),
    props: [
      {
        name: "items",
        type: `Command[]`,
        description:
          "The commands: { label, group, icon, shortcut, keywords, disabled, onSelect(item) }. shortcut is only a hint shown at the end of the row.",
      },
      {
        name: "open",
        type: `boolean`,
        description: "Controls the palette. Pair it with onOpenChange.",
      },
      {
        name: "defaultOpen",
        type: `boolean`,
        default: `false`,
        description: "Starts open, when it is not controlled.",
      },
      {
        name: "onOpenChange",
        type: `(open: boolean) => void`,
        description: "Called when it opens or closes.",
      },
      {
        name: "shortcut",
        type: `string | false`,
        default: `"mod+k"`,
        description:
          "The key that toggles it, such as mod+k or ctrl+shift+p (mod is Cmd or Ctrl). false turns it off.",
      },
      {
        name: "onSelect",
        type: `(item) => void`,
        description: "Called after any command ran, after its own onSelect.",
      },
      {
        name: "placeholder",
        type: `string`,
        default: `"Type a command or search…"`,
        description: "Hint in the search field.",
      },
      {
        name: "emptyText",
        type: `string`,
        default: `"No results"`,
        description: "Shown when nothing matches.",
      },
      {
        name: "label",
        type: `string`,
        default: `"Command palette"`,
        description: "The accessible name of the palette.",
      },
    ],
  },

  {
    section: "Navigation",
    slug: "tree-view",
    title: "TreeView",
    description:
      "A list with levels that open and close: an account chart, an organization, a category tree.",
    hero: "treeview/TreeViewBasic",
    usage: `<TreeView items={[{ id: "a", label: "Assets", children: [{ id: "b", label: "Bank" }] }]} />`,
    notes: (
      <>
        <p>
          Clicking a parent (or pressing Enter or Space on it) selects it and
          opens or closes it; the arrow only opens or closes. There is one Tab
          stop and the arrows move inside: Arrow Down and Up, Arrow Right opens
          a closed parent and then goes into it, Arrow Left closes it and then
          goes to the parent, Home and End. Closed branches are not drawn, so a
          long tree stays light.
        </p>
      </>
    ),
    props: [
      {
        name: "items",
        type: `Node[]`,
        description:
          "The nodes: { id, label, icon, disabled, children }. id (a string or number, unique) is required; an entry without one is skipped.",
      },
      {
        name: "selected",
        type: `string | number | null`,
        description: "The selected id. Pair it with onSelectedChange.",
      },
      {
        name: "defaultSelected",
        type: `string | number | null`,
        default: `null`,
        description:
          "The selected id to start with, when it is not controlled.",
      },
      {
        name: "onSelectedChange",
        type: `(id, node) => void`,
        description: "Called when a node is selected.",
      },
      {
        name: "expanded",
        type: `(string | number)[]`,
        description:
          "The ids of the open nodes. Pair it with onExpandedChange.",
      },
      {
        name: "defaultExpanded",
        type: `(string | number)[]`,
        default: `[]`,
        description: "The open nodes to start with, when it is not controlled.",
      },
      {
        name: "onExpandedChange",
        type: `(ids) => void`,
        description: "Called when a node opens or closes.",
      },
      {
        name: "label",
        type: `string`,
        description: "The accessible name of the tree.",
      },
      {
        name: "color",
        type: `string`,
        description:
          "Any CSS color for the focus rings and the selected item inside.",
      },
    ],
  },

  {
    section: "Selection Controls",
    slug: "transfer-list",
    title: "TransferList",
    description:
      "Two lists and buttons to move options from one to the other, such as the permissions of a role.",
    hero: "transferlist/TransferListBasic",
    usage: `<TransferList options={options} value={granted} onChange={setGranted} />`,
    notes: (
      <>
        <p>
          Tick options, then press the add or remove button. The checkbox at the
          top of a list ticks every option that can move (a disabled option
          stays where it is). The right list keeps the order the options were
          added in. On a phone the lists stack and the buttons point down and
          up. It is built from <a href="#/components/checkbox">Checkbox</a>, so
          every box is a real, labelled checkbox.
        </p>
      </>
    ),
    props: [
      {
        name: "options",
        type: `Option[]`,
        description:
          "All the options: { value, label, disabled }. value is a string or number, unique.",
      },
      {
        name: "value",
        type: `(string | number)[]`,
        description:
          "The values on the right side, in order. Pair it with onChange.",
      },
      {
        name: "defaultValue",
        type: `(string | number)[]`,
        default: `[]`,
        description:
          "The values on the right to start with, when it is not controlled.",
      },
      {
        name: "onChange",
        type: `(values) => void`,
        description: "Called with the new values after a move.",
      },
      {
        name: "titles",
        type: `[string, string]`,
        default: `["Available", "Selected"]`,
        description: "The titles of the two lists.",
      },
      {
        name: "addLabel",
        type: `string`,
        default: `"Add selected"`,
        description: "The name of the add button.",
      },
      {
        name: "removeLabel",
        type: `string`,
        default: `"Remove selected"`,
        description: "The name of the remove button.",
      },
      {
        name: "emptyText",
        type: `string`,
        default: `"Nothing here"`,
        description: "Shown in an empty list.",
      },
      {
        name: "label",
        type: `string`,
        description: "The accessible name of the whole group.",
      },
      {
        name: "listClassName",
        type: `string`,
        description: "Classes for each list (the height is max-h-64).",
      },
    ],
  },

  {
    section: "Display",
    slug: "carousel",
    title: "Carousel",
    description:
      "Slides you swipe, scroll or step through, with buttons and dots, and optional autoplay.",
    hero: "carousel/CarouselBasic",
    usage: `<Carousel label="Highlights">
  <Slide />
  <Slide />
</Carousel>`,
    examples: [
      {
        title: "Autoplay",
        description:
          "Add autoPlay to move on by itself. A play and pause button appears.",
        example: "carousel/CarouselAutoplay",
      },
      {
        title: "Several slides at once",
        description:
          "slidesPerView takes a number or an object per screen width. loop wraps at the ends.",
        example: "carousel/CarouselMulti",
      },
      {
        title: "Controlled",
        description: "Pass index and onIndexChange to drive it from outside.",
        example: "carousel/CarouselControlled",
      },
    ],
    notes: (
      <>
        <p>
          Each child is one slide, as wide as the carousel unless you set{" "}
          <code>slidesPerView</code>. It is a scrolling track that snaps to a
          slide, so touch, the trackpad and the mouse wheel work as they do
          everywhere. With the track focused, Arrow Left and Right, Home and End
          step through. Give the carousel a width (<code>max-w-md</code>) and
          each slide its own height.
        </p>
        <p>
          It does not move by itself unless you set <code>autoPlay</code>.
          Autoplay waits <code>interval</code> ms (at least 1000) between slides
          and goes back to the first after the last. It pauses while the mouse
          is over the carousel, while keyboard focus is inside, while a finger
          is down and while the tab is hidden. It starts paused for people who
          asked for reduced motion. The play and pause button lets anyone stop
          it for good, and screen readers are only told about slide changes
          while it is stopped. With one slide there is nothing to move, so
          autoplay and its button do nothing.
        </p>
        <p>
          <code>slidesPerView</code> counts how many slides are in view, as a
          number or as <code>{"{ base, sm, lg }"}</code> (sm from 40rem, lg from
          64rem). The index is the first slide in view, and there is one dot per
          position it can stop on. Buttons and keys wrap around with{" "}
          <code>loop</code>, or whenever <code>autoPlay</code> is on.
        </p>
      </>
    ),
    props: [
      {
        name: "children",
        type: `ReactNode`,
        description: "The slides, one per child.",
      },
      {
        name: "index",
        type: `number`,
        description:
          "The first slide in view, to control it. Use with onIndexChange.",
      },
      {
        name: "defaultIndex",
        type: `number`,
        default: `0`,
        description: "The slide it starts on.",
      },
      {
        name: "onIndexChange",
        type: `(index: number) => void`,
        description: "Called when another slide is showing.",
      },
      {
        name: "slidesPerView",
        type: `number | { base, sm, lg }`,
        default: `1`,
        description:
          "How many slides show at once, or one number per screen width.",
      },
      {
        name: "gap",
        type: `number`,
        default: `0`,
        description: "The space between slides, in rem.",
      },
      {
        name: "loop",
        type: `boolean`,
        default: `false`,
        description:
          "Wraps from the last slide to the first and back with the buttons and keys.",
      },
      {
        name: "autoPlay",
        type: `boolean`,
        default: `false`,
        description: "Moves to the next slide by itself.",
      },
      {
        name: "interval",
        type: `number`,
        default: `5000`,
        description:
          "Milliseconds between slides when autoPlay is on. At least 1000.",
      },
      {
        name: "pauseOnHover",
        type: `boolean`,
        default: `true`,
        description: "Pauses autoplay while the mouse is over the carousel.",
      },
      {
        name: "showPlayPause",
        type: `boolean`,
        default: `true with autoPlay`,
        description: "Shows the play and pause button.",
      },
      {
        name: "playLabel",
        type: `string`,
        default: `"Start autoplay"`,
        description: "The name of the play button.",
      },
      {
        name: "pauseLabel",
        type: `string`,
        default: `"Stop autoplay"`,
        description: "The name of the pause button.",
      },
      {
        name: "showArrows",
        type: `boolean`,
        default: `true`,
        description: "Shows the previous and next buttons.",
      },
      {
        name: "showDots",
        type: `boolean`,
        default: `true`,
        description: "Shows the row of dots.",
      },
      {
        name: "label",
        type: `string`,
        default: `"Carousel"`,
        description: "The accessible name of the carousel.",
      },
      {
        name: "slideLabel",
        type: `(index, count) => string`,
        default: `"1 of 5"`,
        description: "The name of a slide.",
      },
      {
        name: "previousLabel",
        type: `string`,
        default: `"Previous slide"`,
        description: "The name of the previous button.",
      },
      {
        name: "nextLabel",
        type: `string`,
        default: `"Next slide"`,
        description: "The name of the next button.",
      },
      {
        name: "dotLabel",
        type: `(index) => string`,
        default: `"Go to slide 1"`,
        description: "The name of a dot.",
      },
      {
        name: "color",
        type: `string`,
        description:
          "Any CSS color for the focus rings and the selected item inside.",
      },
    ],
  },

  {
    section: "Display",
    slug: "splitter",
    title: "Splitter",
    description:
      "Two panels with a bar between them that you drag to give one more room.",
    hero: "splitter/SplitterBasic",
    usage: `<Splitter className="h-64">
  <List />
  <Details />
</Splitter>`,
    examples: [
      {
        title: "Stacked",
        description: "Set direction to vertical and give the root a height.",
        example: "splitter/SplitterVertical",
      },
    ],
    notes: (
      <>
        <p>
          Pass exactly two children. The position is the share of the first
          panel, in percent, between <code>min</code> and <code>max</code>. The
          bar is a focusable separator: the arrow keys along the splitter move
          it by 5 (10 with Shift), Home and End go to the limits. Mouse, touch
          and pen all drag it, and each panel scrolls inside itself.
        </p>
      </>
    ),
    props: [
      {
        name: "children",
        type: `[ReactNode, ReactNode]`,
        description: "The two panels.",
      },
      {
        name: "direction",
        type: `"horizontal" | "vertical"`,
        default: `"horizontal"`,
        description: "Side by side, or one above the other.",
      },
      {
        name: "defaultPosition",
        type: `number`,
        default: `50`,
        description:
          "The share of the first panel, in percent, when it is not controlled.",
      },
      {
        name: "position",
        type: `number`,
        description:
          "Controls the share of the first panel. Pair it with onPositionChange.",
      },
      {
        name: "onPositionChange",
        type: `(position: number) => void`,
        description: "Called while the bar moves.",
      },
      {
        name: "min",
        type: `number`,
        default: `10`,
        description: "Smallest share of the first panel, in percent.",
      },
      {
        name: "max",
        type: `number`,
        default: `90`,
        description: "Largest share of the first panel, in percent.",
      },
      {
        name: "label",
        type: `string`,
        default: `"Resize panels"`,
        description: "The accessible name of the bar.",
      },
      {
        name: "color",
        type: `string`,
        description:
          "Any CSS color for the focus rings and the selected item inside.",
      },
    ],
  },

  {
    section: "Display",
    slug: "sortable",
    title: "Sortable",
    description:
      "A list whose items you reorder by dragging their handle, or with the keyboard.",
    hero: "sortable/SortableBasic",
    usage: `<Sortable items={items} onChange={setItems} />`,
    examples: [
      {
        title: "Your own rows",
        description:
          "renderItem draws the content, getLabel names an item for screen readers.",
        example: "sortable/SortableCustom",
      },
    ],
    notes: (
      <>
        <p>
          It is controlled: keep the array in state and update it in{" "}
          <code>onChange</code>, which runs once when an item is dropped. Mouse,
          touch and pen: press the handle and drag, and the others make room.
          Keyboard: Tab to a handle, Space or Enter picks the item up, Arrow Up
          and Down move it, Space or Enter drops it, Escape puts it back. A live
          region reads out each step, so a screen reader follows along. The list
          does not scroll by itself while you drag near the edge of the screen.
        </p>
        <p>
          For columns of cards, use <a href="#/components/kanban">Kanban</a>.
        </p>
      </>
    ),
    props: [
      {
        name: "items",
        type: `Item[]`,
        description:
          "The items, each with an id (a string or number, unique) and whatever else you need. Others are skipped.",
      },
      {
        name: "onChange",
        type: `(items) => void`,
        description: "Called with the new order when an item is dropped.",
      },
      {
        name: "renderItem",
        type: `(item, { index, dragging }) => ReactNode`,
        description: "Draws the content of a row. The label by default.",
      },
      {
        name: "getLabel",
        type: `(item) => string`,
        default: `item.label`,
        description: "The text that names an item (its label by default).",
      },
      {
        name: "handleLabel",
        type: `(item) => string`,
        default: `"Reorder Alpha"`,
        description: "The name of the handle button.",
      },
      {
        name: "announcements",
        type: `{ pickUp, move, drop, cancel }`,
        description:
          "Functions that return the sentences the live region reads out, to translate them.",
      },
      {
        name: "itemClassName",
        type: `string`,
        description: "Classes for each row.",
      },
      {
        name: "color",
        type: `string`,
        description:
          "Any CSS color for the focus rings and the selected item inside.",
      },
    ],
  },

  {
    section: "Display",
    slug: "kanban",
    title: "Kanban",
    description:
      "Columns of cards that you move within a column or to another one, with the mouse, touch or the keyboard.",
    hero: "kanban/KanbanBasic",
    usage: `<Kanban columns={columns} onChange={setColumns} />`,
    examples: [
      {
        title: "The built-in card",
        description:
          "A card shows what it has: a title (or label), a priority badge, a description, tags, a due date and an assignee. Give only the fields you need; a card with just a label is just that text.",
        example: "kanban/KanbanCards",
      },
      {
        title: "Your own card",
        description:
          "renderCard draws the inside of the standard card. Add bareCards and it draws the whole card, with the handle placed where you want it.",
        example: "kanban/KanbanCustom",
      },
    ],
    notes: (
      <>
        <p>
          It is controlled: <code>columns</code> is an array of{" "}
          <code>{"{ id, title, items }"}</code> and each item is a card with an
          id that is unique across the whole board. <code>onChange</code> runs
          once, when a card is dropped. Press a card's handle and drag over any
          column, or use the keyboard: Space or Enter picks the card up, Arrow
          Up and Down move it in its column, Arrow Left and Right to another
          column, Space or Enter drops it, Escape puts it back. A live region
          reads out each step. The board scrolls sideways when it is wider than
          the screen.
        </p>
      </>
    ),
    props: [
      {
        name: "columns",
        type: `Column[]`,
        description:
          "The board: { id, title, items }, where items are cards with an id (unique across the board).",
      },
      {
        name: "onChange",
        type: `(columns) => void`,
        description: "Called with the new board when a card is dropped.",
      },
      {
        name: "renderCard",
        type: `(card, { column, dragging, content, handle }) => ReactNode`,
        description:
          "Draws the inside of a card, in the standard card. content is the built-in design, to use or to add to. Without it, the built-in design is used: the title (or label), and when the card has them, priority, description, tags, dueDate and assignee.",
      },
      {
        name: "bareCards",
        type: `boolean`,
        default: `false`,
        description:
          "Needs renderCard. Takes away the standard card (border, background, padding and the handle) so renderCard draws all of it. It gets the handle button in handle: place it in your design, or the card cannot be moved with the mouse or the keyboard.",
      },
      {
        name: "renderColumnHeader",
        type: `(column) => ReactNode`,
        description:
          "Draws a column heading. The title and the number of cards by default.",
      },
      {
        name: "emptyText",
        type: `string`,
        default: `"No cards"`,
        description: "Shown in an empty column.",
      },
      {
        name: "getLabel",
        type: `(card) => string`,
        default: `card.title ?? card.label`,
        description: "The text that names a card (its title, else its label).",
      },
      {
        name: "handleLabel",
        type: `(card) => string`,
        default: `"Move Write"`,
        description: "The name of a card's handle.",
      },
      {
        name: "announcements",
        type: `{ pickUp, move, moveTo, drop, cancel }`,
        description:
          "Functions that return the sentences the live region reads out, to translate them.",
      },
      {
        name: "columnClassName",
        type: `string`,
        description: "Classes for each column (the width is w-72).",
      },
      {
        name: "cardClassName",
        type: `string`,
        description: "Classes for each card.",
      },
      {
        name: "color",
        type: `string`,
        description:
          "Any CSS color for the focus rings and the selected item inside.",
      },
    ],
  },

  // ===== Display =====
  {
    section: "Display",
    slug: "badge",
    title: "Badge",
    description: "A short label for a status, a count or a category.",
    hero: "badge/BadgeVariants",
    usage: `<Badge variant="success">Paid</Badge>`,
    examples: [
      { title: "Appearances", example: "badge/BadgeAppearances" },
      { title: "Dot", example: "badge/BadgeDot" },
      {
        title: "Custom color",
        description: "color takes any CSS color, for one badge.",
        example: "badge/BadgeColor",
      },
    ],
    notes: variantNote,
    props: [
      {
        name: "variant",
        type: `"neutral" | "primary" | "info" | "success" | "warning" | "danger"`,
        default: `"neutral"`,
        description: "Color.",
      },
      {
        name: "appearance",
        type: `"soft" | "solid" | "outline"`,
        default: `"soft"`,
        description: "Tinted, filled or outlined.",
      },
      {
        name: "dot",
        type: "boolean",
        default: "false",
        description: "Shows a small dot before the text.",
      },
      {
        name: "color",
        type: "string",
        description: "Any CSS color, for this badge only.",
      },
    ],
  },
  {
    section: "Display",
    slug: "stat",
    title: "Stat",
    description:
      "One number that matters, with a label and, if you want, a change and a hint.",
    hero: "stat/StatBasic",
    usage: `<Stat label="Revenue" value="$48,200" change="+12.5%" hint="vs last month" />`,
    examples: [
      {
        title: "Icon",
        description: "icon is a small picture in a tinted square.",
        example: "stat/StatIcon",
      },
      {
        title: "Direction and color",
        description:
          "A fall can be good news: trendTone sets the color on its own.",
        example: "stat/StatTrend",
      },
    ],
    notes: (
      <p>
        The direction of the arrow comes from the sign of <Code>change</Code> (
        <Code>+12%</Code>, <Code>-4%</Code>, <Code>3</Code>, <Code>-3</Code>).
        Without a sign the arrow is a dash. Put the sign in the text: screen
        readers do not see the arrow.
      </p>
    ),
    props: [
      { name: "label", type: "node", description: "What the number is." },
      { name: "value", type: "node", description: "The number, formatted." },
      {
        name: "change",
        type: "string | number",
        description: "The change, next to an arrow. Left out, nothing shows.",
      },
      {
        name: "trend",
        type: `"up" | "down" | "flat"`,
        description:
          "The direction of the arrow. By default it comes from the sign of change.",
      },
      {
        name: "trendTone",
        type: `"neutral" | "primary" | "info" | "success" | "warning" | "danger"`,
        description:
          "The color of the change. Up is success and down is danger by default.",
      },
      {
        name: "hint",
        type: "node",
        description: "Small text after the change, like “vs last month”.",
      },
      {
        name: "icon",
        type: "node",
        description:
          "A picture shown in a tinted square, in the top right corner.",
      },
      {
        name: "chart",
        type: "node",
        description:
          "A small chart, such as a Sparkline, at the end of the row of the value. Nothing is shown unless you set it.",
      },
    ],
  },
  {
    section: "Display",
    slug: "description-list",
    title: "DescriptionList",
    description:
      "Label and value pairs, for the detail page of a record such as a customer or an order.",
    hero: "descriptionlist/DescriptionListBasic",
    color: false,
    usage: `<DescriptionList
  items={[
    { label: "Customer", value: "PT Maju Jaya" },
    { label: "Credit limit", value: "Rp 50.000.000" },
  ]}
/>`,
    examples: [
      {
        title: "Columns and inline labels",
        description:
          "columns (2, 3 or 4) starts at the small screen, a phone is always one column. inline puts the label on the left.",
        example: "descriptionlist/DescriptionListColumns",
      },
    ],
    notes: (
      <p>
        A value that is empty (nothing, <Code>null</Code>, an empty text or{" "}
        <Code>false</Code>) shows <Code>emptyText</Code>, so a missing value
        does not leave a hole. <Code>0</Code> is a value, not an empty one.
      </p>
    ),
    props: [
      {
        name: "items",
        type: "{ label, value, id? }[]",
        description:
          "The pairs, in order. label and value can be any node. id is the key when two labels are the same.",
      },
      {
        name: "columns",
        type: "1 | 2 | 3 | 4",
        default: "1",
        description: "Columns from the small screen up. One column on a phone.",
      },
      {
        name: "inline",
        type: "boolean",
        default: "false",
        description:
          "Label on the left of the value, from the small screen up. Above it by default.",
      },
      {
        name: "emptyText",
        type: "node",
        default: `"\u2014"`,
        description: "Shown instead of an empty value.",
      },
    ],
  },
  {
    section: "Display",
    slug: "timeline",
    title: "Timeline",
    description: "Events in order, top to bottom, joined by a line.",
    hero: "timeline/TimelineBasic",
    usage: `<Timeline
  items={[
    { title: "Order placed", time: "Mar 4" },
    { title: "Delivered", time: "Mar 6", variant: "success" },
  ]}
/>`,
    examples: [
      {
        title: "Status colors",
        description: "variant or color changes the dot of one event.",
        example: "timeline/TimelineStatus",
      },
      {
        title: "Icons and dates",
        description:
          "icon replaces the dot. dateTime renders the time as a <time> element.",
        example: "timeline/TimelineIcons",
      },
    ],
    notes: variantNote,
    props: [
      {
        name: "items",
        type: "{ title, description?, time?, dateTime?, icon?, variant?, color? }[]",
        description:
          "The events, from the first on top. time is the text next to the title.",
      },
    ],
  },
  {
    section: "Display",
    slug: "avatar",
    title: "Avatar",
    description:
      "A person or an organisation as a picture, with a fallback. AvatarGroup stacks several.",
    hero: "avatar/AvatarBasic",
    usage: `<Avatar src="/ada.jpg" name="Ada Lovelace" />`,
    examples: [
      {
        title: "Fallbacks",
        description:
          "Without a picture, or when it fails to load: your fallback, the initials of the name, or a person icon.",
        example: "avatar/AvatarFallback",
      },
      { title: "Shape and custom size", example: "avatar/AvatarShapes" },
      {
        title: "Presence",
        description:
          "status adds a small dot: online, away, busy or offline. It is named for screen readers.",
        example: "avatar/AvatarStatus",
      },
      {
        title: "Group",
        description: "max shows that many avatars and then +N.",
        example: "avatar/AvatarGroupExample",
      },
    ],
    notes: (
      <p>
        <Code>AvatarGroup</Code> is exported next to <Code>Avatar</Code>:{" "}
        <Code>{`import { Avatar, AvatarGroup } from "narasphere-ui"`}</Code>.
        Its props are below the Avatar ones.
      </p>
    ),
    props: [
      {
        name: "color",
        type: "string",
        description:
          "Any CSS color: fills the fallback (initials or icon) with it. The text on it is picked for contrast.",
      },
      {
        name: "src",
        type: "string",
        description: "The picture. A broken address shows the fallback.",
      },
      {
        name: "name",
        type: "string",
        description: "Used for the initials and as the default alt text.",
      },
      {
        name: "alt",
        type: "string",
        description:
          "Alt text of the picture. An empty string makes it decorative. Default: name.",
      },
      {
        name: "fallback",
        type: "ReactNode",
        description: "Shown instead of the initials and the icon.",
      },
      {
        name: "shape",
        type: `"circle" | "square"`,
        default: `"circle"`,
        description: "Round or with rounded corners.",
      },
      {
        name: "status",
        type: '"online" | "away" | "busy" | "offline"',
        description:
          "A small dot at the bottom right for presence. Nothing is shown without it.",
      },
      {
        name: "statusLabel",
        type: "string",
        description:
          'What a screen reader hears for the dot. The default is the status in English ("Online").',
      },
      {
        name: "AvatarGroup max",
        type: "number",
        description: "Shows this many avatars, then a +N circle.",
      },
    ],
  },
  {
    section: "Display",
    slug: "kbd",
    title: "Kbd",
    color: false,
    description: "Shows a key of the keyboard, for shortcuts.",
    hero: "kbd/KbdShortcut",
    usage: `<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>`,
    props: [
      {
        name: "children",
        type: "ReactNode",
        description: "The key. Use one Kbd for each key.",
      },
    ],
  },
  {
    section: "Display",
    slug: "divider",
    title: "Divider",
    color: false,
    description:
      "A thin line between groups of content, with an optional label.",
    hero: "divider/DividerBasic",
    usage: `<Divider label="or" />`,
    examples: [{ title: "Vertical", example: "divider/DividerVertical" }],
    props: [
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        default: `"horizontal"`,
        description:
          "A vertical divider is as tall as its row, so put it in a flex row.",
      },
      {
        name: "label",
        type: "ReactNode",
        description:
          "Text in the middle of a horizontal divider. Ignored when vertical.",
      },
    ],
  },
  {
    section: "Display",
    slug: "skeleton",
    title: "Skeleton",
    color: false,
    description: "A pulsing placeholder for content that is still loading.",
    hero: "skeleton/SkeletonCard",
    usage: `<Skeleton className="h-24 w-full" />
<Skeleton lines={3} />
<Skeleton columns={4} rows={5} />
<Skeleton circle />`,
    examples: [
      { title: "Loading to loaded", example: "skeleton/SkeletonLoad" },
      {
        title: "A table that is loading",
        description: "columns and rows make a grid of bars.",
        example: "skeleton/SkeletonTable",
      },
    ],
    notes: (
      <p>
        A skeleton is hidden from screen readers. Put{" "}
        <Code>aria-busy=&quot;true&quot;</Code> on the area that is loading, and
        remove it when the content is there. The pulse stops with reduced
        motion.
      </p>
    ),
    props: [
      {
        name: "lines",
        type: "number",
        description:
          "Makes this many lines of text, the last one shorter. Without it the skeleton is one block.",
      },
      {
        name: "columns",
        type: "number",
        description:
          "Makes a grid of bars with this many columns (up to 12), the shape of a table row. Use rows for more than one row.",
      },
      {
        name: "rows",
        type: "number",
        default: "1",
        description: "How many rows of bars when columns is set (up to 50).",
      },
      {
        name: "circle",
        type: "boolean",
        default: "false",
        description: "A round block, 2.5rem wide by default, for an avatar.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Size and shape of the block: h-24 w-1/2, rounded-full, and so on. The default is one text line high and as wide as the parent.",
      },
    ],
  },
  {
    section: "Display",
    slug: "empty-state",
    title: "EmptyState",
    description:
      "What to show when a list, a table or a search has nothing in it.",
    hero: "empty/EmptyStateBasic",
    usage: `<EmptyState
  title="No projects yet"
  description="Create your first project to get started."
  action={<Button>New project</Button>}
/>`,
    examples: [{ title: "Text only", example: "empty/EmptyStateSimple" }],
    props: [
      {
        name: "icon",
        type: "ReactNode",
        description:
          "An icon, shown in a round badge. Nothing is shown unless you set it.",
      },
      { name: "title", type: "ReactNode", description: "The heading." },
      {
        name: "description",
        type: "ReactNode",
        description: "Smaller text under the title.",
      },
      {
        name: "action",
        type: "ReactNode",
        description: "Buttons or links under the text.",
      },
    ],
  },

  // ===== Navigation =====
  {
    section: "Navigation",
    slug: "tabs",
    title: "Tabs",
    description: "Switch between panels of content that share one place.",
    hero: "tabs/TabsBasic",
    usage: `<Tabs
  items={[
    { value: "account", label: "Account", content: <Account /> },
    { value: "billing", label: "Billing", content: <Billing /> },
  ]}
/>`,
    examples: [
      { title: "Pills, icons and a disabled tab", example: "tabs/TabsPills" },
      {
        title: "Controlled",
        description: "value and onChange keep the tab in your state.",
        example: "tabs/TabsControlled",
      },
      {
        title: "Keep panels mounted",
        description:
          "keepMounted leaves every panel in the page, so what was typed in one stays when the tab changes.",
        example: "tabs/TabsKeepMounted",
      },
    ],
    notes: (
      <p>
        Arrow Left and Right move between the tabs and select the one they land
        on, skipping disabled tabs. Home and End jump to the first and the last.
        On a narrow screen the row of tabs scrolls sideways.
      </p>
    ),
    props: [
      {
        name: "items",
        type: "{ value, label, content, icon?, disabled? }[]",
        description:
          "The tabs. value is a unique id (string or number), content is the panel.",
      },
      {
        name: "value",
        type: "string | number",
        description:
          "The selected tab. Pass it together with onChange to control the tabs yourself.",
      },
      {
        name: "defaultValue",
        type: "string | number",
        default: "first enabled tab",
        description: "The tab selected at the start when you do not use value.",
      },
      {
        name: "onChange",
        type: "(value) => void",
        description: "Called with the value of the tab the user selected.",
      },
      {
        name: "variant",
        type: `"underline" | "pills"`,
        default: `"underline"`,
        description: "How the tabs look.",
      },
      {
        name: "keepMounted",
        type: "boolean",
        default: "false",
        description:
          "Keeps the hidden panels in the page instead of removing them.",
      },
      {
        name: "label",
        type: "string",
        description: "Accessible name of the row of tabs.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "breadcrumb",
    title: "Breadcrumb",
    description: "The path to the current page, as a list of links.",
    hero: "breadcrumb/BreadcrumbBasic",
    usage: `<Breadcrumb
  items={[
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "Narasphere" },
  ]}
/>`,
    examples: [
      { title: "Separator", example: "breadcrumb/BreadcrumbSeparator" },
      {
        title: "With a router",
        description:
          "label can be any node, so a link of your router works. Style it yourself.",
        example: "breadcrumb/BreadcrumbRouter",
      },
    ],
    props: [
      {
        name: "items",
        type: "{ label, href?, onClick? }[]",
        description:
          "The path. The last item is the current page: plain text with aria-current. An earlier one with href is a link, with only onClick a button.",
      },
      {
        name: "separator",
        type: "ReactNode",
        default: "chevron",
        description: "What sits between the items.",
      },
      {
        name: "label",
        type: "string",
        default: `"Breadcrumb"`,
        description: "Accessible name of the navigation.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "link",
    title: "Link",
    description:
      "A link with the look of the theme, and the safe settings for a new tab.",
    hero: "link/LinkBasic",
    usage: `<Link href="https://react.dev" external>React</Link>`,
    examples: [
      {
        title: "External",
        description:
          'external opens a new tab, adds an icon, a hidden text for screen readers and rel="noopener noreferrer".',
        example: "link/LinkExternal",
      },
      {
        title: "Underline, disabled, color",
        example: "link/LinkStates",
      },
    ],
    notes: (
      <p>
        It is a plain <Code>{"<a>"}</Code>. Any link with{" "}
        <Code>target=&quot;_blank&quot;</Code> gets{" "}
        <Code>rel=&quot;noopener noreferrer&quot;</Code>, merged with your own{" "}
        <Code>rel</Code>. For a router, give the route to <Code>href</Code>, or
        copy the classes onto your router&apos;s link.
      </p>
    ),
    props: [
      { name: "href", type: "string", description: "Where the link goes." },
      {
        name: "external",
        type: "boolean",
        default: "false",
        description:
          "Opens a new tab and adds the arrow icon. target can still change the tab.",
      },
      {
        name: "externalLabel",
        type: "string",
        default: `"(opens in a new tab)"`,
        description: "Hidden text for screen readers on an external link.",
      },
      {
        name: "underline",
        type: `"always" | "hover" | "none"`,
        default: `"always"`,
        description:
          "When the link is underlined. Keep it on always for a link inside a sentence.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Removes href, target and onClick, and sets aria-disabled.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "pagination",
    title: "Pagination",
    description: "Buttons to move between the pages of a list.",
    hero: "pagination/PaginationBasic",
    usage: `<Pagination pageCount={20} page={page} onChange={setPage} />`,
    examples: [
      {
        title: "Rows per page and a summary",
        description:
          "Give total and pageSize and it counts the pages. pageSizes adds the page size choice and showSummary the row range. Both stay off until you set them.",
        example: "pagination/PaginationRows",
      },
      {
        title: "With a list",
        description:
          "The component only knows the number of pages. Slicing the list is yours.",
        example: "pagination/PaginationList",
      },
      {
        title: "Width",
        description:
          "siblings is the number of pages on each side of the current one, boundaries the number at each end.",
        example: "pagination/PaginationWidth",
      },
    ],
    notes: (
      <p>
        A long list keeps the same number of buttons while you click through it,
        so the bar does not change width. The dots always hide at least two
        pages: a single hidden page is shown as itself. The current page has{" "}
        <Code>aria-current=&quot;page&quot;</Code>. With no pages the component
        renders nothing.
      </p>
    ),
    props: [
      {
        name: "pageCount",
        type: "number",
        description:
          "The number of pages. Zero or less renders nothing. Leave it out and give total and pageSize instead, and it is counted for you.",
      },
      {
        name: "total",
        type: "number",
        description:
          "The number of rows in all. With pageSize it gives the number of pages, and showSummary needs it.",
      },
      {
        name: "pageSize",
        type: "number",
        description: "Rows per page, to control it. Use with onPageSizeChange.",
      },
      {
        name: "defaultPageSize",
        type: "number",
        default: "10",
        description: "Rows per page when you do not control it.",
      },
      {
        name: "onPageSizeChange",
        type: "(size: number) => void",
        description:
          "Called when someone picks another size. onChange is called too, with the page that now holds the first row on screen.",
      },
      {
        name: "pageSizes",
        type: "number[]",
        description:
          "The sizes to choose from, for example [10, 25, 50]. Shows a choice of rows per page. Nothing is shown without it.",
      },
      {
        name: "showSummary",
        type: "boolean",
        default: "false",
        description: 'Shows the row range, "21–30 / 47". Needs total.',
      },
      {
        name: "getSummary",
        type: "({ from, to, total }) => ReactNode",
        default: '"21–30 / 47"',
        description: "The summary text, to word it your way.",
      },
      {
        name: "pageSizeLabel",
        type: "string",
        description:
          "Text next to the page size choice. Nothing is shown without it.",
      },
      {
        name: "pageSizeAriaLabel",
        type: "string",
        default: '"Rows per page"',
        description:
          "Name of the choice for screen readers, when there is no pageSizeLabel.",
      },
      {
        name: "page",
        type: "number",
        description:
          "The current page, starting at 1. Pass it together with onChange to control the bar yourself. A page out of range is clamped.",
      },
      {
        name: "defaultPage",
        type: "number",
        default: "1",
        description: "The page at the start when you do not use page.",
      },
      {
        name: "onChange",
        type: "(page: number) => void",
        description:
          "Called with the page the user picked. Not called for the current page.",
      },
      {
        name: "siblings",
        type: "number",
        default: "1",
        description: "Pages shown on each side of the current one.",
      },
      {
        name: "boundaries",
        type: "number",
        default: "1",
        description: "Pages always shown at the start and at the end.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Turns every button off, for example while a page loads.",
      },
      {
        name: "label",
        type: "string",
        default: `"Pagination"`,
        description: "Accessible name of the navigation.",
      },
      {
        name: "previousLabel",
        type: "string",
        default: `"Previous page"`,
        description: "Accessible name of the previous button.",
      },
      {
        name: "nextLabel",
        type: "string",
        default: `"Next page"`,
        description: "Accessible name of the next button.",
      },
      {
        name: "getPageLabel",
        type: "(page: number) => string",
        default: "Page 3",
        description: "Accessible name of a page button, for translation.",
      },
    ],
  },

  {
    section: "Navigation",
    slug: "nav-menu",
    title: "NavMenu",
    description:
      "The vertical menu of an app: links, groups that open and close, headings and badges. The contents of a sidebar.",
    hero: "navmenu/NavMenuBasic",
    usage: `<NavMenu
  current={pathname}
  items={[
    { label: "Dashboard", href: "/dashboard" },
    { label: "Orders", children: [{ label: "All orders", href: "/orders" }] },
  ]}
/>`,
    examples: [
      {
        title: "Icons, badges, disabled items and buttons",
        description:
          "An item with only onSelect is a button. badge shows a small value at the end of the row.",
        example: "navmenu/NavMenuBadges",
      },
    ],
    notes: (
      <>
        <p>
          It is the list only: put it in your own sidebar and give that the
          width. Pass the current path as <code>current</code> and the item with
          the same <code>href</code> is marked as the page you are on, and the
          groups above it start open. The match is exact, so use{" "}
          <code>active</code> on an item to keep it marked on a deeper page
          (Orders on /orders/12).
        </p>
        <p>
          A group is a button with no page of its own. Groups open by themselves
          (when you go to a page inside one, or with <code>defaultOpen</code>)
          but never close by themselves, so the current page is never hidden and
          what you open stays open. In a router, use <code>onSelect</code> to
          navigate and call <code>event.preventDefault()</code> (as the examples
          do), or wrap your router link yourself.
        </p>
      </>
    ),
    props: [
      {
        name: "items",
        type: "Item[]",
        description:
          'The entries, in order. An item is { label, href, icon, badge, active, disabled, onSelect(item, event), defaultOpen, children, target, rel }. { type: "label", label } is a heading and { type: "separator" } a line. Other values are skipped.',
      },
      {
        name: "current",
        type: "string",
        description:
          "The page the user is on. The item with the same href gets aria-current and the filled look.",
      },
      {
        name: "onSelect",
        type: "(item, event) => void",
        description:
          "Called when any link or button item is chosen, after the item's own onSelect.",
      },
      {
        name: "label",
        type: "string",
        default: `"Main navigation"`,
        description:
          "The accessible name of the navigation. Name each menu when a page has more than one.",
      },
      {
        name: "color",
        type: "string",
        description:
          "Any CSS color for the current item. The text on it is picked for contrast.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "page-header",
    title: "PageHeader",
    description:
      "The top of a page: breadcrumb, title, description and the buttons of the page.",
    hero: "pageheader/PageHeaderBasic",
    usage: `<PageHeader
  breadcrumbs={[{ label: "Orders", href: "/orders" }, { label: "SO-2041" }]}
  title="Order SO-2041"
  actions={<Button>Edit</Button>}
/>`,
    examples: [
      {
        title: "Title and description only",
        description:
          "A part you do not give is not shown. level sets the heading level.",
        example: "pageheader/PageHeaderMinimal",
      },
    ],
    notes: (
      <p>
        The buttons sit on the right of the title, and below it on a phone. Use{" "}
        <Code>{"level={2}"}</Code> when the page already has an <Code>h1</Code>.
      </p>
    ),
    props: [
      {
        name: "title",
        type: "node",
        description: "The page title, a heading.",
      },
      {
        name: "description",
        type: "node",
        description: "A short text under the title.",
      },
      {
        name: "breadcrumbs",
        type: "{ label, href?, onClick? }[]",
        description:
          "The items of a Breadcrumb (see its page), shown above the title.",
      },
      {
        name: "actions",
        type: "node",
        description: "Usually Buttons, next to the title.",
      },
      {
        name: "level",
        type: "1 | 2 | 3 | 4 | 5 | 6",
        default: "1",
        description: "The heading level of the title.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "stepper",
    title: "Stepper",
    description: "Shows where the user is in a process with several steps.",
    hero: "stepper/StepperBasic",
    usage: `<Stepper
  current={1}
  steps={[{ label: "Account" }, { label: "Profile" }, { label: "Done" }]}
/>`,
    examples: [
      {
        title: "Vertical, with descriptions",
        example: "stepper/StepperVertical",
      },
      {
        title: "Go back",
        description:
          "With onStepClick the steps before the current one become buttons.",
        example: "stepper/StepperClickable",
      },
    ],
    notes: (
      <p>
        On a phone a horizontal stepper only writes the text of the current
        step. The other texts stay for screen readers. A stepper shows progress,
        it does not hold the form: keep the step in your state.
      </p>
    ),
    props: [
      {
        name: "steps",
        type: "{ label, description? }[]",
        description: "The steps, in order.",
      },
      {
        name: "current",
        type: "number",
        default: "0",
        description:
          "Index of the step the user is on (starts at 0). The ones before are complete. A number past the end completes all of them.",
      },
      {
        name: "orientation",
        type: `"horizontal" | "vertical"`,
        default: `"horizontal"`,
        description: "Steps in a row or in a column.",
      },
      {
        name: "onStepClick",
        type: "(index: number) => void",
        description:
          "Makes the steps before the current one buttons, to go back. Without it nothing is clickable.",
      },
    ],
  },
  {
    section: "Navigation",
    slug: "accordion",
    title: "Accordion",
    description: "A list of headings that each open and close a panel.",
    hero: "accordion/AccordionBasic",
    usage: `<Accordion
  items={[
    { value: "a", title: "Shipping", content: "3 to 5 days." },
    { value: "b", title: "Returns", content: "Within 30 days." },
  ]}
/>`,
    examples: [
      {
        title: "Several open at once",
        description: "multiple makes value and onChange use an array.",
        example: "accordion/AccordionMultiple",
      },
      { title: "Controlled", example: "accordion/AccordionControlled" },
    ],
    notes: (
      <p>
        Arrow Up and Down move between the headings, Home and End jump to the
        first and the last. Closed panels are hidden from the keyboard and from
        screen readers, and stay in the page, so what was typed in them is kept.
        The panel slides open, except with reduced motion.
      </p>
    ),
    props: [
      {
        name: "items",
        type: "{ value, title, content, disabled? }[]",
        description: "The panels. value is a unique id (string or number).",
      },
      {
        name: "multiple",
        type: "boolean",
        default: "false",
        description:
          "Lets any number of panels be open. Without it opening one closes the other.",
      },
      {
        name: "value",
        type: "string | number | null | array",
        description:
          "The open panel (an array of them with multiple). Pass it together with onChange to control the accordion yourself.",
      },
      {
        name: "defaultValue",
        type: "string | number | null | array",
        description:
          "The panel open at the start when you do not use value. All closed by default.",
      },
      {
        name: "onChange",
        type: "(value) => void",
        description: "Called with the next value, in the same shape as value.",
      },
    ],
  },
  ...tableDocs,
  ...chartDocs,
  ...extraDocs,
];
