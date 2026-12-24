// Compiles every docs example against src/index.d.ts and src/form.d.ts.
// A few examples trip over how TypeScript infers plain JavaScript (an array
// of strings is not a list of literal types, `{}` has no fields). Those are in
// scripts/types/allowed.json with the reason; any other error fails.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const allowed = JSON.parse(
  fs.readFileSync(path.join(root, "scripts/types/allowed.json"), "utf8"),
);
const tsc = path.join(root, "node_modules/typescript/bin/tsc");
const run = spawnSync(process.execPath, [tsc, "-p", "tsconfig.types.json"], {
  cwd: root,
  encoding: "utf8",
});
const lines = (run.stdout + run.stderr).split(/\r?\n/);
const errors = [];
for (const line of lines) {
  const m = /^(.*?)\((\d+),\d+\): error (TS\d+): (.*)$/.exec(line);
  if (m)
    errors.push({ file: m[1].replace(/\\/g, "/"), code: m[3], text: line });
  else if (/error TS/.test(line))
    errors.push({ file: "", code: "", text: line });
}
const hidden = [];
const failing = errors.filter((e) => {
  const rule = allowed.find(
    (a) => e.file.endsWith(a.file) && a.codes.includes(e.code),
  );
  if (rule) hidden.push(e);
  return !rule;
});
for (const e of failing) console.log(e.text);
console.log(
  `${failing.length} type errors (${hidden.length} known JavaScript-inference cases skipped)`,
);
process.exit(failing.length ? 1 : 0);
