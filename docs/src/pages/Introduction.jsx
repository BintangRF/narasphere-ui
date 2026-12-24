import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import Preview from "../components/Preview";
import { LIBRARY_NAME, PACKAGE_NAME } from "../config";
import QuickExample from "../examples/intro/QuickExample";
import quickExampleCode from "../examples/intro/QuickExample.jsx?raw";

export default function Introduction({ navigate }) {
  return (
    <>
      <h1>Introduction</h1>
      <p className="lead">
        {LIBRARY_NAME} is a small set of reusable, accessible React components
        styled with Tailwind CSS, ready to drop into any React project.
      </p>

      <Preview code={quickExampleCode}>
        <QuickExample />
      </Preview>

      <h2 id="features">Features</h2>
      <ul>
        <li>
          <strong>Zero config styling:</strong> styles are precompiled into one
          stylesheet. Your project does <em>not</em> need Tailwind CSS
          installed.
        </li>
        <li>
          <strong>Won&apos;t touch your app&apos;s CSS:</strong> no global reset
          is shipped, so your existing styles stay exactly as they are.
        </li>
        <li>
          <strong>Easy to theme:</strong> light and dark mode, one variable for
          the brand color, and a <Code>color</Code> prop on every component.{" "}
          <a
            href="#/theming"
            onClick={(e) => {
              e.preventDefault();
              navigate("/theming");
            }}
          >
            Learn more
          </a>
          .
        </li>
        <li>
          <strong>Accessible defaults:</strong> labels are linked to inputs,
          errors are announced via <Code>aria-describedby</Code>, and focus
          states are visible.
        </li>
        <li>
          <strong>Familiar API:</strong> every component forwards native props
          such as <Code>onClick</Code>, <Code>disabled</Code> or{" "}
          <Code>type</Code>.
        </li>
        <li>
          <strong>ESM &amp; CommonJS</strong> builds, with React as a peer
          dependency (works with React 18 and 19).
        </li>
      </ul>

      <h2 id="quick-start">Quick start</h2>
      <p>Install the package:</p>
      <CodeBlock language="bash" code={`npm install ${PACKAGE_NAME}`} />
      <p>Import the stylesheet once, then use the components anywhere:</p>
      <CodeBlock
        title="src/App.jsx"
        code={`import { Button } from "${PACKAGE_NAME}";
import "${PACKAGE_NAME}/style.css";

export default function App() {
  return <Button onClick={() => alert("Hello!")}>Click me</Button>;
}`}
      />

      <h2 id="components">Components</h2>
      <div className="not-prose grid gap-4 sm:grid-cols-2">
        {[
          [
            "Building Forms",
            "/form",
            "Validated forms with one component per input. Works with Zod, Valibot and more.",
          ],
          [
            "Actions",
            "/components/button",
            "Button, CopyButton and DropdownMenu.",
          ],
          [
            "Inputs",
            "/components/input",
            "Input, Password, Textarea, Number, Currency, Search, Tags, OTP, Phone, File upload, InlineEdit, SignaturePad and Scanner.",
          ],
          [
            "Dropdowns",
            "/components/select",
            "Select, SelectDropdown, SearchSelect, MultiSelect and TreeSelect.",
          ],
          [
            "Selection Controls",
            "/components/checkbox",
            "Checkbox, CheckboxGroup, RadioGroup, Switch, SegmentedControl and TransferList.",
          ],
          [
            "Sliders & Rating",
            "/components/slider",
            "Slider, RangeSlider and Rating.",
          ],
          [
            "Date & Time",
            "/components/date-picker",
            "DatePicker, DateRangePicker, TimePicker and Scheduler.",
          ],
          [
            "Feedback",
            "/components/alert",
            "Alert, Dialog, Toast, Spinner, Progress, Tooltip, Popover and Tour.",
          ],
          [
            "Display",
            "/components/card",
            "Card, Stat, DescriptionList, Badge, Indicator, TimeAgo, Barcode, QRCode, FilePreview, Timeline, Avatar, Kbd, Divider, Skeleton, EmptyState, Carousel, Splitter, Sortable and Kanban.",
          ],
          [
            "Charts",
            "/components/sparkline",
            "Sparkline, BarChart and DonutChart, and the ring of Progress.",
          ],
          [
            "Navigation",
            "/components/tabs",
            "Tabs, Breadcrumb, Link, Pagination, NavMenu, AppShell, CommandPalette, TreeView, PageHeader, Stepper and Accordion.",
          ],
          [
            "Tables",
            "/components/table",
            "Table for markup you fill yourself, and DataTable with search, filters, sorting, pages, selection and the address bar.",
          ],
        ].map(([name, path, desc]) => (
          <a
            key={name}
            href={`#${path}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(path);
            }}
            className="no-underline group rounded-xl border border-slate-200 dark:border-slate-800 p-5 transition-colors hover:border-brand/40 dark:hover:border-brand-light/40 hover:bg-brand-soft/50 dark:hover:bg-brand/15"
          >
            <span className="block font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand dark:group-hover:text-brand-light">
              {name}
            </span>
            <span className="mt-1 block text-sm text-slate-500 dark:text-slate-400">
              {desc}
            </span>
          </a>
        ))}
      </div>
    </>
  );
}
