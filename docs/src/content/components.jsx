import Code from "../components/Code";

// ---------- Shared prop rows ----------
const labelAsideProp = {
  name: "labelAside",
  type: "ReactNode",
  description:
    "Optional mini label at the right of the label row, for a short note such as a format, a unit or a hint. Nothing is shown unless you set it (null, false and an empty string show nothing either).",
};
export const fieldProps = [
  {
    name: "label",
    type: "ReactNode",
    description: "Label shown above the control.",
  },
  labelAsideProp,
  {
    name: "hint",
    type: "ReactNode",
    description:
      "Helper text shown below the control. It is replaced by error when there is one.",
  },
  {
    name: "error",
    type: "ReactNode | boolean",
    description:
      "Error message shown below the control. It turns the control red, replaces the hint and sets aria-invalid. Pass true to mark the field invalid without a message.",
  },
  {
    name: "required",
    type: "boolean",
    default: "false",
    description:
      "Shows a red asterisk next to the label and sets aria-required. It only marks the field. It does not validate, so check the value with your schema (for example Zod).",
  },
  {
    name: "disabled",
    type: "boolean",
    default: "false",
    description: "Disables the control. The user cannot change or focus it.",
  },
];
// fieldProps for a component whose mini label has a default of its own.
const fieldPropsWith = (labelAside) =>
  fieldProps.map((p) => (p === labelAsideProp ? { ...p, ...labelAside } : p));
const idProp = {
  name: "id",
  type: "string",
  default: "auto",
  description: "Control id. Generated with useId() when omitted.",
};
const valueProps = (type, extra = {}) => [
  {
    name: "value",
    type: `${type}`,
    description:
      "The current value. Pass it together with onChange to control the component yourself.",
  },
  {
    name: "defaultValue",
    type: `${type}`,
    default: extra.default,
    description:
      "The starting value when you do not use value. The component then keeps track of the value itself.",
  },
  {
    name: "onChange",
    type: `(value: ${type}) => void`,
    description:
      "Called every time the value changes, with the new value itself (not an event).",
  },
  {
    name: "onBlur",
    type: "() => void",
    description:
      "Called when focus leaves the component. React Hook Form uses it to mark the field as touched.",
  },
  {
    name: "name",
    type: "string",
    description:
      "Adds a hidden input with this name, so the value is sent when a plain <form> is submitted.",
  },
];

const optionsProp = {
  name: "options",
  type: "{ value, label, description?, icon?, group?, disabled? }[]",
  description:
    "The choices. Each one needs a value and a label. Options that share the same group are shown together under one heading.",
};

const selectCommon = [
  optionsProp,
  {
    name: "placeholder",
    type: "string",
    default: `"Select…"`,
    description: "Text shown while nothing is selected.",
  },
  {
    name: "clearable",
    type: "boolean",
    default: "false",
    description: "Shows a × button that clears the selection.",
  },
  {
    name: "readOnly",
    type: "boolean",
    default: "false",
    description:
      "Shows the current value but does not let the user open the list or change it.",
  },
  {
    name: "emptyMessage",
    type: "ReactNode",
    default: `"No options found"`,
    description: "Shown in the list when there is nothing to pick.",
  },
  {
    name: "maxHeight",
    type: "string | number",
    default: `"min(16.25rem, 45vh)"`,
    description:
      'Maximum height of the open list, which scrolls when there are more options. Use a CSS length such as "20rem". A plain number is read as pixels. The default also shrinks on short screens.',
  },
  idProp,
];

const searchProps = [
  {
    name: "onSearch",
    type: "(query: string) => void",
    description:
      "Search on your server: called with the typed text after the user pauses typing. When you set it, the list is no longer filtered locally, so update options yourself with the results.",
  },
  {
    name: "loading",
    type: "boolean",
    default: "false",
    description:
      "Shows a spinner and the loading message in the list. Set it while a request is running.",
  },
  {
    name: "loadingMessage",
    type: "ReactNode",
    default: `"Loading…"`,
    description: "Text shown in the list while loading is true.",
  },
  {
    name: "searchDebounce",
    type: "number",
    default: "300",
    description:
      "How long to wait after the last keystroke before calling onSearch, in milliseconds.",
  },
  {
    name: "filterOption",
    type: "(option, query) => boolean",
    default: "label contains the query",
    description:
      "Decides which options match the typed text when filtering locally. Return true to keep an option.",
  },
];

