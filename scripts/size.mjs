// Bundle size check: `npm run build && npm run size`
//
// Builds small "consumer apps" from dist/ with Vite (minified, React external)
// and prints what each one costs. This is what a user's bundler would ship,
// so it shows whether tree-shaking works, not just how big dist/ is.
//
// Options:
//   --check          exit with code 1 when a scenario is over its budget (see BUDGETS)
//   --dist=<folder>  measure that folder instead of dist/ (to compare build settings)
//   --why            also list the biggest source modules inside each scenario
//                    (built from src/, so you see which file to look at)

import { build } from "vite";
import react from "@vitejs/plugin-react";
import { gzipSync } from "node:zlib";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// `--dist=<folder>` measures another build output (to compare build settings).
const distArg = process.argv.find((a) => a.startsWith("--dist="));
const distDir = distArg
  ? resolve(distArg.slice("--dist=".length))
  : resolve(root, "dist");
const dist = (file) => resolve(distDir, file);

if (!existsSync(dist("index.js"))) {
  console.error("dist/ not found. Run `npm run build` first.");
  process.exit(1);
}

const args = new Set(process.argv.slice(2));

// Each scenario is the code of a tiny app. `use(...)` keeps imports alive.
const SCENARIOS = [
  {
    name: "Button only",
    code: `import { Button } from "narasphere-ui"; use(Button);`,
  },
  {
    name: "Button + Card + Input",
    code: `import { Button, Card, Input } from "narasphere-ui"; use(Button, Card, Input);`,
  },
  {
    name: "Login form (Input, PasswordInput, Checkbox, Button)",
    code: `import { Input, PasswordInput, Checkbox, Button } from "narasphere-ui"; use(Input, PasswordInput, Checkbox, Button);`,
  },
  {
    name: "DatePicker only",
    code: `import { DatePicker } from "narasphere-ui"; use(DatePicker);`,
  },
  {
    name: "PhoneInput only",
    code: `import { PhoneInput } from "narasphere-ui"; use(PhoneInput);`,
  },
  {
    name: "Theme only (ThemeProvider, ThemeToggle)",
    code: `import { ThemeProvider, ThemeToggle } from "narasphere-ui"; use(ThemeProvider, ThemeToggle);`,
  },
  {
    name: "Alert only",
    code: `import { Alert } from "narasphere-ui"; use(Alert);`,
  },
  {
    name: "Dialog only",
    code: `import { Dialog } from "narasphere-ui"; use(Dialog);`,
  },
  {
    name: "Toast (Toaster, toast)",
    code: `import { Toaster, toast } from "narasphere-ui"; use(Toaster, toast);`,
  },
  {
    name: "Form entry (Form, FormInput, FormSubmit)",
    code: `import { Form, FormInput, FormSubmit } from "narasphere-ui/form"; use(Form, FormInput, FormSubmit);`,
  },
  {
    name: "Badge only",
    code: `import { Badge } from "narasphere-ui"; use(Badge);`,
  },
  {
    name: "Tabs only",
    code: `import { Tabs } from "narasphere-ui"; use(Tabs);`,
  },
  {
    name: "Tooltip only",
    code: `import { Tooltip } from "narasphere-ui"; use(Tooltip);`,
  },
  {
    name: "NavMenu only",
    code: `import { NavMenu } from "narasphere-ui"; use(NavMenu);`,
  },
  {
    name: "AppShell only",
    code: `import { AppShell } from "narasphere-ui"; use(AppShell);`,
  },
  {
    name: "CommandPalette only",
    code: `import { CommandPalette } from "narasphere-ui"; use(CommandPalette);`,
  },
  {
    name: "TreeView only",
    code: `import { TreeView } from "narasphere-ui"; use(TreeView);`,
  },
  {
    name: "TransferList only",
    code: `import { TransferList } from "narasphere-ui"; use(TransferList);`,
  },
  {
    name: "Carousel only",
    code: `import { Carousel } from "narasphere-ui"; use(Carousel);`,
  },
  {
    name: "Splitter only",
    code: `import { Splitter } from "narasphere-ui"; use(Splitter);`,
  },
  {
    name: "Sortable only",
    code: `import { Sortable } from "narasphere-ui"; use(Sortable);`,
  },
  {
    name: "Kanban only",
    code: `import { Kanban } from "narasphere-ui"; use(Kanban);`,
  },
  {
    name: "Sparkline only",
    code: `import { Sparkline } from "narasphere-ui"; use(Sparkline);`,
  },
  {
    name: "BarChart only",
    code: `import { BarChart } from "narasphere-ui"; use(BarChart);`,
  },
  {
    name: "DonutChart only",
    code: `import { DonutChart } from "narasphere-ui"; use(DonutChart);`,
  },
  {
    name: "Indicator only",
    code: `import { Indicator } from "narasphere-ui"; use(Indicator);`,
  },
  {
    name: "TimeAgo only",
    code: `import { TimeAgo } from "narasphere-ui"; use(TimeAgo);`,
  },
  {
    name: "InlineEdit only",
    code: `import { InlineEdit } from "narasphere-ui"; use(InlineEdit);`,
  },
  {
    name: "FilePreview only",
    code: `import { FilePreview } from "narasphere-ui"; use(FilePreview);`,
  },
  {
    name: "Barcode only",
    code: `import { Barcode } from "narasphere-ui"; use(Barcode);`,
  },
  {
    name: "SignaturePad only",
    code: `import { SignaturePad } from "narasphere-ui"; use(SignaturePad);`,
  },
  {
    name: "TreeSelect only",
    code: `import { TreeSelect } from "narasphere-ui"; use(TreeSelect);`,
  },
  {
    name: "Tour only",
    code: `import { Tour } from "narasphere-ui"; use(Tour);`,
  },
  {
    name: "Scheduler only",
    code: `import { Scheduler } from "narasphere-ui"; use(Scheduler);`,
  },
  {
    name: "QRCode only",
    code: `import { QRCode } from "narasphere-ui"; use(QRCode);`,
  },
  {
    name: "Scanner only",
    code: `import { Scanner } from "narasphere-ui"; use(Scanner);`,
  },
  {
    name: "useKeyboardScanner only",
    code: `import { useKeyboardScanner } from "narasphere-ui"; use(useKeyboardScanner);`,
  },
  {
    name: "Popover only",
    code: `import { Popover } from "narasphere-ui"; use(Popover);`,
  },
  {
    name: "DropdownMenu only",
    code: `import { DropdownMenu } from "narasphere-ui"; use(DropdownMenu);`,
  },
  {
    name: "Rating only",
    code: `import { Rating } from "narasphere-ui"; use(Rating);`,
  },
  {
    name: "Stat only",
    code: `import { Stat } from "narasphere-ui"; use(Stat);`,
  },
  {
    name: "Timeline only",
    code: `import { Timeline } from "narasphere-ui"; use(Timeline);`,
  },
  {
    name: "Link only",
    code: `import { Link } from "narasphere-ui"; use(Link);`,
  },
  {
    name: "Pagination only",
    code: `import { Pagination } from "narasphere-ui"; use(Pagination);`,
  },
  {
    name: "DescriptionList only",
    code: `import { DescriptionList } from "narasphere-ui"; use(DescriptionList);`,
  },
  {
    name: "PageHeader only",
    code: `import { PageHeader } from "narasphere-ui"; use(PageHeader);`,
  },
  {
    name: "Table only",
    code: `import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from "narasphere-ui"; use(Table, TableHead, TableBody, TableRow, TableHeader, TableCell);`,
  },
  {
    name: "DataTable only",
    code: `import { DataTable } from "narasphere-ui"; use(DataTable);`,
  },
  {
    name: "DataTable + both extra filters",
    code: `import { DataTable, dateRangeFilter, multiSelectFilter } from "narasphere-ui"; use(DataTable, dateRangeFilter, multiSelectFilter);`,
  },
  {
    name: "DataTable + toXlsx",
    code: `import { DataTable, toXlsx } from "narasphere-ui"; use(DataTable, toXlsx);`,
  },
  {
    name: "Everything",
    code: `import * as all from "narasphere-ui"; use(all);`,
  },
];

