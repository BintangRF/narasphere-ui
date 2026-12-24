// Where `className` and `wrapperClassName` land, per component. Shown as rows
// of the props table. Keep it in step with the components.
//
// One rule for every component:
//   className         the component itself (the box you see)
//   wrapperClassName  the whole field (label, box and hint), only on fields
const wholeField = "the whole field (label, box and hint)";
const field = {
  className: "the bordered box (the part you see, not the label or the hint)",
  wrapperClassName: wholeField,
};

export const classNameTargets = {
  Button: { className: "the <button> itself" },
  Card: { className: "the outer card element" },
  Alert: { className: "the root element" },
  Dialog: { className: "the dialog box" },
  Toaster: { className: "the full-screen layer" },
  Input: field,
  PasswordInput: field,
  Textarea: {
    className: "the <textarea> (it is the bordered box)",
    wrapperClassName: wholeField,
  },
  NumberInput: field,
  CurrencyInput: field,
  SearchInput: field,
  Select: field,
  SelectDropdown: field,
  SearchSelect: field,
  MultiSelect: field,
  Checkbox: {
    className: "the box (the native input)",
    wrapperClassName: "the row that holds the box and the text",
  },
  CheckboxGroup: {
    className: "the list of options",
    wrapperClassName: wholeField,
  },
  RadioGroup: {
    className: "the list of options",
    wrapperClassName: wholeField,
  },
  Switch: {
    className: "the track (the native input)",
    wrapperClassName: "the row that holds the switch and the text",
  },
  Calendar: { className: "the calendar root element" },
  DatePicker: field,
  DateRangePicker: field,
  TimePicker: field,
  FileUpload: {
    className: "the drop zone",
    wrapperClassName: wholeField,
  },
  TagInput: field,
  OTPInput: {
    className: "the row of boxes",
    wrapperClassName: wholeField,
  },
  Slider: {
    className: "the bar (thickness and corners); the thumbs are inside it",
    wrapperClassName: wholeField,
  },
  RangeSlider: {
    className: "the bar (thickness and corners); the thumbs are inside it",
    wrapperClassName: wholeField,
  },
  PhoneInput: field,
  ThemeToggle: {
    className:
      "the root: the single button (variant icon) or the radio group (variant segmented)",
  },
  Form: { className: "the <form> element" },
  FormReset: {
    className: "the Button (it renders a Button and forwards className to it)",
  },
  FormRootError: { className: "the alert box" },
  FormSubmit: {
    className: "the Button (it renders a Button and forwards className to it)",
  },
  Badge: { className: "the <span>" },
  Indicator: {
    className: "the mark (the dot or the number)",
    wrapperClassName: "the wrapper around the mark and what it sits on",
  },
  TimeAgo: { className: "the <time>" },
  TreeSelect: {
    className: "the frame of the field",
    wrapperClassName: "the whole field: label, frame and hint",
  },
  Scheduler: { className: "the root (the border and the size)" },
  Tour: { className: "the panel with the title, text and buttons" },
  QRCode: {
    className: "the <svg> with the code (its width)",
    wrapperClassName: "the <figure>: the code and the text under it",
  },
  Scanner: {
    className: "the box with the camera picture (its size)",
    wrapperClassName: "the root: the picture, the buttons and the status line",
  },
  FilePreview: {
    className: "the box with the file (its height)",
    wrapperClassName: "the root: the frame with the toolbar and the box",
  },
  Barcode: {
    className: "the <svg> with the bars (its width)",
    wrapperClassName: "the <figure>: the bars and the text under them",
  },
  SignaturePad: {
    className: "the box you draw in (its height)",
    wrapperClassName: "the root: the box and the Clear button",
  },
  InlineEdit: {
    className: "the text you see, and the field it turns into",
    wrapperClassName: "the root: the text or field with its error",
  },
  Spinner: { className: "the spinner itself (size-*)" },
  Skeleton: { className: "the root" },
  Divider: { className: "the root" },
  Kbd: { className: "the <kbd>" },
  Avatar: { className: "the root" },
  Progress: {
    className: "the bar (its thickness and corners)",
    wrapperClassName: "the root: the text row and the bar together",
  },
  EmptyState: { className: "the root" },
  Breadcrumb: { className: "the <nav>" },
  Stepper: { className: "the <ol>" },
  Tabs: { className: "the root" },
  SegmentedControl: {
    className: "the row of options",
    wrapperClassName: wholeField,
  },
  Accordion: { className: "the root" },
  Rating: {
    className: "the row of stars (its font size sets the size of the stars)",
    wrapperClassName: wholeField,
  },
  Tooltip: {
    className: "the bubble (width, text size, padding)",
    wrapperClassName:
      "the wrapper around the child, an inline element that shrinks to it (use block or w-full to fill a row)",
  },
  CopyButton: { className: "the <button>" },
  Popover: {
    className: "the panel (give it a width, such as w-72)",
    wrapperClassName:
      "the wrapper around the trigger, an inline element that shrinks to it",
  },
  DropdownMenu: {
    className: "the menu (width, max height)",
    wrapperClassName:
      "the wrapper around the trigger, an inline element that shrinks to it",
  },
  Stat: { className: "the root" },
  Sparkline: { className: "the root (its size: h-8 w-24 by default)" },
  BarChart: {
    className: "the plot (its height, for columns)",
    wrapperClassName: "the whole figure (legend, plot and axis)",
  },
  DonutChart: {
    className: "the ring (its size)",
    wrapperClassName: "the whole figure (ring and legend)",
  },
  DescriptionList: { className: "the <dl>" },
  Pagination: { className: "the <nav>" },
  Table: {
    className:
      "the box around the table (the border, and the part that scrolls: give it a height such as max-h-96)",
  },
  DataTable: {
    className:
      "the box around the table (give it a height such as max-h-96 to keep the header while the rows scroll)",
    wrapperClassName: "the whole thing: toolbar, table and pages",
  },
  NavMenu: { className: "the <nav> (put the width on your sidebar)" },
  AppShell: {
    className: "the root (give it a height to box it)",
    sidebarClassName: "the sidebar (the width is w-64)",
    headerClassName: "the top bar",
    contentClassName: "the main area (the padding)",
  },
  CommandPalette: { className: "the box (the width is max-w-xl)" },
  TreeView: { className: "the root <ul>" },
  TransferList: {
    className: "the root",
    listClassName: "each list (the height is max-h-64)",
  },
  Carousel: { className: "the root (give it a width)" },
  Splitter: { className: "the root (give it a height)" },
  Sortable: {
    className: "the <ul>",
    itemClassName: "each row",
  },
  Kanban: {
    className: "the board",
    columnClassName: "each column (the width is w-72)",
    cardClassName: "each card",
  },
  PageHeader: { className: "the <header>" },
  Timeline: { className: "the <ol>" },
  Link: { className: "the <a>" },
};
