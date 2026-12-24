// The actions of a DataTable: a button that waits for a promise, a menu, one
// that needs a selection, and an import through a dialog. Run with
// `npm run test:e2e`.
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
const read = (download) =>
  download.createReadStream().then(
    (stream) =>
      new Promise((resolve, reject) => {
        const chunks = [];
        stream.on("data", (c) => chunks.push(c));
        stream.on("end", () => resolve(Buffer.concat(chunks)));
        stream.on("error", reject);
      }),
  );

test(
  "DataTable actions: a button that returns a promise shows its spinner until it ends",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with actions");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const refresh = box.getByRole("button", { name: "Refresh" });
    await refresh.click();
    // While the promise is pending the button is busy and cannot be pressed again.
    assert.equal(await refresh.getAttribute("aria-busy"), "true");
    await page.waitForFunction(
      (el) => !el.hasAttribute("data-loading"),
      await refresh.elementHandle(),
    );
    assert.equal(await refresh.getAttribute("aria-busy"), null);
    await page.getByText(/^Refreshed at/).waitFor();
  }),
);

test(
  "DataTable actions: Export is a menu, and is given the rows after search and the columns shown",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with actions");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();

    await box.getByRole("searchbox", { name: "Search" }).fill("Anna");
    await page.keyboard.press("Enter");
    await box.getByText("Search: Anna").waitFor();
    await box.getByRole("button", { name: "Export" }).click();
    const [csv] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: "CSV" }).click(),
    ]);
    assert.equal(csv.suggestedFilename(), "orders.csv");
    const text = (await read(csv)).toString("utf8");
    const lines = text
      .replace(/^\uFEFF/, "")
      .trim()
      .split("\r\n");
    assert.equal(lines[0], "Invoice,Customer,Status,Amount");
    assert.ok(lines.length > 5);
    for (const line of lines.slice(1)) assert.match(line, /Anna Wijaya/);

    await box.getByRole("button", { name: "Export" }).click();
    const [xlsx] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("menuitem", { name: "Excel" }).click(),
    ]);
    assert.equal(xlsx.suggestedFilename(), "orders.xlsx");
    // A zip file starts with PK.
    assert.equal((await read(xlsx)).subarray(0, 2).toString("latin1"), "PK");
  }),
);

test(
  "DataTable actions: an action can need a selection, change the data and the state",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders with actions");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const mark = box.getByRole("button", { name: "Mark as paid" });
    assert.equal(await mark.isDisabled(), true);

    const rows = table.locator("tbody tr[data-row-id]");
    await rows.nth(0).getByRole("checkbox").check();
    await rows.nth(1).getByRole("checkbox").check();
    await box.getByText("2 selected").waitFor();
    assert.equal(await mark.isDisabled(), false);
    await mark.click();
    await page.getByText("2 marked as paid").waitFor();
    // setState cleared the selection, so the action is off again.
    await box.getByText(/\d+ selected/).waitFor({ state: "detached" });
    assert.equal(await mark.isDisabled(), true);
    const status = await rows.locator("td:nth-child(4)").allTextContents();
    assert.equal(status[0].trim(), "paid");
    assert.equal(status[1].trim(), "paid");
  }),
);

const csv = (text) => ({
  name: "orders.csv",
  mimeType: "text/csv",
  buffer: Buffer.from(text, "utf8"),
});

test(
  "DataTable actions: Import opens a dialog, reads the file, and adds the rows",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders to import into");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const before = await box.getByText(/of \d+$/).textContent();
    const total = Number(before.match(/of (\d+)/)[1]);

    await box.getByRole("button", { name: "Import" }).click();
    const dialog = page.getByRole("dialog", { name: "Import orders" });
    await dialog.waitFor();
    const doImport = dialog.getByRole("button", { name: /^Import \d+ rows$/ });
    assert.equal(await doImport.isDisabled(), true);

    // A file with a missing column is refused with a message.
    await dialog
      .locator("input[type=file]")
      .setInputFiles(csv("Invoice,Customer\nX-1,Ann\n"));
    await dialog.getByText("Missing column: Status, Amount").waitFor();
    assert.equal(await doImport.isDisabled(), true);

    // A good one, with a quoted comma, is imported.
    await dialog
      .locator("input[type=file]")
      .setInputFiles(
        csv(
          'Invoice,Customer,Status,Amount\r\nX-1,"Lee, Ann",paid,10\r\nX-2,Budi,open,20.5\r\n',
        ),
      );
    await dialog.getByRole("button", { name: "Import 2 rows" }).waitFor();
    await dialog.getByRole("button", { name: "Import 2 rows" }).click();
    await dialog.waitFor({ state: "detached" });
    await box.getByText(`of ${total + 2}`).waitFor();
    assert.ok(await table.getByText("Lee, Ann").count());
  }),
);

test(
  "DataTable actions: the template button downloads the header of the columns",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page, "Orders to import into");
    const box = boxOf(table);
    await table.scrollIntoViewIfNeeded();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      box.getByRole("button", { name: "Download template" }).click(),
    ]);
    assert.equal(file.suggestedFilename(), "orders-template.csv");
    const text = (await read(file)).toString("utf8").replace(/^\uFEFF/, "");
    assert.equal(text.trim(), "Invoice,Customer,Status,Amount");
  }),
);