// ---------- Pages ----------
export const componentDocs = [
  // ===== Text inputs =====
  {
    section: "Inputs",
    slug: "input",
    title: "Input",
    description:
      "A single-line text field with label, hint, error state and optional prefix / suffix.",
    rhf: "register",
    valueType: "string",
    hero: "input/InputLabelHint",
    usage: `<Input label="Email" type="email" placeholder="you@example.com" />`,
    examples: [
      {
        title: "Prefix & suffix",
        description:
          "Add text or icons inside the field, such as units, protocols or currency symbols.",
        example: "input/InputPrefixSuffix",
      },
      {
        title: "Mask",
        description:
          "mask shapes what is typed: 9 takes a digit, a a letter, * either, and any other character is a fixed separator.",
        example: "input/InputMask",
      },
      {
        title: "Mask in a form",
        description:
          "A value that arrives unformatted, from a default or from setValue, is masked too.",
        example: "input/InputMaskForm",
      },
      { title: "Error", example: "input/InputError" },
      { title: "Disabled", example: "input/InputDisabled" },
      {
        title: "Input types",
        description:
          "Any native type works: email, password, number, date and more.",
        example: "input/InputTypes",
      },
      {
        title: "Accessing the DOM node",
        description: "The ref is forwarded to the native <input>.",
        example: "input/InputRef",
      },
    ],
    rhfExample: "input/InputRHF",
    nativeProps: "<input>",
    props: [
      ...fieldProps,
      {
        name: "prefix",
        type: "ReactNode",
        description:
          "Content shown inside the field, before the text (a word or an icon).",
      },
      {
        name: "suffix",
        type: "ReactNode",
        description:
          "Content shown inside the field, after the text (a word, an icon or a button).",
      },
      {
        name: "mask",
        type: "string",
        description:
          'Shapes what is typed. 9 takes a digit, a a letter, * a letter or a digit, any other character is a fixed separator: "99.999.999.9-999.999". Characters that do not fit are skipped, so pasting works. The value is the masked text, separators included. A mask of digits only opens the number keypad on a phone.',
      },
      idProp,
      {
        name: "ref",
        type: "Ref<HTMLInputElement>",
        description: "Forwarded to the <input>.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "password-input",
    title: "PasswordInput",
    description: "A password field with a show / hide toggle.",
    rhf: "register",
    valueType: "string",
    hero: "password/PasswordBasic",
    usage: `<PasswordInput label="Password" />`,
    rhfExample: "password/PasswordRHF",
    nativeProps: "<input>",
    props: [
      ...fieldProps,
      {
        name: "toggleable",
        type: "boolean",
        default: "true",
        description:
          "Shows the eye button that lets the user reveal the password. Set false to remove the button.",
      },
      {
        name: "autoComplete",
        type: "string",
        default: `"current-password"`,
        description:
          'Tells the browser which saved password to offer. Use "new-password" on sign-up and change-password forms.',
      },
      idProp,
      {
        name: "showPasswordLabel",
        type: "string",
        default: '"Show password"',
        description:
          "Accessible name of the toggle while the password is hidden.",
      },
      {
        name: "hidePasswordLabel",
        type: "string",
        default: '"Hide password"',
        description: "Accessible name of the toggle while the password shows.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "textarea",
    title: "Textarea",
    description:
      "Multi-line text input with optional auto-resize and character counter.",
    rhf: "register",
    valueType: "string",
    hero: "textarea/TextareaBasic",
    usage: `<Textarea label="Message" rows={4} />`,
    examples: [
      {
        title: "Auto resize",
        description: "The height grows with the content.",
        example: "textarea/TextareaAutoResize",
      },
      { title: "Character count", example: "textarea/TextareaCount" },
    ],
    rhfExample: "textarea/TextareaRHF",
    nativeProps: "<textarea>",
    props: [
      ...fieldProps,
      {
        name: "rows",
        type: "number",
        default: "3",
        description:
          "How many lines of text are visible before the field scrolls.",
      },
      {
        name: "autoResize",
        type: "boolean",
        default: "false",
        description:
          "Grows the height as the user types, so the text never scrolls. The manual resize handle is hidden.",
      },
      {
        name: "showCount",
        type: "boolean",
        default: "false",
        description:
          "Shows a character counter below the field, as 12/200 when maxLength is set.",
      },
      {
        name: "maxLength",
        type: "number",
        description:
          "Most characters the user can type. The browser blocks anything longer.",
      },
      idProp,
    ],
  },
  {
    section: "Inputs",
    slug: "number-input",
    title: "NumberInput",
    description:
      'Numeric input with − / + buttons, min / max and step. It formats as you type: "." for decimals and "," for thousands by default, and you can swap them.',
    rhf: "controller",
    valueType: "number | null",
    hero: "number/NumberBasic",
    usage: `const [quantity, setQuantity] = useState(1);

<NumberInput label="Quantity" min={1} max={10} value={quantity} onChange={setQuantity} />`,
    notes: (
      <p>
        The number is formatted while you type, the same in every browser and
        language: <Code>.</Code> for decimals and <Code>,</Code> for thousands (
        <Code>1234.5</Code> shows as <Code>1,234.5</Code>). The value you
        receive is always a plain number, or <Code>null</Code> when empty. The
        Arrow Up and Arrow Down keys change it by <Code>step</Code>.
      </p>
    ),
    examples: [
      {
        title: "Comma as the decimal symbol",
        description: (
          <>
            Set <Code>decimalSeparator</Code> to <Code>","</Code> and the
            thousands symbol becomes <Code>.</Code> automatically (
            <Code>1234.5</Code> shows as <Code>1.234,5</Code>). The value you
            receive is still the plain number <Code>1234.5</Code>.
          </>
        ),
        example: "number/NumberComma",
      },
      {
        title: "Decimal step",
        description: (
          <>
            The decimals you can type follow <Code>step</Code>, so{" "}
            <Code>step={"{0.5}"}</Code> allows one decimal. Set{" "}
            <Code>decimals</Code> to allow more decimal digits.
          </>
        ),
        example: "number/NumberDecimal",
      },
      {
        title: "Mini label",
        description: (
          <>
            Nothing is shown by default. Set <Code>labelAside</Code> (any text
            or element) to add a small text next to the label, for example to
            tell the user which symbol to type. Some keyboards show{" "}
            <Code>,</Code> on the decimal pad, so this saves them a guess.
          </>
        ),
        example: "number/NumberMiniLabel",
      },
      { title: "Without buttons", example: "number/NumberNoControls" },
    ],
    rhfExample: "number/NumberRHF",
    props: [
      ...fieldProps,
      {
        name: "min",
        type: "number",
        description:
          "Lowest value the − button and Arrow Down can reach. The − button is disabled there. A number typed below it is not corrected, so also check it in your schema.",
      },
      {
        name: "max",
        type: "number",
        description:
          "Highest value the + button and Arrow Up can reach. The + button is disabled there. A number typed above it is not corrected, so also check it in your schema.",
      },
      {
        name: "step",
        type: 'number | "any"',
        default: "1",
        description:
          'How much the − / + buttons and the Arrow keys add or subtract. It also sets how many decimals can be typed (see decimals). "any" steps by 1 and allows up to 8 decimals.',
      },
      {
        name: "decimals",
        type: "number",
        default: "the decimals in step",
        description:
          "Most decimal digits the user can type, for example 2 allows 12.75. Use 0 for whole numbers only. Extra digits are dropped as they are typed.",
      },
      {
        name: "decimalSeparator",
        type: '"." | ","',
        default: `"."`,
        description:
          'Decimal symbol. The thousands symbol is always the other one: "," when this is ".", and "." when this is ",".',
      },
      {
        name: "showControls",
        type: "boolean",
        default: "true",
        description:
          "Shows the − / + buttons next to the field. Set false for a plain field (the Arrow keys still work).",
      },
      {
        name: "readOnly",
        type: "boolean",
        default: "false",
        description:
          "Shows the value but does not let the user change it, with the keyboard or the buttons.",
      },
      ...valueProps("number | null", { default: "null" }),
      idProp,
      {
        name: "decreaseLabel",
        type: "string",
        default: '"Decrease"',
        description: "Accessible name of the minus button.",
      },
      {
        name: "increaseLabel",
        type: "string",
        default: '"Increase"',
        description: "Accessible name of the plus button.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "currency-input",
    title: "CurrencyInput",
    description:
      "Money input that formats while you type: 1500000 → 1,500,000. Configurable decimals and separators.",
    rhf: "controller",
    valueType: "number | null",
    hero: "currency/CurrencyBasic",
    usage: `const [price, setPrice] = useState(null);

<CurrencyInput label="Price" value={price} onChange={setPrice} />`,
    notes: (
      <p>
        By default thousands use <Code>,</Code> and decimals use <Code>.</Code>,
        with the prefix <Code>Rp</Code> and no decimals. The value you receive
        is always a plain number. Formatting is for display only. To tell the
        user which symbols to type, add a mini label with{" "}
        <Code>labelAside</Code>.
      </p>
    ),
    examples: [
      {
        title: "Decimals",
        description: (
          <>
            Set <Code>decimals</Code> to allow cents. Zeros are padded on blur
            (turn off with <Code>fixedDecimals={"{false}"}</Code>).
          </>
        ),
        example: "currency/CurrencyDecimals",
      },
      {
        title: "Other currencies & separators",
        example: "currency/CurrencyCustom",
      },
    ],
    rhfExample: "currency/CurrencyRHF",
    props: [
      ...fieldProps,
      ...valueProps("number | null", { default: "null" }),
      {
        name: "decimals",
        type: "number",
        default: "0",
        description:
          "Most decimal digits the user can type. 0 means whole numbers only.",
      },
      {
        name: "fixedDecimals",
        type: "boolean",
        default: "true",
        description:
          "Adds zeros up to decimals when the field loses focus, so 1.5 becomes 1.50. Set false to keep what was typed.",
      },
      {
        name: "prefix",
        type: "ReactNode",
        default: `"Rp"`,
        description:
          "Currency symbol shown inside the field, before the number. Pass null to hide it.",
      },
      {
        name: "suffix",
        type: "ReactNode",
        description: "Content shown inside the field, after the number.",
      },
      {
        name: "decimalSeparator",
        type: "string",
        default: `"."`,
        description:
          'The symbol between the whole number and the decimals. Use "," for 1.234,56.',
      },
      {
        name: "thousandSeparator",
        type: "string",
        default: "the other one",
        description:
          'Thousands separator. By default it is the opposite of decimalSeparator ("," or "."), so you only need to set decimalSeparator.',
      },
      {
        name: "allowNegative",
        type: "boolean",
        default: "false",
        description:
          "Lets the user type a minus sign for negative amounts. Off by default, since prices are usually positive.",
      },
      idProp,
    ],
  },
  {
    section: "Inputs",
    slug: "search-input",
    title: "SearchInput",
    description:
      "Search field with icon, clear button and a debounced onSearch callback.",
    rhf: "register",
    valueType: "string",
    hero: "search/SearchBasic",
    usage: `<SearchInput onSearch={(query) => fetchResults(query)} />`,
    notes: (
      <p>
        <Code>onSearch</Code> fires after the user stops typing for{" "}
        <Code>debounce</Code> ms. Press <Code>Enter</Code> to search immediately
        and <Code>Escape</Code> to clear.
      </p>
    ),
    examples: [{ title: "Filtering a list", example: "search/SearchFilter" }],
    nativeProps: "<input>",
    props: [
      ...fieldProps,
      {
        name: "onSearch",
        type: "(query: string) => void",
        description:
          "Called with the text after the user pauses typing. It is also called right away on Enter, and with an empty string when the field is cleared.",
      },
      {
        name: "debounce",
        type: "number",
        default: "300",
        description:
          "How long to wait after the last keystroke before calling onSearch, in milliseconds.",
      },
      {
        name: "clearable",
        type: "boolean",
        default: "true",
        description:
          "Shows a × button that empties the field. It only appears when there is text.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Search…"`,
        description: "Hint text shown while the field is empty.",
      },
      idProp,
      {
        name: "clearLabel",
        type: "string",
        default: '"Clear search"',
        description: "Accessible name of the clear button.",
      },
    ],
  },

  // ===== Dropdowns, selection controls and Rating =====
  {
    section: "Dropdowns",
    slug: "select",
    title: "Select",
    description:
      "A styled native <select>. Lightweight, and uses the OS picker on mobile.",
    rhf: "register",
    valueType: "string",
    hero: "select/SelectBasic",
    usage: `<Select
  label="Role"
  placeholder="Choose a role"
  options={[
    { value: "admin", label: "Administrator" },
    { value: "viewer", label: "Viewer" },
  ]}
/>`,
    notes: (
      <p>
        Need icons, descriptions or search? Use{" "}
        <a href="#/components/select-dropdown">SelectDropdown</a> or{" "}
        <a href="#/components/search-select">SearchSelect</a>.
      </p>
    ),
    examples: [{ title: "Option groups", example: "select/SelectGroups" }],
    rhfExample: "select/SelectRHF",
    nativeProps: "<select>",
    props: [
      ...fieldProps,
      {
        name: "options",
        type: "{ value, label, disabled? }[] | { label, options }[]",
        description:
          "The choices. Pass { label, options } items to group them under a heading (rendered as <optgroup>).",
      },
      {
        name: "placeholder",
        type: "string",
        description: `Adds an empty first option (value ""). Validate it with z.string().min(1).`,
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "Your own <option> elements, used instead of the options prop.",
      },
      idProp,
    ],
  },
  {
    section: "Dropdowns",
    slug: "select-dropdown",
    title: "SelectDropdown",
    description:
      "A fully custom dropdown with icons, descriptions, groups and keyboard navigation.",
    rhf: "controller",
    valueType: "string | number | null",
    hero: "dropdown/DropdownBasic",
    usage: `<SelectDropdown label="Status" options={options} value={status} onChange={setStatus} />`,
    notes: (
      <p>
        Keyboard: <Code>↑</Code> <Code>↓</Code> to move, <Code>Enter</Code> /{" "}
        <Code>Space</Code> to select, <Code>Esc</Code> to close, and type
        letters to jump to an option.
      </p>
    ),
    examples: [
      { title: "Groups & clearable", example: "dropdown/DropdownGroups" },
    ],
    rhfExample: "dropdown/DropdownRHF",
    props: [
      ...fieldProps,
      ...valueProps("string | number | null", { default: "null" }),
      ...selectCommon,
      {
        name: "removeLabel",
        type: "(label: string) => string",
        description: "Accessible name of the button that removes a chip.",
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
    section: "Dropdowns",
    slug: "search-select",
    title: "SearchSelect",
    description:
      "A dropdown with a search box. Filter locally or load options from an API.",
    rhf: "controller",
    valueType: "string | number | null",
    hero: "searchselect/SearchSelectBasic",
    usage: `<SearchSelect label="Country" options={countries} value={country} onChange={setCountry} />`,
    examples: [
      {
        title: "Async options",
        description: (
          <>
            Pass <Code>onSearch</Code> to fetch options from a server and{" "}
            <Code>loading</Code> while waiting. Labels of selected values are
            remembered even after the options list changes.
          </>
        ),
        example: "searchselect/SearchSelectAsync",
      },
    ],
    rhfExample: "searchselect/SearchSelectRHF",
    props: [
      ...fieldProps,
      ...valueProps("string | number | null", { default: "null" }),
      ...selectCommon,
      ...searchProps,
      {
        name: "removeLabel",
        type: "(label: string) => string",
        description: "Accessible name of the button that removes a chip.",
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
    section: "Dropdowns",
    slug: "multi-select",
    title: "MultiSelect",
    description:
      "Select several options, shown as removable chips. Searchable by default.",
    rhf: "controller",
    valueType: "value[]",
    hero: "multiselect/MultiSelectBasic",
    usage: `<MultiSelect label="Skills" options={skills} value={selected} onChange={setSelected} />`,
    notes: (
      <p>
        <Code>Backspace</Code> in an empty search box removes the last chip.
      </p>
    ),
    examples: [
      {
        title: "Limit & without search",
        example: "multiselect/MultiSelectMax",
      },
    ],
    rhfExample: "multiselect/MultiSelectRHF",
    props: [
      ...fieldProps,
      ...valueProps("(string | number)[]", { default: "[]" }),
      ...selectCommon,
      {
        name: "searchable",
        type: "boolean",
        default: "true",
        description:
          "Lets the user type inside the field to filter the options. Set false for a plain list.",
      },
      {
        name: "maxSelected",
        type: "number",
        description:
          "Most options that can be selected. Once the limit is reached, the other options cannot be picked until one is removed.",
      },
      {
        name: "closeOnSelect",
        type: "boolean",
        default: "false",
        description:
          "Closes the list after every pick. By default it stays open so several options can be picked in a row.",
      },
      ...searchProps,
      {
        name: "removeLabel",
        type: "(label: string) => string",
        description: "Accessible name of the button that removes a chip.",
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
    section: "Selection Controls",
    slug: "checkbox",
    title: "Checkbox",
    description: "A checkbox with label, description and indeterminate state.",
    rhf: "register",
    valueType: "boolean",
    hero: "checkbox/CheckboxBasic",
    usage: `<Checkbox label="Remember me" />`,
    examples: [
      { title: "With description", example: "checkbox/CheckboxDescription" },
      {
        title: "Indeterminate",
        description: "Show a partially-selected state, e.g. for “select all”.",
        example: "checkbox/CheckboxIndeterminate",
      },
    ],
    rhfExample: "checkbox/CheckboxRHF",
    nativeProps: `<input type="checkbox">`,
    props: [
      {
        name: "label",
        type: "ReactNode",
        description: "Text shown next to the checkbox.",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "Smaller text shown below the label.",
      },
      {
        name: "error",
        type: "ReactNode",
        description:
          "Error message shown below the label. It replaces the description.",
      },
      {
        name: "indeterminate",
        type: "boolean",
        default: "false",
        description:
          'Shows a dash instead of a tick, for a "select all" box when only some items are selected. It only changes the look. It does not change checked.',
      },
      {
        name: "checked",
        type: "boolean",
        description:
          "Whether the box is ticked, controlled by your state. Pass it together with onChange.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        description:
          "Whether the box starts ticked. The component keeps track of it afterwards.",
      },
      {
        name: "onChange",
        type: "(event) => void",
        description:
          "Called when the box is ticked or unticked, with the native change event. Read event.target.checked.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Disables the checkbox. The user cannot change or focus it.",
      },
      idProp,
    ],
  },
  {
    section: "Selection Controls",
    slug: "checkbox-group",
    title: "CheckboxGroup",
    description:
      "A list of checkboxes whose value is an array of the checked options.",
    rhf: "controller",
    valueType: "value[]",
    hero: "checkboxgroup/CheckboxGroupBasic",
    usage: `<CheckboxGroup label="Notify me via" options={options} value={value} onChange={setValue} />`,
    examples: [
      { title: "Horizontal", example: "checkboxgroup/CheckboxGroupHorizontal" },
    ],
    rhfExample: "checkboxgroup/CheckboxGroupRHF",
    props: [
      ...fieldProps,
      ...valueProps("(string | number)[]", { default: "[]" }),
      {
        name: "options",
        type: "{ value, label, description?, disabled? }[]",
        description:
          "The checkboxes to show. Each one needs a value and a label. description adds smaller text below the label, and disabled turns off that checkbox only.",
      },
      {
        name: "orientation",
        type: `"vertical" | "horizontal"`,
        default: `"vertical"`,
        description:
          "Whether the checkboxes are stacked (vertical) or placed side by side (horizontal).",
      },
      idProp,
    ],
  },
  {
    section: "Selection Controls",
    slug: "radio-group",
    title: "RadioGroup",
    description:
      "Choose one option from a list. Native radios, so arrow keys work out of the box.",
    rhf: "controller",
    valueType: "value | null",
    hero: "radio/RadioBasic",
    usage: `<RadioGroup label="Delivery" options={options} value={value} onChange={setValue} />`,
    examples: [
      { title: "Card variant", example: "radio/RadioCard" },
      { title: "Horizontal", example: "radio/RadioHorizontal" },
    ],
    rhfExample: "radio/RadioRHF",
    props: [
      ...fieldProps,
      ...valueProps("string | number | null", { default: "null" }),
      {
        name: "options",
        type: "{ value, label, description?, disabled? }[]",
        description:
          "The choices to show. Each one needs a value and a label. description adds smaller text below the label, and disabled turns off that option only.",
      },
      {
        name: "variant",
        type: `"default" | "card"`,
        default: `"default"`,
        description:
          'How each option looks. "card" shows every option as a bordered box that can be clicked anywhere.',
      },
      {
        name: "orientation",
        type: `"vertical" | "horizontal"`,
        default: `"vertical"`,
        description:
          "Whether the options are stacked (vertical) or placed side by side (horizontal).",
      },
      idProp,
    ],
  },
  {
    section: "Selection Controls",
    slug: "switch",
    title: "Switch",
    description: "An on / off toggle for settings that apply immediately.",
    rhf: "register",
    valueType: "boolean",
    hero: "switch/SwitchBasic",
    usage: `<Switch label="Email alerts" />`,
    rhfExample: "switch/SwitchRHF",
    nativeProps: `<input type="checkbox" role="switch">`,
    props: [
      {
        name: "label",
        type: "ReactNode",
        description: "Text shown next to the switch.",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "Smaller text shown below the label.",
      },
      {
        name: "error",
        type: "ReactNode",
        description:
          "Error message shown below the label. It replaces the description.",
      },
      {
        name: "checked",
        type: "boolean",
        description:
          "Whether the switch is on, controlled by your state. Pass it together with onChange.",
      },
      {
        name: "defaultChecked",
        type: "boolean",
        description:
          "Whether the switch starts on. The component keeps track of it afterwards.",
      },
      {
        name: "onChange",
        type: "(event) => void",
        description:
          "Called when the switch is turned on or off, with the native change event. Read event.target.checked.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Disables the switch. The user cannot change or focus it.",
      },
      idProp,
    ],
  },

  {
    section: "Selection Controls",
    slug: "segmented-control",
    title: "SegmentedControl",
    description:
      "Pick one option from a short row of joined buttons. Native radios, so arrow keys work.",
    rhf: "controller",
    valueType: "value | null",
    hero: "segmented/SegmentedBasic",
    usage: `<SegmentedControl label="View" options={options} value={value} onChange={setValue} />`,
    examples: [
      { title: "Icons and full width", example: "segmented/SegmentedIcons" },
    ],
    rhfExample: "segmented/SegmentedRHF",
    props: [
      ...fieldProps,
      ...valueProps("string | number | null", { default: "null" }),
      {
        name: "options",
        type: "{ value, label, icon?, disabled? }[]",
        description:
          "The choices. Each one needs a value and a label. icon is shown before the label, and disabled turns off that option only.",
      },
      idProp,
    ],
  },
  {
    section: "Sliders & Rating",
    slug: "rating",
    title: "Rating",
    description:
      "Stars the user clicks to rate something, or a score shown read-only.",
    rhf: "controller",
    valueType: "number",
    hero: "rating/RatingBasic",
    usage: `<Rating label="Your rating" value={value} onChange={setValue} />`,
    examples: [
      {
        title: "Read only",
        description:
          "A read-only rating may be fractional: 4.3 fills four stars and 30% of the fifth.",
        example: "rating/RatingReadOnly",
      },
      { title: "More stars, no clearing", example: "rating/RatingMax" },
    ],
    rhfExample: "rating/RatingRHF",
    notes: (
      <p>
        The value is a number, and <Code>0</Code> means no rating. Pointing at a
        star previews it. The filled color is <Code>--ui-warning</Code>; the{" "}
        <Code>color</Code> prop (or <Code>--ui-rating</Code>) changes it.
      </p>
    ),
    props: [
      ...fieldProps,
      {
        name: "color",
        type: "string",
        default: "--ui-warning",
        description:
          "Any CSS color for the filled stars. The brand color is not used.",
      },
      ...valueProps("number", { default: "0" }),
      {
        name: "max",
        type: "number",
        default: "5",
        description: "Number of stars, from 1 to 20.",
      },
      {
        name: "readOnly",
        type: "boolean",
        default: "false",
        description:
          "Shows the score without inputs. The value may be fractional.",
      },
      {
        name: "allowClear",
        type: "boolean",
        default: "true",
        description:
          "Clicking the chosen star again, or pressing Delete or Backspace, goes back to 0.",
      },
      {
        name: "getLabel",
        type: "(n: number, max: number) => string",
        default: `"3 of 5"`,
        description: "Accessible name of a star. Use it to translate the text.",
      },
      idProp,
    ],
  },

  // ===== Date & time =====
  {
    section: "Date & Time",
    slug: "date-picker",
    title: "DatePicker",
    description:
      "Pick a date from a popover calendar with full keyboard support.",
    rhf: "controller",
    valueType: "Date | null",
    hero: "datepicker/DatePickerBasic",
    usage: `<DatePicker label="Due date" value={date} onChange={setDate} />`,
    notes: (
      <>
        <p>
          The month and the year in the calendar header are dropdowns, so a date
          far from today (a birthday, for example) takes two clicks instead of
          many. Without <Code>min</Code> and <Code>max</Code> the year list
          reaches 100 years back and 20 years ahead. With them, it only lists
          the years in between, and months fully outside the range cannot be
          chosen. Use <Code>yearRange</Code> to set the first and last year
          yourself.
        </p>
        <p>
          Calendar keys: arrows move by day / week, <Code>PageUp</Code> /{" "}
          <Code>PageDown</Code> change month (with <Code>Shift</Code> for year),{" "}
          <Code>Home</Code> / <Code>End</Code> jump to the week edges.
        </p>
      </>
    ),
    examples: [
      {
        title: "Min, max & disabled dates",
        example: "datepicker/DatePickerConstraints",
      },
      {
        title: "Locale & format",
        description: (
          <>
            Month and weekday names follow <Code>locale</Code>. Pass{" "}
            <Code>format</Code> for full control.
          </>
        ),
        example: "datepicker/DatePickerLocale",
      },
      {
        title: "Year range",
        description: (
          <>
            <Code>yearRange</Code> sets the first and last year in the year
            dropdown. It does not disable any date.
          </>
        ),
        example: "datepicker/DatePickerYearRange",
      },
    ],
    rhfExample: "datepicker/DatePickerRHF",
    props: [
      ...fieldProps,
      ...valueProps("Date | null", { default: "null" }),
      {
        name: "min",
        type: "Date",
        description:
          "Earliest date the user can pick. Earlier dates are greyed out.",
      },
      {
        name: "max",
        type: "Date",
        description:
          "Latest date the user can pick. Later dates are greyed out.",
      },
      {
        name: "isDateDisabled",
        type: "(date: Date) => boolean",
        description:
          "Return true for a date that cannot be picked. For example (d) => d.getDay() === 0 blocks every Sunday.",
      },
      {
        name: "locale",
        type: "string",
        default: `"en-US"`,
        description:
          'Language of the month and weekday names, and of the date shown in the field, for example "id-ID".',
      },
      {
        name: "format",
        type: "(date: Date) => string",
        description:
          "Turns the picked date into the text shown in the field. Use it when the locale default is not the format you want.",
      },
      {
        name: "weekStartsOn",
        type: "0 | 1 | 2 | 3 | 4 | 5 | 6",
        default: "1",
        description:
          "Which weekday comes first in the calendar: 0 is Sunday, 1 is Monday, and so on.",
      },
      {
        name: "yearRange",
        type: "[number, number]",
        description:
          "First and last year listed in the year dropdown, for example [1950, 2030]. Without it the list covers the years of min and max, or 100 years back and 20 years ahead when they are not set. min and max still cut the list, and the year being shown is always in it. It only changes the dropdown: it does not disable any date.",
      },
      {
        name: "clearable",
        type: "boolean",
        default: "true",
        description:
          "Shows a × button that clears the date once one is picked.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Select date"`,
        description: "Hint text shown while no date is picked.",
      },
      idProp,
    ],
  },
  {
    section: "Date & Time",
    slug: "date-range-picker",
    title: "DateRangePicker",
    description: "Pick a start and end date in one calendar.",
    rhf: "controller",
    valueType: "{ from, to } | null",
    hero: "daterange/DateRangeBasic",
    usage: `<DateRangePicker label="Stay" value={range} onChange={setRange} />`,
    examples: [
      {
        title: "Quick ranges",
        description:
          "presets adds one-click ranges next to the calendar. dateRangePresets is a ready-made list you can extend.",
        example: "daterange/DateRangePresets",
      },
    ],
    notes: (
      <p>
        The first click sets the start date, the second click sets the end date
        and closes the calendar. <Code>onChange</Code> fires only once both
        dates are picked (or when the value is cleared). Closing the calendar
        after picking only a start date keeps the previous range. The month and
        the year in the calendar header are dropdowns, so a far away month takes
        two clicks.
      </p>
    ),
    rhfExample: "daterange/DateRangeRHF",
    props: [
      ...fieldProps,
      ...valueProps("{ from: Date | null, to: Date | null } | null", {
        default: "null",
      }),
      {
        name: "min",
        type: "Date",
        description:
          "Earliest date the user can pick. Earlier dates are greyed out.",
      },
      {
        name: "max",
        type: "Date",
        description:
          "Latest date the user can pick. Later dates are greyed out.",
      },
      {
        name: "isDateDisabled",
        type: "(date: Date) => boolean",
        description:
          "Return true for a date that cannot be picked. For example (d) => d.getDay() === 0 blocks every Sunday.",
      },
      {
        name: "presets",
        type: "{ label, range }[]",
        description:
          "Quick ranges shown next to the calendar. A range is { from, to } or a function of today's date. A preset outside min and max is disabled. Nothing is shown without it. dateRangePresets is a ready-made list (Today, Yesterday, Last 7 days, Last 30 days, This month, Last month).",
      },
      {
        name: "presetsLabel",
        type: "string",
        default: '"Quick ranges"',
        description:
          "The name of the group of quick ranges, for screen readers.",
      },
      {
        name: "locale",
        type: "string",
        default: `"en-US"`,
        description:
          'Language of the month and weekday names, and of the dates shown in the field, for example "id-ID".',
      },
      {
        name: "format",
        type: "(date: Date) => string",
        description:
          "Turns one picked date into the text shown in the field. It is used for both the start and the end date.",
      },
      {
        name: "weekStartsOn",
        type: "0 | 1 | 2 | 3 | 4 | 5 | 6",
        default: "1",
        description:
          "Which weekday comes first in the calendar: 0 is Sunday, 1 is Monday, and so on.",
      },
      {
        name: "yearRange",
        type: "[number, number]",
        description:
          "First and last year listed in the year dropdown, for example [1950, 2030]. Without it the list covers the years of min and max, or 100 years back and 20 years ahead when they are not set. min and max still cut the list, and the year being shown is always in it. It only changes the dropdown: it does not disable any date.",
      },
      {
        name: "clearable",
        type: "boolean",
        default: "true",
        description:
          "Shows a × button that clears the range once one is picked.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Select date range"`,
        description: "Hint text shown while no range is picked.",
      },
      idProp,
    ],
  },
  {
    section: "Date & Time",
    slug: "time-picker",
    title: "TimePicker",
    description:
      "A time picker with hour, minute and optional second columns, in 24-hour or 12-hour (AM / PM) format.",
    rhf: "controller",
    valueType: `"HH:mm" | "HH:mm:ss" | null`,
    hero: "time/TimeBasic",
    usage: `<TimePicker label="Start time" value={time} onChange={setTime} />`,
    examples: [
      { title: "Minute step", example: "time/TimeStep" },
      {
        title: "Hours, minutes and seconds",
        description: (
          <>
            <Code>precision</Code> chooses which columns show. The steps decide
            which values the columns list: a step of <Code>1</Code> lists every
            value, so the time can be exact.
          </>
        ),
        example: "time/TimePrecision",
      },
      {
        title: "12-hour clock (AM / PM)",
        description: (
          <>
            <Code>hour12</Code> only changes what the user sees. The value is
            still a 24-hour string.
          </>
        ),
        example: "time/Time12h",
      },
    ],
    notes: (
      <>
        <p>
          The value is always a 24-hour, zero-padded string such as{" "}
          <Code>{"09:05"}</Code> (or <Code>{"09:05:30"}</Code> with{" "}
          <Code>precision="second"</Code>), or <Code>null</Code> when empty. It
          stays the same with <Code>hour12</Code>, so two times can be compared
          with &lt; and &gt; directly.
        </p>
        <p>
          Every click sets the value. The popover closes when the last column is
          clicked: minutes, seconds, or AM / PM in 12-hour mode. Click outside
          it to close earlier.
        </p>
      </>
    ),
    rhfExample: "time/TimeRHF",
    props: [
      ...fieldProps,
      ...valueProps(`string | null`, { default: "null" }),
      {
        name: "precision",
        type: `"hour" | "minute" | "second"`,
        default: `"minute"`,
        description:
          'Which columns the picker shows. "hour" shows hours only (the value ends in :00), "minute" adds minutes, "second" adds seconds and makes the value "HH:mm:ss". Set minuteStep and secondStep to 1 to be able to pick every value.',
      },
      {
        name: "hour12",
        type: "boolean",
        default: "false",
        description:
          "Shows a 12-hour clock with an AM / PM column, in the list and in the field. The value is still a 24-hour string.",
      },
      {
        name: "hourStep",
        type: "number",
        default: "1",
        description:
          "Gap between the hours, from 1 to 24. 1 shows every hour, and 2 shows 00, 02, 04 and so on.",
      },
      {
        name: "minuteStep",
        type: "number",
        default: "5",
        description:
          "Gap between the minutes in the list, from 1 to 60. 5 shows 00, 05, 10 and so on, 15 shows 00, 15, 30, 45, and 1 shows every minute.",
      },
      {
        name: "secondStep",
        type: "number",
        default: "5",
        description:
          'Gap between the seconds in the list, from 1 to 60. Only used with precision="second". 1 shows every second.',
      },
      {
        name: "clearable",
        type: "boolean",
        default: "true",
        description:
          "Shows a × button that clears the time once one is picked.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Select time"`,
        description: "Hint text shown while no time is picked.",
      },
      idProp,
    ],
  },

  // ===== Tag, OTP, sliders, phone and file upload =====
  {
    section: "Inputs",
    slug: "tag-input",
    title: "TagInput",
    description:
      "Type free-form tags. Enter or comma adds a tag, Backspace removes the last one.",
    rhf: "controller",
    valueType: "string[]",
    hero: "tag/TagBasic",
    usage: `<TagInput label="Tags" value={tags} onChange={setTags} />`,
    examples: [{ title: "Validation & limit", example: "tag/TagValidate" }],
    rhfExample: "tag/TagRHF",
    props: [
      ...fieldProps,
      ...valueProps("string[]", { default: "[]" }),
      {
        name: "separators",
        type: "string[]",
        default: `["Enter", ","]`,
        description:
          'Keys that turn the typed text into a tag, written as key names such as "Enter" or ",".',
      },
      {
        name: "maxTags",
        type: "number",
        description:
          "Most tags the user can add. A counter such as 3/5 is shown, and extra tags are refused.",
      },
      {
        name: "allowDuplicates",
        type: "boolean",
        default: "false",
        description:
          "Lets the same tag be added twice. By default a tag that already exists (ignoring upper and lower case) is refused.",
      },
      {
        name: "validate",
        type: "(tag: string) => boolean | string",
        description:
          "Checks each tag before it is added. Return true to accept it, false to refuse it, or a string to refuse it and show that text as the error.",
      },
      {
        name: "addOnBlur",
        type: "boolean",
        default: "true",
        description:
          "Adds the text that is still being typed when the field loses focus. Set false to add tags only with the separator keys.",
      },
      {
        name: "placeholder",
        type: "string",
        default: `"Add a tag…"`,
        description: "Hint text shown while no tag is being typed.",
      },
      idProp,
      {
        name: "removeLabel",
        type: "(tag: string) => string",
        description: "Accessible name of the button that removes a tag.",
      },
      {
        name: "maxError",
        type: "(max: number) => string",
        description: "The message when maxTags is reached.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "otp-input",
    title: "OTPInput",
    description:
      "One-time code input. Supports paste, SMS autofill and backspace natively.",
    rhf: "controller",
    valueType: "string",
    hero: "otp/OTPBasic",
    usage: `<OTPInput length={6} value={code} onChange={setCode} onComplete={verify} />`,
    examples: [{ title: "PIN & alphanumeric", example: "otp/OTPVariants" }],
    rhfExample: "otp/OTPRHF",
    props: [
      ...fieldProps,
      ...valueProps("string", { default: `""` }),
      {
        name: "length",
        type: "number",
        default: "6",
        description: "How many characters the code has, one box each.",
      },
      {
        name: "type",
        type: `"numeric" | "alphanumeric"`,
        default: `"numeric"`,
        description:
          'Which characters can be typed. "numeric" allows digits only. "alphanumeric" also allows letters, which are turned into capitals.',
      },
      {
        name: "mask",
        type: "boolean",
        default: "false",
        description:
          "Shows a dot instead of each character, like a password. Use it for PINs.",
      },
      {
        name: "onComplete",
        type: "(code: string) => void",
        description:
          "Called once, with the full code, as soon as every box is filled.",
      },
      {
        name: "autoFocus",
        type: "boolean",
        default: "false",
        description:
          "Puts the cursor in the first box when the component first appears.",
      },
      idProp,
    ],
  },
  {
    section: "Sliders & Rating",
    slug: "slider",
    title: "Slider",
    description: "Pick a number by dragging, or with the keyboard.",
    rhf: "controller",
    valueType: "number",
    hero: "slider/SliderBasic",
    usage: `<Slider label="Volume" value={volume} onChange={setVolume} />`,
    rhfExample: "slider/SliderRHF",
    props: [
      ...fieldPropsWith({
        default: "the current value (see showValue)",
        description:
          "Text at the right of the label row. By default it shows the current value. Pass your own text or element to replace the value, or null to hide it.",
      }),
      ...valueProps("number", { default: "min" }),
      {
        name: "min",
        type: "number",
        default: "0",
        description: "Smallest value, at the left end of the track.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "Largest value, at the right end of the track.",
      },
      {
        name: "step",
        type: "number",
        default: "1",
        description:
          "How much the value changes at a time. The slider snaps to multiples of it, for example 5 gives 0, 5, 10.",
      },
      {
        name: "onChangeEnd",
        type: "(value: number) => void",
        description:
          "Called once when the user lets go of the thumb or a key. Unlike onChange it does not fire while dragging, so it suits saving to an API.",
      },
      {
        name: "showValue",
        type: "boolean",
        default: "true",
        description: "Shows the current value on the label row.",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description:
          'Turns the value into the text shown and read out by screen readers, for example (v) => v + "%".',
      },
      idProp,
    ],
  },
  {
    section: "Sliders & Rating",
    slug: "range-slider",
    title: "RangeSlider",
    description: "Pick a range with two thumbs that can't cross each other.",
    rhf: "controller",
    valueType: "[number, number]",
    hero: "range/RangeBasic",
    usage: `<RangeSlider label="Price" min={0} max={1000} value={range} onChange={setRange} />`,
    rhfExample: "range/RangeRHF",
    props: [
      ...fieldPropsWith({
        default: "the current range (see showValue)",
        description:
          "Text at the right of the label row. By default it shows the current range. Pass your own text or element to replace it, or null to hide it.",
      }),
      ...valueProps("[number, number]", { default: "[min, max]" }),
      {
        name: "min",
        type: "number",
        default: "0",
        description: "Smallest value, at the left end of the track.",
      },
      {
        name: "max",
        type: "number",
        default: "100",
        description: "Largest value, at the right end of the track.",
      },
      {
        name: "step",
        type: "number",
        default: "1",
        description:
          "How much a value changes at a time. The thumbs snap to multiples of it.",
      },
      {
        name: "minStepsBetween",
        type: "number",
        default: "0",
        description:
          "How many steps must stay between the two thumbs. For example 2 with step 10 keeps them at least 20 apart.",
      },
      {
        name: "onChangeEnd",
        type: "(value: [number, number]) => void",
        description:
          "Called once when the user lets go of a thumb or a key. Unlike onChange it does not fire while dragging, so it suits saving to an API.",
      },
      {
        name: "showValue",
        type: "boolean",
        default: "true",
        description: "Shows the current range on the label row.",
      },
      {
        name: "formatValue",
        type: "(value: number) => string",
        description:
          'Turns each value into the text shown and read out by screen readers, for example (v) => "$" + v.',
      },
      {
        name: "thumbLabels",
        type: "[string, string]",
        default: `["Minimum", "Maximum"]`,
        description:
          "Names that screen readers announce for the first and second thumb.",
      },
      idProp,
    ],
  },
  {
    section: "Inputs",
    slug: "phone-input",
    title: "PhoneInput",
    description:
      "Phone number with a country code selector. Outputs E.164 format.",
    rhf: "controller",
    valueType: "string (E.164)",
    hero: "phone/PhoneBasic",
    usage: `<PhoneInput label="Phone" value={phone} onChange={setPhone} />`,
    notes: (
      <p>
        The value is like <Code>+6281234567890</Code>, ready to store or send to
        WhatsApp / SMS APIs. Only digits are accepted and a leading{" "}
        <Code>0</Code> is removed. Typing or pasting a number that starts with{" "}
        <Code>+</Code> or <Code>00</Code> switches the country automatically,
        and a pasted <Code>62812…</Code> (country code without <Code>+</Code>)
        is recognized too. Numbers are limited to 15 digits (E.164).
      </p>
    ),
    examples: [
      { title: "Custom country list", example: "phone/PhoneCountries" },
    ],
    rhfExample: "phone/PhoneRHF",
    props: [
      ...fieldProps,
      ...valueProps("string", { default: `""` }),
      {
        name: "defaultCountry",
        type: "string",
        default: `"ID"`,
        description:
          'Two-letter code of the country selected at the start, for example "SG". If it is not in countries, the first country is used.',
      },
      {
        name: "countries",
        type: "{ code, name, dial }[]",
        default: "defaultCountries",
        description:
          'The countries the user can choose from. code is the two-letter code ("ID"), name is shown in the list and dial is the calling code ("62"). The built-in list is exported as defaultCountries.',
      },
      {
        name: "placeholder",
        type: "string",
        default: `"812 3456 7890"`,
        description: "Hint text shown while the number is empty.",
      },
      idProp,
      {
        name: "countryLabel",
        type: "string",
        default: '"Country code"',
        description: "Accessible name of the country choice.",
      },
    ],
  },
  {
    section: "Inputs",
    slug: "file-upload",
    title: "FileUpload",
    description:
      "Drag & drop file picker with type / size validation and image previews.",
    rhf: "controller",
    valueType: "File[]",
    hero: "file/FileBasic",
    usage: `<FileUpload label="Photo" accept="image/*" maxSize={2 * 1024 * 1024} value={files} onChange={setFiles} />`,
    examples: [{ title: "Multiple files", example: "file/FileMultiple" }],
    notes: (
      <p>
        The value is an array of <Code>File</Code> objects. In a form, validate
        it with <Code>z.array(z.instanceof(File))</Code>. To upload, append each
        file to a <Code>FormData</Code>.
      </p>
    ),
    rhfExample: "file/FileRHF",
    props: [
      ...fieldProps,
      ...valueProps("File[]", { default: "[]" }),
      {
        name: "accept",
        type: "string",
        description:
          'Which file types are allowed, as a comma-separated list. For example "image/*,.pdf" allows any image and PDF files. Other files are rejected.',
      },
      {
        name: "multiple",
        type: "boolean",
        default: "false",
        description:
          "Lets the user add more than one file. Without it, a new file replaces the previous one.",
      },
      {
        name: "maxSize",
        type: "number",
        description:
          "Largest size of one file, in bytes. For example 2 * 1024 * 1024 is 2 MB. Larger files are rejected.",
      },
      {
        name: "maxFiles",
        type: "number",
        description:
          "Most files the field can hold in total. Only used together with multiple. Files over the limit are rejected.",
      },
      {
        name: "onReject",
        type: "(rejections: { file, reason, message }[]) => void",
        description:
          'Called with the files that were not accepted. reason is "type", "size" or "count", and message is a ready-to-show sentence.',
      },
      {
        name: "showPreview",
        type: "boolean",
        default: "true",
        description: "Shows a small thumbnail for each image file.",
      },
      {
        name: "title",
        type: "ReactNode",
        default: `"Click to upload or drag and drop"`,
        description: "Main line of text inside the drop zone.",
      },
      {
        name: "description",
        type: "ReactNode",
        description:
          "Smaller line below the title, for example the allowed types and size.",
      },
      idProp,
    ],
  },
];
