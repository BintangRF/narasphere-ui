// Run with: npm test
// The customizing standard: colors come from the `color` prop and the CSS
// variables, everything else (size, height, width, thickness) from `className`,
// and `wrapperClassName` is the whole field. These checks fail when a component
// goes back to a `size` prop, a width prop, part-by-part styling, or merges the
// two class props into one element.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = path.join(root, "src");

const files = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : [path.join(dir, e.name)],
    );

const components = files(src).filter((f) => /\.jsx$/.test(f));
const read = (f) => fs.readFileSync(f, "utf8");
const filesMatching = (pattern) =>
  components
    .filter((f) => pattern.test(read(f)))
    .map((f) => path.relative(src, f));

test("found the component files", () => {
  assert.ok(components.length > 50);
});

test("no component takes a size prop", () => {
  // A prop in a destructured parameter list: `size,` or `size = "md",`.
  assert.deepEqual(
    filesMatching(/^\s+size(\s*=\s*("[^"]*"|[\w.]+))?,\s*$/m),
    [],
  );
  assert.deepEqual(filesMatching(/\bbySize\b|\bsizes\b/), []);
});

test("no component takes a width prop", () => {
  assert.deepEqual(filesMatching(/\bfullWidth\b/), []);
});

test("no part-by-part styling (classNames, data-slot)", () => {
  assert.deepEqual(
    filesMatching(/\bclassNames\b|\berrorClassNames\b|data-slot/),
    [],
  );
});

test("className and wrapperClassName never land on the same element", () => {
  assert.deepEqual(
    filesMatching(/cn\(\s*className\s*,\s*wrapperClassName/),
    [],
  );
  assert.deepEqual(
    filesMatching(/cn\(\s*wrapperClassName\s*,\s*className/),
    [],
  );
});

test("a component that takes wrapperClassName uses it", () => {
  // Takes it (a destructured parameter), so it must be used at least once more.
  // A file that only passes the prop on to another component does not take it.
  const takes = /^\s+wrapperClassName(,|\s*=\s)/m;
  const bad = components.filter((f) => {
    const text = read(f);
    if (!takes.test(text)) return false;
    const count = (text.match(/\bwrapperClassName\b/g) || []).length;
    return count === 1;
  });
  assert.deepEqual(
    bad.map((f) => path.relative(src, f)),
    [],
  );
});

test("the docs say where className and wrapperClassName land, and they differ", async () => {
  const mod = await import(
    pathToFileURL(path.join(root, "docs/src/content/classNames.js")).href
  );
  const targets = mod.classNameTargets;
  const names = Object.keys(targets);
  assert.ok(names.length > 40);
  for (const name of names) {
    const t = targets[name];
    assert.ok(t.className, `${name} has a className description`);
    if (t.wrapperClassName)
      assert.notEqual(
        t.className,
        t.wrapperClassName,
        `${name}: className and wrapperClassName land on different elements`,
      );
  }
  // Every field that renders Field has both.
  for (const name of [
    "Input",
    "Select",
    "Checkbox",
    "Switch",
    "Slider",
    "Rating",
    "DatePicker",
    "FileUpload",
  ]) {
    assert.ok(
      targets[name].wrapperClassName,
      `${name} documents wrapperClassName`,
    );
  }
});