// Gzip budget per scenario in KB (JS only): the measured result with Vite 8
// plus about 20% headroom. Raise a number on purpose when a component really
// needs to grow, never to silence a regression.
const BUDGETS = {
  // +0.1 to 0.3 KB almost everywhere with the replaceable texts (useLabels, used
  // by the error boundary that every component has), and +0.2 where a panel
  // opens in the top layer (usePlacement).
  "Button only": 2,
  "Button + Card + Input": 3.7,
  "Login form (Input, PasswordInput, Checkbox, Button)": 4.5,
  "DatePicker only": 7,
  "PhoneInput only": 4.2,
  "Theme only (ThemeProvider, ThemeToggle)": 3.2,
  // 3.5 measured when Alert also had a floating type (removed: use toast()).
  "Alert only": 2.3,
  "Dialog only": 4.3,
  "Toast (Toaster, toast)": 4.7,
  "Form entry (Form, FormInput, FormSubmit)": 4.6,
  // Badge is about the shared floor (cn, error boundary): same as Button.
  "Badge only": 2.2,
  "Tabs only": 2.9,
  "Tooltip only": 3.1,
  "Rating only": 3.5,
  "NavMenu only": 3.2,
  "AppShell only": 6.5,
  "CommandPalette only": 6.5,
  "TreeView only": 3.4,
  "TransferList only": 4.6,
  "Carousel only": 4.2,
  "Splitter only": 2.8,
  "Sortable only": 3.4,
  // 4.9 with the built-in card design (Badge, Avatar and the calendar icon).
  "Kanban only": 5.3,
  // The three charts share one small module (scale, legend, tooltip, table view).
  "Sparkline only": 2.7,
  "BarChart only": 4.5,
  "DonutChart only": 3.6,
  "Indicator only": 2.2,
  "TimeAgo only": 2.3,
  "InlineEdit only": 3.1,
  // The readers for Word, Excel and CSV are part of it (no library): about 6 KB.
  "FilePreview only": 10.5,
  "Barcode only": 2.8,
  // Own QR encoder (Reed-Solomon, 8 masks, 40 versions): about 4 KB.
  "QRCode only": 4.4,
  // Brings Button; the reading itself is the browser's BarcodeDetector.
  "Scanner only": 4.1,
  "useKeyboardScanner only": 0.8,
  "SignaturePad only": 3.5,
  // The TreeView is inside it.
  "TreeSelect only": 6.2,
  // Brings Button; most of the rest is the placing of the panel.
  "Tour only": 4.4,
  // 5.4 for the calendar alone. With the form (`editable`) it brings the Dialog,
  // the date and time pickers and the fields (16.8). The form cannot be loaded
  // later: dist/ is one module, so what it imports stays in the main chunk.
  "Scheduler only": 17.9,
  "Popover only": 4,
  "DropdownMenu only": 5.2,
  "Stat only": 2.4,
  "Pagination only": 4.3,
  "DescriptionList only": 1.9,
  "PageHeader only": 2.3,
  "Timeline only": 2.2,
  "Link only": 2.2,
  "Table only": 2.1,
  // DataTable brings Pagination, Popover, DropdownMenu, SearchInput, Checkbox,
  // Select, Skeleton and EmptyState with it (19 KB measured, 9.8 KB of it its
  // own code: sort, search, filters, address bar, selection).
  // 23.9 after pinned columns, column order and width, saved views, compact
  // rows, select all in server mode (each one is a prop, so it is in the code
  // of everyone who uses DataTable).
  // 25.2 after group by (a prop and a column setting, so it is in every
  // DataTable): the group line, the menu, the state and the address part.
  // 26.6 with the cards of mobile="cards" (the card, its heading and the sort bar).
  "DataTable only": 27.5,
  "DataTable + both extra filters": 28.2,
  // toXlsx is a separate export: only a table that imports it carries it.
  "DataTable + toXlsx": 29.5,
  // 25 before Alert, Dialog and Toast (27.5 measured with them), 35.8 after the
  // 17 display, navigation and input components, 34.9 after the slot system
  // (classNames, data-slot) was removed: intended growth, then a cut. 39.3 after
  // Stat, Pagination, NavMenu and the overlays; 47.6 after AppShell, CommandPalette,
  // TreeView, TransferList, Carousel, Splitter, Sortable and Kanban (each one
  // is inside its own budget above): intended growth for 8 new components.
  // 50.5 after the opt-in props on existing components (Input mask, Pagination
  // page size, DropdownMenu checkboxes, Skeleton grid, DateRangePicker presets,
  // Avatar status). Input grew 0.2 KB for everyone; Pagination uses Select.
  // 60.4 after Table and DataTable (each is inside its own budget above).
  // 66 after the DataTable additions above and toXlsx.
  // 71.1 after the charts, the Progress ring and the Stat chart slot.
  // 81.7 after Indicator, TimeAgo, InlineEdit, Barcode, SignaturePad, TreeSelect,
  // Tour and Scheduler (each one is inside its own budget above).
  // 88.6 after the Scheduler form; measured again with QRCode and Scanner.
  // 90.2 after DataTable group by.
  // 92.3 after the cards of DataTable.
  // 98.9 after FilePreview.
  Everything: 102,
};

