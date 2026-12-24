// Behaviour of Table and DataTable, driven through the docs examples with the
// mouse and the keyboard. Run with `npm run test:e2e`.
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

// The table with this name, the box around it (toolbar, chips, pages) and the
// texts of one column of its body.
const tableOf = (page, name) =>
  page.getByRole("main").getByRole("table", { name, exact: true });
const boxOf = (table) => table.locator("xpath=../..");
const column = (table, index) =>
  table.locator("tbody tr[data-row-id] > td:nth-child(" + (index + 1) + ")");
const texts = (locator) => locator.allTextContents();
const settle = (page) => page.waitForTimeout(450);

test(
  "DataTable: clicking a header sorts, Shift adds a column, the order is announced",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const customer = table.getByRole("columnheader", { name: /Customer/ });
    const amount = table.getByRole("columnheader", { name: /Amount/ });
    assert.equal(await customer.getAttribute("aria-sort"), "none");
    await customer.getByRole("button").click();
    assert.equal(await customer.getAttribute("aria-sort"), "ascending");
    const asc = await texts(column(table, 1));
    assert.deepEqual(
      asc,
      [...asc].sort((a, b) => a.localeCompare(b, "en")),
    );
    await customer.getByRole("button").click();
    assert.equal(await customer.getAttribute("aria-sort"), "descending");
    await customer.getByRole("button").click();
    assert.equal(await customer.getAttribute("aria-sort"), "none");

    // Amount sorts as numbers (so 94 comes before 1000).
    await amount.getByRole("button").click();
    const nums = (await texts(column(table, 4))).map((t) =>
      Number(t.replace("$", "")),
    );
    assert.deepEqual(
      nums,
      [...nums].sort((a, b) => a - b),
    );
    // The date column starts sorted descending (defaultState); Shift adds one.
    await customer.getByRole("button").click({ modifiers: ["Shift"] });
    assert.equal(await customer.getAttribute("aria-sort"), "ascending");
    assert.equal(await amount.getAttribute("aria-sort"), "ascending");
    await page.getByText("Sorted by Customer, ascending").waitFor({
      state: "attached",
    });
  }),
);

test(
  "DataTable: search finds every word in any column and ignores accents",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    const search = box.getByRole("searchbox", { name: "Search" });
    await search.fill("jose");
    await box.getByText("1 to 10 of 137").waitFor({ state: "detached" });
    const names = await texts(column(table, 1));
    assert.ok(names.length > 0);
    assert.ok(
      names.every((n) => n === "José Álvarez"),
      names.join(),
    );
    await search.fill("jose paid");
    await page.waitForTimeout(700);
    const status = await texts(column(table, 2));
    assert.ok(status.every((s) => s === "paid"));
    assert.ok(
      await box.getByRole("list", { name: "Active filters" }).isVisible(),
    );
    await search.fill("zzzz");
    await box.getByText("No results").waitFor();
    await box.getByRole("button", { name: "Clear filters" }).click();
    await box.getByText("1 to 10 of 137").waitFor();
    assert.equal(await search.inputValue(), "");
  }),
);

