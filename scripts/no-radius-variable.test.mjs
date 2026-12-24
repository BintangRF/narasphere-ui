// Run with: npm test
// The corner radius is fixed in the library. A component that reads a radius
// variable, or a stylesheet that defines one, would let an app change it again.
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

const filesMatching = (pattern) =>
  sources
    .filter((f) => pattern.test(fs.readFileSync(f, "utf8")))
    .map((f) => path.relative(src, f));

test("no file in src uses a radius variable", () => {
  assert.ok(sources.length > 50, "found the source files");
  assert.deepEqual(filesMatching(/--ui-radius/), []);
});

test("no component uses a Tailwind radius step (rounded-sm, rounded-lg...)", () => {
  // Those classes read Tailwind's --radius-* variables, which an app may
  // define itself. Use rounded-[0.5rem] style values and rounded-full.
  assert.deepEqual(
    filesMatching(
      /\brounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|ee|es))?-(?:xs|sm|md|lg|xl|2xl|3xl|4xl)\b/,
    ),
    [],
  );
});
