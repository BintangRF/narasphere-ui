// Every docs page must load cleanly in both themes and on a phone: a heading,
// no console errors or warnings, and no horizontal overflow. The docs pages
// render every component with its examples, so this is a smoke test of the
// whole library.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, openPage, overflowX, startDocs, warmUp } from "./harness.mjs";

const docs = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../docs/src",
);

/** All routes: the component pages (by slug) plus the fixed ones in routes.js. */
function routes() {
  const found = new Set();
  const contentDir = path.join(docs, "content");
  for (const f of fs.readdirSync(contentDir)) {
    if (!/\.jsx?$/.test(f)) continue;
    const src = fs.readFileSync(path.join(contentDir, f), "utf8");
    for (const m of src.matchAll(/slug: "([a-z0-9-]+)"/g)) {
      found.add(`/components/${m[1]}`);
    }
  }
  const table = fs.readFileSync(path.join(docs, "routes.js"), "utf8");
  for (const m of table.matchAll(/path: "(\/[^"]*)"/g)) found.add(m[1]);
  return [...found].sort();
}

let server;
let browser;
before(async () => {
  server = await startDocs();
  browser = await launch();
  await warmUp(browser, server.url);
});
after(async () => {
  await browser?.close();
  server?.stop();
});

const all = routes();

test("the route list is not empty", () => {
  assert.ok(all.length > 60, `only ${all.length} routes found`);
});

// This page crashes components on purpose to show the error boundary, so
// console errors are expected there. Overflow is still checked.
const crashesOnPurpose = new Set(["/error-handling"]);

for (const [theme, width] of [
  ["light", 1280],
  ["dark", 1280],
  ["light", 390],
  ["dark", 390],
]) {
  test(`every page is clean (${theme}, ${width}px)`, async () => {
    const failures = [];
    // One page per run, moved between routes through the hash, so it stays quick.
    const page = await openPage(browser, server.url, all[0], {
      colorScheme: theme,
      viewport: { width, height: 900 },
    });
    try {
      for (const route of all) {
        page.issues.length = 0;
        await page.evaluate((r) => {
          location.hash = r;
        }, route);
        await page.waitForFunction((r) => location.hash === `#${r}`, route);
        await page.waitForSelector("h1");
        await page.waitForTimeout(250);
        const over = await overflowX(page);
        if (over > 0) failures.push(`${route}: overflows by ${over}px`);
        if (page.issues.length && !crashesOnPurpose.has(route)) {
          failures.push(`${route}: ${page.issues.slice(0, 2).join(" | ")}`);
        }
      }
    } finally {
      await page.close();
    }
    assert.deepEqual(failures, []);
  });
}