test(
  "DataTable: the Filters panel applies all filters at once, chips remove them",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    await box.getByRole("button", { name: /^Filters/ }).click();
    const panel = page.getByRole("dialog", { name: "Filters" });
    await panel.waitFor();
    await panel.getByLabel("Status").selectOption("paid");
    await panel.getByLabel("Amount, minimum").fill("500");
    await panel.getByLabel("Customer").fill("an");
    // Nothing changes until Apply.
    await box.getByText("1 to 10 of 137").waitFor();
    await panel.getByRole("button", { name: "Apply filters" }).click();
    await panel.waitFor({ state: "detached" });
    const chips = box.getByRole("list", { name: "Active filters" });
    await chips.getByText("Status: Paid").waitFor();
    await chips.getByText("Amount: from 500").waitFor();
    await chips.getByText('Customer: contains "an"').waitFor();
    assert.ok(
      await box.getByRole("button", { name: /^Filters \(3\)/ }).isVisible(),
    );
    const rows = await table.locator("tbody tr[data-row-id]").count();
    assert.ok(rows > 0 && rows < 10);
    for (const t of await texts(column(table, 2))) assert.equal(t, "paid");
    for (const t of await texts(column(table, 4)))
      assert.ok(Number(t.replace("$", "")) >= 500);

    // The panel starts from what is applied, and a chip removes one filter.
    await chips.getByRole("button", { name: /Status/ }).click();
    await chips.getByText("Status: Paid").waitFor({ state: "detached" });
    assert.ok(await chips.getByText("Amount: from 500").isVisible());
    await chips.getByRole("button", { name: "Clear all" }).click();
    await box.getByText("1 to 10 of 137").waitFor();
  }),
);

test(
  "DataTable: date range filter and a boolean column that starts hidden",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    assert.equal(
      await table.getByRole("columnheader", { name: "Shipped" }).count(),
      0,
    );
    await box.getByRole("button", { name: "Filters" }).click();
    const panel = page.getByRole("dialog", { name: "Filters" });
    await panel.getByLabel("Date, from").fill("2026-02-01");
    await panel.getByLabel("Date, to").fill("2026-02-28");
    await panel.getByLabel("Shipped").selectOption("false");
    await panel.getByRole("button", { name: "Apply filters" }).click();
    await box.getByText("Date: 2026-02-01 to 2026-02-28").waitFor();
    await box.getByText("Shipped: No").waitFor();
    for (const d of await texts(column(table, 3)))
      assert.ok(d >= "2026-02-01" && d <= "2026-02-28", d);
  }),
);

test(
  "DataTable: the Columns menu hides and shows a column, the last one stays",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    await box.getByRole("button", { name: "Columns" }).click();
    const menu = page.getByRole("menu", { name: "Columns" });
    await menu.waitFor();
    await menu.getByRole("menuitemcheckbox", { name: "Shipped" }).click();
    await table.getByRole("columnheader", { name: "Shipped" }).waitFor();
    await menu.getByRole("menuitemcheckbox", { name: "Customer" }).click();
    assert.equal(
      await table.getByRole("columnheader", { name: /Customer/ }).count(),
      0,
    );
    // Hiding every column but one: the last one cannot be hidden.
    for (const name of ["Invoice", "Status", "Date", "Amount"])
      await menu.getByRole("menuitemcheckbox", { name }).click();
    assert.equal(
      await menu
        .getByRole("menuitemcheckbox", { name: "Shipped" })
        .getAttribute("data-disabled"),
      "",
    );
    assert.equal(await table.getByRole("columnheader").count(), 1);
  }),
);

test(
  "DataTable: the Columns menu has Select all and Deselect all, and one column always stays",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    const heads = () => table.getByRole("columnheader").count();
    await box.getByRole("button", { name: "Columns" }).click();
    const menu = page.getByRole("menu", { name: "Columns" });
    await menu.waitFor();
    // Everything is shown except what is hidden at the start: Select all
    // shows it, and is then turned off.
    const start = await heads();
    await menu
      .getByRole("menuitem", { name: "Select all", exact: true })
      .click();
    const all = await heads();
    assert.ok(all >= start);
    assert.equal(
      await menu
        .getByRole("menuitem", { name: "Select all", exact: true })
        .getAttribute("data-disabled"),
      "",
    );
    // The menu stays open, so you can go on.
    await menu
      .getByRole("menuitem", { name: "Deselect all", exact: true })
      .click();
    assert.equal(await heads(), 1);
    assert.equal(
      await menu
        .getByRole("menuitem", { name: "Deselect all", exact: true })
        .getAttribute("data-disabled"),
      "",
    );
    // Put one back by hand, then all again.
    await menu.getByRole("menuitemcheckbox", { name: "Status" }).click();
    assert.equal(await heads(), 2);
    await menu
      .getByRole("menuitem", { name: "Select all", exact: true })
      .click();
    assert.equal(await heads(), all);
  }),
);

