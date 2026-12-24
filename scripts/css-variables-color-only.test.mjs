// Run with: npm test
// Rules of the library CSS (see DEVELOPMENT.md, "Styling"):
//  1. The --ui-* CSS variables are for COLOR. A size, a width, a thickness or a
//     corner is never a variable: each component sets its own, and an app
//     changes one with a class in `className`.
//  2. Sizes are responsive inside each component, phone first. The phone size
//     is `max-sm:x` and the standard size is `sm:x`. The phone size is never a
//     plain class: an app that uses Tailwind has its own `.text-xs` (and the
//     like), which would beat the library's lowered `sm:text-sm` at every
//     width, so the components would stay at the phone size on a desktop.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../src", import.meta.url));

const files = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : [path.join(dir, e.name)],
    );

const sources = files(src).filter((f) => /\.(jsx?|css)$/.test(f));
const read = (f) => fs.readFileSync(f, "utf8");
const rel = (f) => path.relative(src, f);

// ---- 1. variables are colors ----

// Every --ui-* name the library declares or reads. A new name fails the test
// until someone decides which list it belongs to.
const COLOR_VARIABLES = new Set([
  "--ui-primary",
  "--ui-primary-hover",
  "--ui-primary-soft",
  "--ui-primary-fg",
  "--ui-bg",
  "--ui-bg-muted",
  "--ui-bg-subtle",
  "--ui-bg-strong",
  "--ui-fg",
  "--ui-fg-label",
  "--ui-fg-muted",
  "--ui-fg-subtle",
  "--ui-border",
  "--ui-border-subtle",
  "--ui-scroll-thumb",
  "--ui-scroll-thumb-hover",
  "--ui-danger",
  "--ui-danger-solid",
  "--ui-danger-solid-hover",
  "--ui-danger-fg",
  "--ui-info",
  "--ui-success",
  "--ui-warning",
  "--ui-overlay",
  "--ui-status", // the color of one Alert, Badge, Progress, Spinner, Toast
  "--ui-status-fg",
  "--ui-rating", // the color of the filled stars
  // The series colors of the charts, in the order they are given out.
  "--ui-chart-1",
  "--ui-chart-2",
  "--ui-chart-3",
  "--ui-chart-4",
  "--ui-chart-5",
  "--ui-chart-6",
  "--ui-chart-7",
  "--ui-chart-8",
]);

// Not settings. The library sets them itself while it runs, and nothing reads
// them as an option: the scrollbar width that a Dialog hides (so fixed layers
// can stay in place), and which way a toast slides in from.
const RUNTIME_VARIABLES = new Set(["--ui-scroll-gap", "--ui-toast-offset"]);

test("every --ui-* variable is a color, or a runtime value the library sets", () => {
  assert.ok(sources.length > 50, "found the source files");
  const unknown = new Map();
  for (const f of sources) {
    for (const [name] of read(f).matchAll(/--ui-[a-z0-9-]+/g)) {
      if (COLOR_VARIABLES.has(name) || RUNTIME_VARIABLES.has(name)) continue;
      unknown.set(name, [...(unknown.get(name) ?? []), rel(f)]);
    }
  }
  assert.deepEqual(
    Object.fromEntries(unknown),
    {},
    "a new --ui-* variable: is it a color? Add it to COLOR_VARIABLES. A size must be a class, not a variable.",
  );
});

test("no variable carries a size (fluid scale, cell size, spacing...)", () => {
  const found = sources
    .filter((f) => /--ui-fluid|--ns-|data-ns-fluid/.test(read(f)))
    .map(rel);
  assert.deepEqual(found, []);
});

test("the stylesheet sets no root font size", () => {
  const css = read(path.join(src, "styles/index.css"));
  assert.doesNotMatch(css, /font-size\s*:/);
});

// ---- 2. responsive pairs use max-sm: + sm:, never a plain class ----

const TEXT_SIZES = new Set([
  "xs",
  "sm",
  "base",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
]);

/** `a:b:util-value` to its variants and the utility, without splitting inside [] or (). */
function splitToken(token) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const c of token) {
    if (c === "[" || c === "(") depth++;
    if (c === "]" || c === ")") depth--;
    if (c === ":" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += c;
  }
  parts.push(cur);
  return { variants: parts.slice(0, -1), utility: parts.at(-1) };
}

/** The CSS property a utility sets, roughly: `min-h-9` and `min-h-12` are the same one. */
function property(utility) {
  let m = utility.match(/^text-(.+)$/);
  if (m) return TEXT_SIZES.has(m[1]) ? "text-size" : "text-color";
  m = utility.match(
    /^(min-h|min-w|max-h|max-w|translate-x|translate-y|gap-x|gap-y|grid-flow|grid-cols|auto-cols|auto-rows)-/,
  );
  if (m) return m[1];
  m = utility.match(/^([a-z]+)-/);
  return m ? m[1] : utility;
}

const keyOf = (token) => {
  const { variants, utility } = splitToken(token);
  const others = variants.filter((v) => v !== "sm" && v !== "max-sm");
  return `${others.join(":")}|${property(utility)}`;
};

const isClassToken = (t) =>
  t !== "" &&
  !t.endsWith(":") &&
  !/[=(){};,]$/.test(t) &&
  !t.startsWith("//") &&
  !t.startsWith("*");

/** Plain classes on a line whose property is also set by an `sm:` class on that line. */
export function plainTokensWithSmPair(line) {
  const tokens = line.split(/[\s"'`]+/).filter(isClassToken);
  const smKeys = new Set(tokens.filter((t) => t.startsWith("sm:")).map(keyOf));
  if (smKeys.size === 0) return [];
  return tokens.filter(
    (t) =>
      !t.startsWith("sm:") && !t.startsWith("max-sm:") && smKeys.has(keyOf(t)),
  );
}

test("detects a plain class that has an sm: pair (the helper itself)", () => {
  assert.deepEqual(plainTokensWithSmPair('"px-3 text-xs sm:text-sm"'), [
    "text-xs",
  ]);
  assert.deepEqual(
    plainTokensWithSmPair('"max-sm:text-xs text-(--ui-fg) sm:text-sm"'),
    [],
  );
  // different properties: a text color is not a text size
  assert.deepEqual(plainTokensWithSmPair('"text-center sm:text-sm"'), []);
  // a variant is part of the key
  assert.deepEqual(
    plainTokensWithSmPair(
      '"max-sm:size-3 peer-checked:translate-x-2 sm:peer-checked:translate-x-3"',
    ),
    ["peer-checked:translate-x-2"],
  );
});

test("no component pairs a plain class with an sm: class for the same property", () => {
  const found = [];
  for (const f of sources.filter((f) => /\.jsx?$/.test(f))) {
    read(f)
      .split("\n")
      .forEach((line, i) => {
        const plain = plainTokensWithSmPair(line);
        if (plain.length) found.push(`${rel(f)}:${i + 1} ${plain.join(" ")}`);
      });
  }
  assert.deepEqual(
    found,
    [],
    "write the phone size as max-sm:x next to sm:x, not as a plain class",
  );
});
