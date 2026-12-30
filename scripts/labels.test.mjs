import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { mergeLabels } from "../src/lib/labels.js";

const files = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : /\.jsx?$/.test(e.name)
          ? [path.join(dir, e.name)]
          : [],
    );

test("mergeLabels: later wins, undefined does not replace", () => {
  assert.deepEqual(
    mergeLabels({ a: 1, b: 2 }, undefined, { a: undefined, b: "" }),
    { a: 1, b: "" },
  );
});

test("every name a component reads is listed on the Language page", () => {
  const page = fs.readFileSync("docs/src/pages/Language.jsx", "utf8");
  const names = new Set();
  for (const file of files("src")) {
    const code = fs.readFileSync(file, "utf8");
    for (const m of code.matchAll(/use(?:Shared)?Labels\(\s*"(\w+)"/g))
      names.add(m[1]);
  }
  // Barcode and QRCode pass their name through the same call.
  assert.ok(names.size > 40, `only ${names.size} names found`);
  const missing = [...names].filter(
    (name) => !new RegExp(`\\[\\s*"${name}",`).test(page),
  );
  assert.deepEqual(missing, []);
});