test(
  "DataTable: pages and page size, with a summary",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    await box.getByText("1 to 10 of 137").waitFor();
    await box.getByRole("button", { name: "Page 3" }).click();
    await box.getByText("21 to 30 of 137").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 10);
    await box
      .getByRole("combobox", { name: "Rows per page" })
      .selectOption("50");
    // Row 21 is on page 1 at 50 a page.
    await box.getByText("1 to 50 of 137").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 50);
    await box.getByRole("button", { name: "Page 3" }).click();
    await box.getByText("101 to 137 of 137").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 37);
  }),
);

test(
  "DataTable: urlState keeps everything in the address and survives a reload and Back",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders (address bar)");
    const box = boxOf(table);
    const params = () => new URL(page.url()).searchParams;
    assert.equal([...params().keys()].length, 0);

    await table
      .getByRole("columnheader", { name: /Customer/ })
      .getByRole("button")
      .click();
    await box.getByRole("button", { name: "Page 2" }).click();
    assert.equal(params().get("orders.sort"), "customer.asc");
    assert.equal(params().get("orders.page"), "2");
    await box
      .getByRole("combobox", { name: "Rows per page" })
      .selectOption("25");
    assert.equal(params().get("orders.size"), "25");
    assert.equal(
      params().get("orders.page"),
      null,
      "a new size goes to page 1",
    );
    await box.getByRole("searchbox", { name: "Search" }).fill("anna");
    await page.waitForTimeout(700);
    assert.equal(params().get("orders.q"), "anna");
    await box.getByRole("button", { name: "Filters" }).click();
    const panel = page.getByRole("dialog", { name: "Filters" });
    await panel.getByLabel("Status").selectOption("open");
    await panel.getByRole("button", { name: "Apply filters" }).click();
    assert.equal(params().get("orders.f.status"), "open");

    // Reload: the first render is already the right one.
    await page.reload();
    await page.waitForSelector("h1");
    const again = tableOf(page, "Orders (address bar)");
    await boxOf(again).getByText("Status: Open").waitFor();
    assert.equal(
      await boxOf(again)
        .getByRole("searchbox", { name: "Search" })
        .inputValue(),
      "anna",
    );
    assert.equal(
      await again
        .getByRole("columnheader", { name: /Customer/ })
        .getAttribute("aria-sort"),
      "ascending",
    );
    assert.equal(
      await boxOf(again)
        .getByRole("combobox", { name: "Rows per page" })
        .inputValue(),
      "25",
    );

    // Back undoes the filter (a step in the history), not the whole table.
    await page.goBack();
    await boxOf(again).getByText("Status: Open").waitFor({ state: "detached" });
    assert.equal(params().get("orders.f.status"), null);
    assert.equal(params().get("orders.q"), "anna");

    // Clear all removes every parameter of this table.
    await boxOf(again).getByRole("button", { name: "Clear all" }).click();
    assert.equal(params().get("orders.q"), null);
  }),
);

test("DataTable: a wrong address falls back to the defaults", async () => {
  const page = await openPage(browser, server.url, "/components/data-table");
  try {
    await page.goto(
      `${server.url}/?orders.page=abc&orders.size=7&orders.sort=nope.asc&orders.f.status=bad&orders.f.amount=x..y#/components/data-table`,
    );
    await page.waitForSelector("h1");
    const table = tableOf(page, "Orders (address bar)");
    await boxOf(table).getByText("1 to 10 of 137").waitFor();
    assert.equal(
      await boxOf(table).getByRole("list", { name: "Active filters" }).count(),
      0,
    );
    // A page that does not exist goes to the last one.
    await page.goto(`${server.url}/?orders.page=99#/components/data-table`);
    await page.waitForSelector("h1");
    await boxOf(tableOf(page, "Orders (address bar)"))
      .getByText("131 to 137 of 137")
      .waitFor();
    assert.equal(
      new URL(page.url()).searchParams.get("orders.page"),
      "14",
      "the address is corrected too",
    );
  } finally {
    await page.close();
  }
});