const kb = (bytes) => (bytes / 1024).toFixed(1).padStart(6) + " KB";

// fromSource: bundle src/ instead of dist/ so modules keep their file names.
async function measure(scenario, fromSource = false) {
  const virtualId = "\0scenario-entry";
  const entry = fromSource ? resolve(root, "src/index.js") : dist("index.js");
  const formEntry = fromSource
    ? resolve(root, "src/form/index.js")
    : dist("form.js");
  const result = await build({
    root,
    configFile: false,
    logLevel: "silent",
    plugins: [
      ...(fromSource ? [react()] : []),
      {
        name: "scenario",
        enforce: "pre",
        resolveId(id) {
          if (id === "scenario-entry") return virtualId;
          if (id === "narasphere-ui") return entry;
          if (id === "narasphere-ui/form") return formEntry;
        },
        load(id) {
          if (id === virtualId) {
            return `const use = (...a) => { globalThis.__keep = a; };\n${scenario.code}`;
          }
          // The stylesheet is measured on its own, below.
          if (fromSource && id.endsWith(".css")) return "";
        },
      },
    ],
    build: {
      write: false,
      minify: true,
      cssCodeSplit: false,
      rolldownOptions: {
        input: "scenario-entry",
        external: [
          "react",
          "react-dom",
          "react/jsx-runtime",
          "react-hook-form",
        ],
      },
    },
  });

  const output = (Array.isArray(result) ? result[0] : result).output;
  const chunks = output.filter((o) => o.type === "chunk");
  const code = chunks.map((c) => c.code).join("\n");
  return {
    raw: Buffer.byteLength(code),
    gzip: gzipSync(code, { level: 9 }).length,
    chunks,
  };
}

