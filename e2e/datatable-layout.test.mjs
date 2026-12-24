// Column layout, saved views, compact rows, Excel export and "select all" of a
// server table, driven through the docs examples. Run with `npm run test:e2e`.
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

const tableOf = (page, name) =>
  page.getByRole("main").getByRole("table", { name, exact: true });
const boxOf = (table) => table.locator("xpath=../..");
// The box that scrolls (the one Table draws around the table).
const scrollerOf = (table) => table.locator("xpath=..");
const headers = async (table) =>
  (await table.locator("thead th").allTextContents()).map((t) => t.trim());
const widthRem = (locator) =>
  locator.evaluate(
    (el) =>
      el.getBoundingClientRect().width /
      parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
const LAYOUT = "Orders, laid out as you like";

test(
  "DataTable layout: a column moves with the arrow keys, keeps focus, and stops at a pin",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    assert.deepEqual(await headers(table), [
      "Invoice",
      "Customer",
      "Status",
      "Date",
      "Shipped",
      "Amount",
    ]);
    const grip = table.locator('[data-grip="customer"]');
    assert.equal(await grip.getAttribute("aria-label"), "Move column Customer");
    await grip.focus();
    await page.keyboard.press("ArrowRight");
    assert.deepEqual(await headers(table), [
      "Invoice",
      "Status",
      "Customer",
      "Date",
      "Shipped",
      "Amount",
    ]);
    assert.equal(
      await page.evaluate(() => document.activeElement?.dataset.grip),
      "customer",
      "the handle keeps focus after the move",
    );
    await boxOf(table)
      .getByText("Customer moved to place 3 of 6")
      .waitFor({ state: "attached" });
    // The body follows the header.
    const first = await table
      .locator("tbody tr[data-row-id]")
      .first()
      .locator("td")
      .allTextContents();
    assert.match(first[0], /^INV-/);
    assert.match(first[2], /\w+ \w+/, "customer is now the third cell");

    // Back, and then once more: Invoice is pinned, so it cannot be passed.
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    assert.deepEqual((await headers(table)).slice(0, 3), [
      "Invoice",
      "Customer",
      "Status",
    ]);
  }),
);

test(
  "DataTable layout: dragging a handle onto another header moves the column",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    const from = await table.locator('[data-grip="date"]').boundingBox();
    const to = await table.locator('th[data-col="status"]').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
      steps: 6,
    });
    await page.mouse.up();
    assert.deepEqual((await headers(table)).slice(0, 4), [
      "Invoice",
      "Customer",
      "Date",
      "Status",
    ]);
    // The pinned columns cannot be a target.
    const again = await table.locator('[data-grip="date"]').boundingBox();
    const pinned = await table.locator('th[data-col="id"]').boundingBox();
    await page.mouse.move(again.x + 5, again.y + 5);
    await page.mouse.down();
    await page.mouse.move(pinned.x + 10, pinned.y + 10, { steps: 6 });
    await page.mouse.up();
    assert.equal((await headers(table))[0], "Invoice");
  }),
);

test(
  "DataTable layout: a column is resized with the keys and with the mouse, and a double click resets it",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    const head = table.locator('th[data-col="customer"]');
    const handle = head.getByRole("separator");
    // A width in the column is a hint, so start from what is on the screen.
    const base = Math.round((await widthRem(head)) * 4) / 4;
    const near = async (want, why) => {
      const got = await widthRem(head);
      assert.ok(Math.abs(got - want) < 0.2, `${why}: ${got} is not ${want}`);
    };

    await handle.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await near(base + 2, "two presses are 2 rem");
    assert.equal(await handle.getAttribute("aria-valuenow"), String(base + 2));
    await page.keyboard.press("Shift+ArrowLeft");
    await near(base - 2, "Shift is 4 rem");

    const box = await handle.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 64, box.y + 5, { steps: 5 });
    await page.mouse.up();
    await near(base + 2, "64 px is 4 rem more");
    // The page does not get wider than the window: the box scrolls.
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    );

    await handle.dblclick();
    await near(14, "a double click gives the width of the column back");

    // The widths are never below 3 rem.
    await handle.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("Shift+ArrowLeft");
    assert.ok((await widthRem(head)) >= 2.9);
  }),
);

test(
  "DataTable layout: pinned columns stay at their edge while the table scrolls sideways",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    const scroller = scrollerOf(table);
    assert.ok(
      await scroller.evaluate((el) => el.scrollWidth > el.clientWidth),
      "the table is wider than its box",
    );
    await scroller.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await page.waitForTimeout(100);
    const area = await scroller.boundingBox();
    const first = await table.locator('th[data-col="id"]').boundingBox();
    const last = await table.locator('th[data-col="amount"]').boundingBox();
    assert.ok(Math.abs(first.x - area.x) < 3, "Invoice is at the start edge");
    assert.ok(
      Math.abs(last.x + last.width - (area.x + area.width)) < 3,
      "Amount is at the end edge",
    );
    // A body cell of the first column is on top of what scrolls under it.
    const cell = table.locator("tbody tr[data-row-id] td").first();
    const under = await cell.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return document
        .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
        ?.closest("td")
        ?.isSameNode(el);
    });
    assert.equal(under, true);
  }),
);

test(
  "DataTable layout: compact rows make the rows shorter, and the button says it is on",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    const row = table.locator("tbody tr[data-row-id]").first();
    const before = (await row.boundingBox()).height;
    const button = boxOf(table).getByRole("button", { name: "Compact rows" });
    assert.equal(await button.getAttribute("aria-pressed"), "false");
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    const after = (await row.boundingBox()).height;
    assert.ok(after < before - 8, `${after} is shorter than ${before}`);
    await button.click();
    assert.ok(Math.abs((await row.boundingBox()).height - before) < 1);
  }),
);