test(
  "DataTable: server mode shows a skeleton once, keeps rows while loading, ignores old answers",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders from the server");
    const box = boxOf(table);
    await box.getByText("1 to 5 of 137").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 5);

    // The next page: the old rows stay (dimmed) until the new ones arrive.
    await box.getByRole("button", { name: "Next page" }).click();
    assert.equal(await box.getAttribute("aria-busy"), "true");
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 5);
    await box.waitFor();
    await page.waitForFunction(
      () => !document.querySelector("[aria-busy=true]"),
    );
    await box.getByText("6 to 10 of 137").waitFor();

    // Type twice quickly: only the last answer is shown.
    const search = box.getByRole("searchbox", { name: "Search" });
    await search.fill("budi");
    await page.waitForTimeout(350);
    await search.fill("anna");
    await box.getByText(/1 to 5 of \d+/).waitFor();
    await page.waitForTimeout(1500);
    // (The first cell of a row is its checkbox.)
    for (const t of await texts(column(table, 2)))
      assert.equal(t, "Anna Wijaya");
    // The page went back to 1 with the new search.
    assert.equal(
      await box.locator("[aria-current=page]").getAttribute("aria-label"),
      "Page 1",
    );
  }),
);

test(
  "DataTable: selection lasts across pages, with a header checkbox and a bulk bar",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with selection");
    const box = boxOf(table);
    const head = table.getByRole("checkbox", {
      name: "Select all rows on this page",
    });
    await head.check();
    // An invoice with status void cannot be selected, so it is left out.
    const checked = await table
      .locator("tbody input[type=checkbox]:checked")
      .count();
    const disabled = await table
      .locator("tbody input[type=checkbox]:disabled")
      .count();
    assert.equal(checked + disabled, 5);
    assert.ok(checked >= 1);
    await box.getByText(`${checked} selected`).waitFor();

    await box.getByRole("button", { name: "Next page" }).click();
    await box.getByText("6 to 10 of 137").waitFor();
    assert.equal(
      await table.locator("tbody input[type=checkbox]:checked").count(),
      0,
    );
    await table
      .locator("tbody input[type=checkbox]:not(:disabled)")
      .first()
      .check();
    await box.getByText(`${checked + 1} selected`).waitFor();
    // The header box is "some" (indeterminate) when only part of the page is.
    assert.equal(await head.evaluate((el) => el.indeterminate), true);
    await box.getByRole("button", { name: /Select all \d+ rows/ }).click();
    const text = await box.getByRole("status").first().textContent();
    assert.match(text, /\d+ selected/);
    await box.getByRole("button", { name: "Clear selection" }).click();
    await box.getByText(/\d+ selected/).waitFor({ state: "detached" });
  }),
);

test(
  "DataTable: details open on a row, a menu of actions, a click on the row, a total",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with selection");
    const box = boxOf(table);
    const first = table.locator("tbody tr[data-row-id]").first();
    const toggle = first.locator("td:first-child button");
    await toggle.click();
    assert.equal(await toggle.getAttribute("aria-expanded"), "true");
    await table
      .getByText(/ordered on 2026/)
      .first()
      .waitFor();
    await first.getByRole("button", { name: "Hide details" }).click();
    await table.getByText(/ordered on 2026/).waitFor({ state: "detached" });

    await first.getByRole("button", { name: "Row actions" }).click();
    const menu = page.getByRole("menu", { name: "Row actions" });
    await menu.getByRole("menuitem", { name: "Duplicate" }).click();
    await box
      .locator("xpath=..")
      .getByText(/Last action: Duplicate INV-/)
      .waitFor();

    await first.getByText("INV-").first().click();
    await box
      .locator("xpath=..")
      .getByText(/Last action: Clicked INV-/)
      .waitFor();
    // A click on the menu button is not a click on the row.
    await first.getByRole("button", { name: "Row actions" }).click();
    await page.keyboard.press("Escape");
    await box
      .locator("xpath=..")
      .getByText(/Last action: Clicked INV-/)
      .waitFor();

    // The footer adds the amounts of the rows on the page.
    const amounts = (await texts(column(table, 5))).map((t) =>
      Number(t.replace("$", "")),
    );
    const sum = amounts.reduce((a, b) => a + b, 0);
    const foot = await table
      .locator("tfoot td:nth-last-child(2)")
      .textContent();
    assert.equal(foot, `$${sum.toFixed(2)}`);
  }),
);