const rows = [];
for (const scenario of SCENARIOS) {
  rows.push({ scenario, ...(await measure(scenario)) });
}

const width = Math.max(...SCENARIOS.map((s) => s.name.length));
console.log(`\n${"Scenario".padEnd(width)}      min      gzip   budget`);
console.log("-".repeat(width + 32));
let failed = false;
for (const { scenario, raw, gzip } of rows) {
  const budget = BUDGETS[scenario.name];
  const over = budget !== undefined && gzip / 1024 > budget;
  if (over) failed = true;
  console.log(
    `${scenario.name.padEnd(width)}  ${kb(raw)}  ${kb(gzip)}   ${
      budget === undefined ? "-" : `${budget} KB${over ? "  OVER" : ""}`
    }`,
  );
}

const css = existsSync(dist("style.css"))
  ? readFileSync(dist("style.css"))
  : null;
if (css)
  console.log(
    `\nstyle.css (loaded once, every scenario): ${kb(css.length)} min, ${kb(gzipSync(css, { level: 9 }).length)} gzip`,
  );

if (args.has("--why")) {
  for (const scenario of SCENARIOS) {
    const { chunks, raw, gzip } = await measure(scenario, true);
    const modules = new Map();
    for (const chunk of chunks) {
      for (const [id, info] of Object.entries(chunk.modules ?? {})) {
        const name = id.replace(root, "").replace(/\\/g, "/");
        modules.set(
          name,
          (modules.get(name) ?? 0) + (info.renderedLength ?? 0),
        );
      }
    }
    const top = [...modules].sort((a, b) => b[1] - a[1]).slice(0, 8);
    console.log(
      `\n${scenario.name}: ${modules.size} modules, ${kb(raw).trim()} min, ${kb(gzip).trim()} gzip`,
    );
    for (const [name, size] of top) console.log(`  ${kb(size)}  ${name}`);
  }
}

if (args.has("--check") && failed) {
  console.error("\nBundle size over budget.");
  process.exit(1);
}
