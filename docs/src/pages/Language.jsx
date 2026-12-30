import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import { getExample } from "../examples";

function Example({ path }) {
  const { Component, code } = getExample(path);
  return (
    <Preview code={code}>
      <Component />
    </Preview>
  );
}

// Every name `labels` accepts, with its keys. `(x)` marks a function.
// scripts/labels.test.mjs checks that no name is missing here.
const keys = [
  ["Alert", "closeLabel"],
  ["AppShell", "menuLabel, skipLabel"],
  ["Avatar", "online, away, busy, offline"],
  ["BarChart", "valueLabel"],
  ["Barcode", "label (value)"],
  ["Breadcrumb", "label"],
  ["Calendar", "previousMonth, nextMonth, month, year"],
  [
    "Carousel",
    "label, slideLabel(i, count), previousLabel, nextLabel, dotLabel(i), playLabel, pauseLabel, roleDescription, slideRoleDescription",
  ],
  ["CommandPalette", "placeholder, emptyText, label"],
  ["CopyButton", "copyLabel, copiedLabel"],
  ["DataTable", "every key of its labels prop"],
  ["DatePicker", "placeholder, popoverLabel, clearLabel"],
  [
    "DateRangePicker",
    "placeholder, popoverLabel, clearLabel, presetsLabel, today, yesterday, last7Days, last30Days, thisMonth, lastMonth",
  ],
  ["Dialog", "closeLabel"],
  ["DonutChart", "otherLabel, valueLabel, shareLabel"],
  ["ErrorBoundary", "message(name), retryText, component"],
  ["FilePreview", "every key of its labels prop"],
  [
    "FileUpload",
    "title, typeError(name), sizeError(name, size), singleError(name), countError(name, max), maxSizeHint(size), maxFilesHint(max), removeLabel(name)",
  ],
  ["Form", "submitText, resetText, submitError"],
  [
    "InlineEdit",
    "placeholder, saveError, requiredError, saveLabel, cancelLabel, editLabel(label, value)",
  ],
  ["Kanban", "emptyText, handleLabel(card), announcements"],
  ["Link", "externalLabel"],
  ["NavMenu", "label"],
  ["NumberInput", "decreaseLabel, increaseLabel"],
  [
    "Pagination",
    "getSummary({ from, to, total }), pageSizeLabel, pageSizeAriaLabel, label, previousLabel, nextLabel, getPageLabel(page)",
  ],
  ["PasswordInput", "showPasswordLabel, hidePasswordLabel"],
  ["PhoneInput", "countryLabel"],
  ["QRCode", "label (value)"],
  ["RangeSlider", "thumbLabels"],
  ["Rating", "getLabel(n, max)"],
  ["Scanner", "every key of its labels prop, and label"],
  ["Scheduler", "every key of its labels prop, and label, view"],
  ["SearchInput", "placeholder, clearLabel"],
  ["SearchSelect", "placeholder"],
  [
    "SelectDropdown",
    "placeholder, emptyMessage, loadingMessage, removeLabel(label), clearLabel (also for SearchSelect and MultiSelect)",
  ],
  ["SignaturePad", "label, placeholder, typedLabel, clearLabel"],
  ["Sortable", "handleLabel(item), announcements"],
  ["Sparkline", "summary({ first, last, lowest, highest })"],
  ["Spinner", "label"],
  ["Splitter", "label"],
  ["TagInput", "placeholder, removeLabel(tag), maxError(max)"],
  ["ThemeToggle", "light, dark, system, label, toLight, toDark"],
  [
    "TimePicker",
    "placeholder, popoverLabel, clearLabel, hoursLabel, minutesLabel, secondsLabel, periodLabel, am, pm, nowText",
  ],
  ["Toaster", "closeLabel, label"],
  ["Tour", "back, next, skip, done, stepLabel(index, count), label"],
  ["TransferList", "titles, addLabel, removeLabel, emptyText"],
  ["TreeSelect", "placeholder, emptyMessage, clearLabel"],
];

export default function Language() {
  return (
    <>
      <h1>Language</h1>
      <p className="lead">
        The texts of every component can be changed, once for the whole app or
        on one component.
      </p>

      <Example path="language/LanguageBasic" />

      <h2 id="provider">LabelsProvider</h2>
      <p>
        Put <Code>LabelsProvider</Code> around the app. <Code>labels</Code> is
        an object by component name, and <Code>locale</Code> is the language of
        month names, dates, numbers and the country names of{" "}
        <Code>PhoneInput</Code>.
      </p>
      <CodeBlock
        language="jsx"
        code={`import { LabelsProvider } from "narasphere-ui";

const labels = {
  Pagination: { pageSizeLabel: "Baris per halaman" },
  DataTable: { search: "Cari", emptyTitle: "Belum ada data" },
};

<LabelsProvider labels={labels} locale="id-ID">
  <App />
</LabelsProvider>`}
      />
      <ul>
        <li>
          A prop on a component wins over the provider, and the provider wins
          over the default.
        </li>
        <li>
          Providers can be nested. The inner one changes only what it names.
        </li>
        <li>
          Keep <Code>labels</Code> outside the component (or memoized).
        </li>
      </ul>

      <h2 id="defaults">What a component says by default</h2>
      <p>
        Where a number or a symbol is enough, no word is shown:{" "}
        <Code>Pagination</Code> writes <Code>1–7 / 7</Code> and its page size
        choice has no text next to it, a <Code>Tour</Code> writes{" "}
        <Code>1 / 4</Code>, and a filter of a <Code>DataTable</Code> reads{" "}
        <Code>≥ 100</Code>. Where a word is needed (a button, an empty list, an
        error) and for the names screen readers hear, the default is English.
      </p>

      <h2 id="keys">All keys</h2>
      <p>
        The component pages say what each key is for. A key marked with
        parentheses is a function.
      </p>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Keys</th>
          </tr>
        </thead>
        <tbody>
          {keys.map(([name, list]) => (
            <tr key={name}>
              <td>
                <Code>{name}</Code>
              </td>
              <td>{list}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