test(
  "DataTable: Export CSV downloads the visible columns of the filtered rows",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with selection");
    const box = boxOf(table);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      box.getByRole("button", { name: "Export CSV" }).click(),
    ]);
    assert.equal(download.suggestedFilename(), "orders.csv");
    const stream = await download.createReadStream();
    let text = "";
    for await (const chunk of stream) text += chunk.toString("utf8");
    const lines = text.replace(/^\uFEFF/, "").split("\r\n");
    assert.equal(lines[0], "Invoice,Customer,Status,Amount");
    assert.equal(
      lines.length,
      138,
      "a header and all 137 rows, not just a page",
    );
    assert.match(lines[1], /^INV-\d+,.+,(paid|open|void),\d+$/);
  }),
);

test(
  "DataTable: a keyboard user can sort, open the filters and reach the pages",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    const header = table
      .getByRole("columnheader", { name: /Invoice/ })
      .getByRole("button");
    await header.focus();
    await page.keyboard.press("Enter");
    assert.equal(
      await table
        .getByRole("columnheader", { name: /Invoice/ })
        .getAttribute("aria-sort"),
      "ascending",
    );
    await page.keyboard.press("Shift+Enter");
    await box.getByRole("button", { name: /^Filters/ }).focus();
    await page.keyboard.press("Enter");
    const panel = page.getByRole("dialog", { name: "Filters" });
    await panel.waitFor();
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      "Filters",
    );
  }),
);

test(
  "Table: real table semantics, a selected row, a header that stays",
  withPage("/components/table", async (page) => {
    const table = page
      .getByRole("main")
      .getByRole("table", { name: "Order lines" });
    assert.equal(await table.getByRole("columnheader").count(), 3);
    assert.equal(
      await table.getByRole("columnheader").first().getAttribute("scope"),
      "col",
    );
    assert.equal(await table.locator("tr[aria-selected=true]").count(), 1);
    assert.ok(await table.locator("caption").isVisible());
    const scroll = page.getByRole("table", { name: "Customers" });
    const box = scroll.locator("xpath=..");
    const before = await scroll.getByRole("columnheader").first().boundingBox();
    await box.evaluate((el) => (el.scrollTop = 200));
    await page.waitForTimeout(100);
    const after = await scroll.getByRole("columnheader").first().boundingBox();
    assert.ok(Math.abs(before.y - after.y) < 2, "the header stayed in place");
    assert.ok((await box.evaluate((el) => el.scrollTop)) > 0);
  }),
);

test(
  "DataTable: on a phone the page does not scroll sideways",
  withPage(
    "/components/data-table",
    async (page) => {
      const wide = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      assert.ok(wide <= 0, `overflow ${wide}`);
    },
    { viewport: { width: 390, height: 800 } },
  ),
);

