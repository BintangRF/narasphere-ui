// Writes src/index.d.ts and src/form.d.ts.
//
//   npm run types          rewrite the two files
//   npm run types:check    compile every docs example against them
//
// The props of the documented components come from their docs tables
// (docs/src/content), so the docs and the types cannot drift apart. A docs type
// that is not valid TypeScript ("Item[]", "node") is replaced from
// scripts/types/overrides.mjs. Everything else is in scripts/types/*.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import prettier from "prettier";
import { bases, overrides } from "./types/overrides.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const { createServer } = await import(
  pathToFileURL(path.join(root, "node_modules/vite/dist/node/index.js")).href
);

const vite = await createServer({
  root: path.join(root, "docs"),
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
});
let docs;
let targets;
try {
  const a = await vite.ssrLoadModule("/src/content/components.jsx");
  const b = await vite.ssrLoadModule("/src/content/displayDocs.jsx");
  const c = await vite.ssrLoadModule("/src/content/classNames.js");
  docs = [...a.componentDocs, ...b.displayDocs];
  targets = c.classNameTargets;
} finally {
  await vite.close();
}

const isIdent = (s) => /^[A-Za-z_$][\w$]*$/.test(s);

/** "(item, { index })" parameters without a type get `any`. */
function typeParams(type) {
  const m = /^\(([^()]*)\)\s*=>/.exec(type);
  if (!m || !m[1].trim()) return type;
  const params = m[1].split(",").map((p) => p.trim());
  if (params.some((p) => p.includes(":") || p.startsWith("{"))) return type;
  return type.replace(m[1], params.map((p) => `${p}: any`).join(", "));
}

function convert(component, prop) {
  const key = `${component}.${prop.name}`;
  if (overrides[key]) return overrides[key];
  let type = String(prop.type ?? "").trim();
  if (type === "node") return "ReactNode";
  if (type === "CSS color") return "string";
  if (type.includes("${")) return "string";
  // A state setter such as useState("") cannot take a string | number
  // parameter, so a callback that hands out an id or a list of them takes any.
  const cb = /^\((\w+): (.*)\) => void$/.exec(type);
  if (cb && /string \| number/.test(cb[2])) return `(${cb[1]}: any) => void`;
  type = typeParams(type);
  return type || "unknown";
}

const out = [read("scripts/types/header.d.ts").trimEnd(), ""];
const names = [];

for (const doc of docs) {
  const name = doc.title;
  names.push(name);
  const [baseAttrs, element] = bases[name] ?? [
    "HTMLAttributes<HTMLElement>",
    "HTMLElement",
  ];
  const seen = new Set();
  const lines = [];
  const add = (propName, type, def) => {
    if (seen.has(propName)) return;
    seen.add(propName);
    const key = isIdent(propName) ? propName : JSON.stringify(propName);
    if (def != null && def !== "") {
      lines.push(`  /** @default ${String(def).replace(/\*\//g, "")} */`);
    }
    lines.push(`  ${key}?: ${type};`);
  };
  for (const p of doc.props ?? []) {
    if (p.name.startsWith("...") || p.name === "ref" || p.name.includes(" "))
      continue;
    add(p.name, convert(name, p), p.default);
  }
  const target = targets[name] ?? {};
  if (target.className) add("className", "string");
  if (target.wrapperClassName) add("wrapperClassName", "string");
  if (doc.color !== false) add("color", "string");
  out.push(
    `export interface ${name}Own {`,
    ...lines,
    `}`,
    `export type ${name}Props = ${name}Own &`,
    `  BoundaryProps &`,
    `  Omit<${baseAttrs}, keyof ${name}Own>;`,
    `export declare const ${name}: ForwardRefExoticComponent<`,
    `  ${name}Props & RefAttributes<${element}>`,
    `>;`,
    "",
  );
}

out.push(read("scripts/types/manual.d.ts").trimEnd(), "");
const config =
  (await prettier.resolveConfig(path.join(root, "src/index.d.ts"))) ?? {};
const pretty = (text) =>
  prettier.format(text, { ...config, parser: "typescript" });
fs.writeFileSync(
  path.join(root, "src/index.d.ts"),
  await pretty(out.join("\n") + "\n"),
);

// ---- narasphere-ui/form ----
const fields = {
  FormInput: "Input",
  FormPasswordInput: "PasswordInput",
  FormTextarea: "Textarea",
  FormNumberInput: "NumberInput",
  FormCurrencyInput: "CurrencyInput",
  FormSearchInput: "SearchInput",
  FormSelect: "Select",
  FormSelectDropdown: "SelectDropdown",
  FormSearchSelect: "SearchSelect",
  FormMultiSelect: "MultiSelect",
  FormTreeSelect: "TreeSelect",
  FormCheckbox: "Checkbox",
  FormCheckboxGroup: "CheckboxGroup",
  FormRadioGroup: "RadioGroup",
  FormSwitch: "Switch",
  FormSegmentedControl: "SegmentedControl",
  FormRating: "Rating",
  FormDatePicker: "DatePicker",
  FormDateRangePicker: "DateRangePicker",
  FormTimePicker: "TimePicker",
  FormFileUpload: "FileUpload",
  FormTagInput: "TagInput",
  FormOTPInput: "OTPInput",
  FormSlider: "Slider",
  FormRangeSlider: "RangeSlider",
  FormPhoneInput: "PhoneInput",
};
const form = [read("scripts/types/form.d.ts").trimEnd(), ""];
form.push(
  `import type {`,
  ...Object.values(fields).map((c) => `  ${c}Props,`),
  `} from "./index";`,
  "",
);
for (const [field, component] of Object.entries(fields)) {
  form.push(
    `export declare const ${field}: ForwardRefExoticComponent<`,
    `  FormFieldProps<${component}Props> & RefAttributes<HTMLElement>`,
    `>;`,
  );
}
fs.writeFileSync(
  path.join(root, "src/form.d.ts"),
  await pretty(form.join("\n") + "\n"),
);
console.log(
  `src/index.d.ts: ${names.length} documented components + the manual ones; src/form.d.ts: ${Object.keys(fields).length} fields`,
);