test(
  "DataTable layout: Export Excel downloads a workbook of all the rows",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, LAYOUT);
    await table.scrollIntoViewIfNeeded();
    const box = boxOf(table);
    await box.getByRole("button", { name: "Export" }).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: "Export Excel" }).click(),
    ]);
    assert.equal(download.suggestedFilename(), "orders.xlsx");
    const chunks = [];
    for await (const chunk of await download.createReadStream())
      chunks.push(chunk);
    const bytes = Buffer.concat(chunks);
    assert.equal(bytes.subarray(0, 2).toString(), "PK");
    const text = bytes.toString("utf8");
    assert.ok(text.includes("xl/worksheets/sheet1.xml"));
    assert.equal((text.match(/<row r="/g) ?? []).length, 138);
    assert.ok(text.includes("INV-1001"));
    // The menu also offers CSV.
    await box.getByRole("button", { name: "Export" }).click();
    const [csv] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: "Export CSV" }).click(),
    ]);
    assert.equal(csv.suggestedFilename(), "orders.csv");
  }),
);

test(
  "DataTable views: a view is saved, shown again, checked while it matches, and deleted",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with saved views");
    await table.scrollIntoViewIfNeeded();
    const box = boxOf(table);
    const count = async () =>
      Number(
        (await box.getByText(/\d+ to \d+ of \d+/).textContent()).match(
          /of (\d+)/,
        )[1],
      );

    await box.getByRole("button", { name: "Views" }).click();
    await page.getByText("No saved views").waitFor();
    await page.getByRole("menuitem", { name: "Save current view" }).click();
    // The Save button needs a name.
    const dialog = page.getByRole("dialog", { name: "Save current view" });
    assert.equal(
      await dialog.getByRole("button", { name: "Save" }).isDisabled(),
      true,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });

    await box.getByRole("searchbox", { name: "Search" }).fill("Anna");
    await page.keyboard.press("Enter");
    await box.getByText("Search: Anna").waitFor();
    // The chip shows before the rows are counted again: wait for the drop.
    let searched = await count();
    for (let i = 0; i < 50 && searched >= 137; i++) {
      await page.waitForTimeout(100);
      searched = await count();
    }

    await box.getByRole("button", { name: "Views" }).click();
    await page.getByRole("menuitem", { name: "Save current view" }).click();
    await dialog.getByLabel("Name").fill("Annas");
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.waitFor({ state: "detached" });

    // Leave the view, then come back to it from the menu.
    await box.getByRole("button", { name: "Clear all" }).click();
    await box.getByText("Search: Anna").waitFor({ state: "detached" });
    await box.getByText("of 137").waitFor();
    assert.ok(searched < 137);
    await box.getByRole("button", { name: "Views" }).click();
    const item = page.getByRole("menuitemcheckbox", { name: "Annas" });
    assert.equal(await item.getAttribute("aria-checked"), "false");
    await item.click();
    await box.getByText("Search: Anna").waitFor();
    await box.getByText(`of ${searched}`).waitFor();
    await box.getByRole("button", { name: "Views" }).click();
    assert.equal(
      await page
        .getByRole("menuitemcheckbox", { name: "Annas" })
        .getAttribute("aria-checked"),
      "true",
      "checked while the table matches the view",
    );
    await page.keyboard.press("Escape");

    // Saved views are the app's: a new page load reads them again.
    await page.reload();
    await page.waitForSelector("h1");
    await tableOf(page, "Orders with saved views").scrollIntoViewIfNeeded();
    await box.getByRole("button", { name: "Views" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Annas" }).waitFor();
    await page.getByRole("menuitem", { name: "Annas" }).click();
    await box.getByRole("button", { name: "Views" }).click();
    await page.getByText("No saved views").waitFor();
  }),
);

test(
  "DataTable server: Select all asks for every id that matches, and a change of search drops a late answer",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders from the server");
    await table.scrollIntoViewIfNeeded();
    const box = boxOf(table);
    await box.getByText("1 to 5 of 137").waitFor();
    await table
      .getByRole("checkbox", { name: "Select all rows on this page" })
      .check();
    await box.getByText("5 selected").waitFor();
    await box.getByRole("button", { name: "Select all 137 rows" }).click();
    await box.getByText("137 selected").waitFor();
    // Everything is selected: there is nothing more to offer.
    assert.equal(
      await box.getByRole("button", { name: /Select all \d+ rows/ }).count(),
      0,
    );
    await box.getByRole("button", { name: "Clear selection" }).click();

    // A late answer for an old search is dropped.
    await table
      .getByRole("checkbox", { name: "Select all rows on this page" })
      .check();
    await box.getByRole("button", { name: "Select all 137 rows" }).click();
    await box.getByRole("button", { name: "Selecting…" }).waitFor();
    await box.getByRole("searchbox", { name: "Search" }).fill("Anna");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1200);
    assert.equal(
      await box.getByText("137 selected").count(),
      0,
      "the 137 ids belong to another search",
    );
  }),
);

test("docs: the address bar of an example is cleared when you go to another page", async () => {
  const page = await openPage(browser, server.url, "/components/data-table");
  try {
    const table = tableOf(page, "Orders (address bar)");
    await table.scrollIntoViewIfNeeded();
    await boxOf(table).getByRole("button", { name: "Page 2" }).click();
    assert.match(new URL(page.url()).search, /orders\.page=2/);
    await page.evaluate(() => (window.location.hash = "#/components/table"));
    await page.waitForSelector("h1");
    await page.waitForFunction(() => window.location.search === "");
    assert.equal(new URL(page.url()).hash, "#/components/table");
  } finally {
    await page.close();
  }
});