test(
  "DataTable: 20,000 rows stay responsive (search, sort and filter under a time budget)",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Large list");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    await box.getByText("1 to 25 of 20000").waitFor();

    const timed = async (action, done) => {
      const start = Date.now();
      await action();
      await done();
      return Date.now() - start;
    };
    // The budget is generous (CI machines are slow); a regression to quadratic
    // work, or drawing every row, is far over it.
    const sort = await timed(
      () =>
        table
          .getByRole("columnheader", { name: /Name/ })
          .getByRole("button")
          .click(),
      () => table.getByText("Customer 0", { exact: true }).first().waitFor(),
    );
    assert.ok(sort < 2500, `sort took ${sort} ms`);
    const search = await timed(
      () =>
        box.getByRole("searchbox", { name: "Search" }).fill("customer 1999"),
      () => box.getByText("of 20000").waitFor({ state: "detached" }),
    );
    assert.ok(search < 3000, `search took ${search} ms`);
    const found = await table.locator("tbody tr[data-row-id]").count();
    assert.ok(found > 0 && found < 25, `found ${found} rows`);
    // Only a page is in the page's DOM.
    await box.getByRole("searchbox", { name: "Search" }).fill("");
    await box.getByText("of 20000").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 25);
  }),
);

test(
  "DataTable: an error replaces the rows and Try again loads them",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders from the server");
    const box = boxOf(table);
    await box.getByText("1 to 5 of 137").waitFor();
    const main = page.getByRole("main");
    // Another page's answer fails (the switch is in the box that holds this one).
    await box.locator("xpath=..").getByLabel("Make the API fail").check();
    await box.getByRole("alert").getByText("Could not load the data").waitFor();
    await box.getByText("The server did not answer.").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 0);
    await box.locator("xpath=..").getByLabel("Make the API fail").uncheck();
    await box.getByText("1 to 5 of 137").waitFor();
    await table.locator("tbody tr[data-row-id]").first().waitFor();
    assert.equal(await main.getByRole("alert").count(), 0);
  }),
);

test(
  "DataTable: hasNextPage gives Previous, the page number and Next only",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders without a total");
    const box = boxOf(table);
    await table.locator("tbody tr[data-row-id]").first().waitFor();
    const nav = box.getByRole("navigation", { name: "Pagination" });
    assert.equal(await nav.locator("[aria-current=page]").textContent(), "1");
    assert.equal(await nav.getByRole("button").count(), 3, "previous, 1, next");
    assert.equal(
      await nav.getByRole("button", { name: "Previous page" }).isDisabled(),
      true,
    );
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 50);
    await nav.getByRole("button", { name: "Next page" }).click();
    await nav.getByRole("button", { name: "Page 2" }).waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 50);
    await nav.getByRole("button", { name: "Next page" }).click();
    await nav.getByRole("button", { name: "Page 3" }).waitFor();
    // 137 rows: the third page has 37 and no next page.
    await page.waitForFunction(
      () => !document.querySelector("[aria-busy=true]"),
    );
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 37);
    assert.equal(
      await nav.getByRole("button", { name: "Next page" }).isDisabled(),
      true,
    );
  }),
);

test(
  "DataTable: the filters open in a modal, Escape throws the draft away",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders");
    const box = boxOf(table);
    const open = box.getByRole("button", { name: /^Filters/ });
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Filters" });
    await dialog.waitFor();
    assert.equal(await dialog.getAttribute("aria-modal"), "true");
    await dialog.getByLabel("Status").selectOption("paid");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(
      await box.getByRole("list", { name: "Active filters" }).count(),
      0,
    );
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      "Filters",
    );
    // It starts again from what is applied, not from the old draft.
    await open.click();
    await dialog.waitFor();
    assert.equal(await dialog.getByLabel("Status").inputValue(), "");
    await dialog.getByLabel("Status").selectOption("paid");
    await page.keyboard.press("Enter");
    await dialog.waitFor({ state: "detached" });
    await box.getByText("Status: Paid").waitFor();
    await open.click();
    assert.equal(await dialog.getByLabel("Status").inputValue(), "paid");
  }),
);

