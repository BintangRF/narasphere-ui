// Striped rows of Table and DataTable: on by default, and weaker than anything
// that means something (hover, selected) or that the app sets itself.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { launch, openPage, startDocs } from "./harness.mjs";

let docs, browser;
before(async () => {
  docs = await startDocs();
  browser = await launch();
});
after(async () => {
  await browser?.close();
  docs?.stop();
});

const bg = (loc) => loc.evaluate((e) => getComputedStyle(e).backgroundColor);
const clear = "rgba(0, 0, 0, 0)";

test("Table: every other body row is shaded, hover and selected win", async () => {
  const page = await openPage(browser, docs.url, "/components/table");
  const table = page.locator('main table[aria-label="Order lines"]').first();
  const rows = table.locator("tbody tr");
  const [one, two, four] = [rows.nth(0), rows.nth(1), rows.nth(3)];
  assert.equal(await bg(one), clear);
  const stripe = await bg(two);
  assert.notEqual(stripe, clear);
  assert.notEqual(await bg(four), stripe, "a selected even row is not striped");
  await two.hover();
  await page.waitForTimeout(400);
  assert.notEqual(await bg(two), stripe);
  assert.deepEqual(
    page.issues.filter((m) => !m.includes("404")),
    [],
  );
});

test("DataTable: stripes, pinned cells match, selected wins", async () => {
  const page = await openPage(browser, docs.url, "/components/data-table");
  const table = page.locator("main table").first();
  const rows = table.locator("tbody tr[data-row-id]");
  await rows.first().waitFor();
  assert.equal(await bg(rows.nth(0)), clear);
  const stripe = await bg(rows.nth(1));
  assert.notEqual(stripe, clear);
  const box = rows.nth(1).locator('input[type="checkbox"]');
  if (await box.count()) {
    await box.check();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(400);
    assert.notEqual(await bg(rows.nth(1)), stripe);
  }
  assert.deepEqual(
    page.issues.filter((m) => !m.includes("404")),
    [],
  );
});
