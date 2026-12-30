// DataTable group by: the Group by menu, the line of each group, folding,
// selecting a group, and the page cut. Run with `npm run test:e2e`.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, openPage, startDocs, warmUp } from "./harness.mjs";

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

const withPage = (route, body, options) => async () => {
  const page = await openPage(browser, server.url, route, options);
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
};

const NAME = "Orders by status";
const tableOf = (page) =>
  page.getByRole("main").getByRole("table", { name: NAME, exact: true });
const boxOf = (table) => table.locator("xpath=../..");
const groupLines = (table) => table.locator("tbody tr[data-group]");
const dataRows = (table) => table.locator("tbody tr[data-row-id]");
const settle = (page) => page.waitForTimeout(450);

test(
  "DataTable group: starts grouped, one line per group with its count and subtotal",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    await table.scrollIntoViewIfNeeded();
    const lines = groupLines(table);
    // No sort: the groups come in the order of the column.
    const names = await lines.evaluateAll((all) =>
      all.map((tr) => tr.dataset.group),
    );
    assert.deepEqual(names, ["open", "paid", "void"].slice(0, names.length));
    assert.ok(names.length >= 1);
    // The first line says how many rows the whole group has (137 orders, a third each).
    const first = lines.first();
    const count = Number(
      (await first.locator("span.tabular-nums").first().textContent()).trim(),
    );
    assert.ok(count >= 45 && count <= 46, `count was ${count}`);
    // A column with groupSummary shows a subtotal in its own cell.
    assert.match(await first.locator("td").last().textContent(), /^\$[\d,.]+$/);
    // The group has its rows under it, up to the page.
    assert.equal(await dataRows(table).count(), 25);
    // The line is a button with a state.
    const toggle = first.getByRole("button", { name: /^Collapse/ });
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  }),
);

test(
  "DataTable group: folding hides the rows of the group and the page selection leaves them out",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    // By customer there are 8 groups of about 17 rows: a page holds two or three.
    await box.getByRole("button", { name: /Group by/ }).click();
    await page.getByRole("menuitemcheckbox", { name: "Customer" }).click();
    await settle(page);
    const before = await dataRows(table).count();
    const first = groupLines(table).first();
    await first.getByRole("button", { name: /^Collapse/ }).click();
    assert.equal(
      await first
        .getByRole("button", { name: /^Expand/ })
        .getAttribute("aria-expanded"),
      "false",
    );
    const after = await dataRows(table).count();
    assert.ok(after < before, "rows of the folded group are gone");

    // "Select this page" only takes what can be seen.
    await table
      .getByRole("checkbox", { name: "Select all rows on this page" })
      .check();
    await box.getByText(/\d+ selected/).waitFor();
    const picked = Number(
      (await box.getByText(/\d+ selected/).textContent()).match(/\d+/)[0],
    );
    assert.equal(picked, after);

    // Clicking the name of the line folds it too, and "Expand all" opens all.
    await first.locator("td").first().locator("span.whitespace-nowrap").click();
    assert.equal(
      await first
        .getByRole("button", { name: /^Collapse/ })
        .getAttribute("aria-expanded"),
      "true",
    );
    await box.getByRole("button", { name: /Group by/ }).click();
    await page.getByRole("menuitem", { name: "Collapse all groups" }).click();
    assert.equal(await dataRows(table).count(), 0);
    await box.getByRole("button", { name: /Group by/ }).click();
    await page.getByRole("menuitem", { name: "Expand all groups" }).click();
    assert.equal(await dataRows(table).count(), before);
  }),
);

test(
  "DataTable group: the checkbox of a line selects the whole group, on every page",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const first = groupLines(table).first();
    const count = Number(
      (await first.locator("span.tabular-nums").first().textContent()).trim(),
    );
    const check = first.getByRole("checkbox", { name: /^Select all rows of/ });
    await check.check();
    await box.getByText(`${count} selected`).waitFor();
    // The row checkboxes under the line are on.
    const rowBoxes = dataRows(table).first().getByRole("checkbox");
    assert.equal(await rowBoxes.isChecked(), true);
    await check.uncheck();
    await box.getByText(/\d+ selected/).waitFor({ state: "detached" });
    // One row on, and the line is half on (indeterminate).
    await dataRows(table).first().getByRole("checkbox").check();
    assert.equal(await check.evaluate((el) => el.indeterminate), true);
  }),
);

test(
  "DataTable group: the Group by menu changes the column, and turns grouping off",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const button = box.getByRole("button", { name: /Group by/ });
    assert.match(await button.textContent(), /Group by: Status/);

    await button.click();
    await page.getByRole("menuitemcheckbox", { name: "Customer" }).click();
    await settle(page);
    assert.match(await button.textContent(), /Group by: Customer/);
    const names = await groupLines(table).evaluateAll((all) =>
      all.map((tr) => tr.dataset.group),
    );
    assert.ok(names.length >= 2);
    assert.deepEqual(
      names,
      [...names].sort((a, b) => a.localeCompare(b, "en")),
    );

    // The same item again turns it off: no lines, the plain rows.
    await button.click();
    await page.getByRole("menuitemcheckbox", { name: "Customer" }).click();
    await settle(page);
    assert.equal(await groupLines(table).count(), 0);
    assert.equal(await dataRows(table).count(), 25);
    assert.doesNotMatch(await button.textContent(), /:/);
  }),
);

test(
  "DataTable group: a group longer than a page goes on to the next page with the same count",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    // 137 rows, about 46 per group, 25 per page: page 2 starts inside "open".
    await box.getByRole("button", { name: "Page 2", exact: true }).click();
    await settle(page);
    const lines = groupLines(table);
    const first = lines.first();
    const count = Number(
      (await first.locator("span.tabular-nums").first().textContent()).trim(),
    );
    // The line is back on the new page and still counts the whole group.
    assert.ok(count > 25, `count was ${count}`);
  }),
);