test(
  "DataTable: pageSizes and maxPageSize set which page sizes exist",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Large list");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    await box.getByText("1 to 25 of 20000").waitFor();
    const size = box.getByRole("combobox", { name: "Rows per page" });
    assert.deepEqual(await size.locator("option").allTextContents(), [
      "25",
      "100",
      "500",
    ]);
    await size.selectOption("500");
    await box.getByText("1 to 500 of 20000").waitFor();
    assert.equal(await table.locator("tbody tr[data-row-id]").count(), 500);
  }),
);

test("DataTable: two tables with their own prefix do not mix in the address", async () => {
  const page = await openPage(browser, server.url, "/components/data-table");
  try {
    // A parameter of the page itself must survive everything below.
    await page.goto(`${server.url}/?tab=x#/components/data-table`);
    await page.waitForSelector("h1");
    const open = tableOf(page, "Open orders");
    const paid = tableOf(page, "Paid orders");
    const openBox = boxOf(open);
    const paidBox = boxOf(paid);
    await open.scrollIntoViewIfNeeded();
    const params = () => new URL(page.url()).searchParams;
    const names = () => [...params().keys()].sort();
    const firstId = (table) => column(table, 0).first().textContent();
    const openFirst = await firstId(open);
    const paidFirst = await firstId(paid);
    assert.deepEqual(names(), ["tab"], "nothing is written on load");

    // The first table moves to page 2: only open.* changes.
    await openBox.getByRole("button", { name: "Page 2" }).click();
    assert.equal(params().get("open.page"), "2");
    assert.equal(params().get("paid.page"), null);
    assert.notEqual(await firstId(open), openFirst);
    assert.equal(await firstId(paid), paidFirst, "the other table stays put");

    // The second table searches and sorts: only paid.* changes.
    await paidBox.getByRole("searchbox", { name: "Search" }).fill("anna");
    await page.waitForTimeout(700);
    await paid
      .getByRole("columnheader", { name: /Customer/ })
      .getByRole("button")
      .click();
    assert.equal(params().get("paid.q"), "anna");
    assert.equal(params().get("paid.sort"), "customer.asc");
    assert.equal(params().get("open.page"), "2", "open.page is not touched");
    assert.equal(params().get("open.q"), null);
    assert.equal(params().get("tab"), "x", "the page's own parameter stays");
    assert.equal(
      await openBox.getByRole("searchbox", { name: "Search" }).inputValue(),
      "",
    );
    const customers = await texts(column(paid, 1));
    assert.ok(customers.length > 0);
    assert.ok(customers.every((c) => /anna/i.test(c)));

    // Reload: both tables come back as they were.
    const openNow = await firstId(open);
    await page.reload();
    await page.waitForSelector("h1");
    const open2 = tableOf(page, "Open orders");
    const paid2 = tableOf(page, "Paid orders");
    await open2.scrollIntoViewIfNeeded();
    assert.equal(await firstId(open2), openNow);
    assert.equal(
      await boxOf(paid2)
        .getByRole("searchbox", { name: "Search" })
        .inputValue(),
      "anna",
    );
    assert.equal(
      await paid2
        .getByRole("columnheader", { name: /Customer/ })
        .getAttribute("aria-sort"),
      "ascending",
    );
    assert.equal(
      await open2
        .getByRole("columnheader", { name: /Customer/ })
        .getAttribute("aria-sort"),
      "none",
    );

    // Back undoes the sort of the second table, not the page of the first.
    await page.goBack();
    await paid2
      .getByRole("columnheader", { name: /Customer/ })
      .and(page.locator('[aria-sort="none"]'))
      .waitFor();
    assert.equal(params().get("paid.sort"), null);
    assert.equal(params().get("paid.q"), "anna");
    assert.equal(params().get("open.page"), "2");

    // Clearing the search of the second table leaves the first one alone.
    await boxOf(paid2).getByRole("searchbox", { name: "Search" }).fill("");
    await page.waitForTimeout(700);
    assert.equal(params().get("paid.q"), null);
    assert.equal(params().get("open.page"), "2");
    assert.equal(params().get("tab"), "x");
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
});
