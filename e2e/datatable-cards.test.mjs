// DataTable with mobile="cards": a card for each row on a phone, the table
// above it, icons in the toolbar, a menu to sort. Run with `npm run test:e2e`.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, openPage, overflowX, startDocs, warmUp } from "./harness.mjs";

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

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true };
const wide = { viewport: { width: 1000, height: 900 } };

const withPage = (options, body) => async () => {
  const page = await openPage(
    browser,
    server.url,
    "/components/data-table",
    options,
  );
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
};

const NAME = "Purchase orders";
// The example: the box that holds the Refresh button of this table.
const boxOf = (page) =>
  page
    .locator("main div.min-h-40.rounded-xl")
    .filter({ has: page.getByRole("button", { name: "Refresh" }) })
    .first();
const cardsOf = (box) =>
  box.getByRole("list", { name: NAME }).locator("> li[data-row-id]");

test(
  "DataTable cards: on a phone every row is a card, with the first column as the title",
  withPage(phone, async (page) => {
    const box = boxOf(page);
    await box.scrollIntoViewIfNeeded();
    assert.equal(await box.getByRole("table", { name: NAME }).count(), 0);
    const cards = cardsOf(box);
    assert.equal(await cards.count(), 5);
    const first = cards.first();
    // The title, then label and value.
    await first.getByText("PO/202612/0182").waitFor();
    await first.getByText("Purchase order number").waitFor();
    assert.equal(await first.getByText("approved").count(), 1);
    // cardFields is 7: the other fields wait behind "+N more".
    assert.equal(await first.getByText("Warehouse").count(), 0);
    await first.getByRole("button", { name: /^\+\d+ more$/ }).click();
    await first.getByText("Warehouse").waitFor();
    await first.getByText("Buyer").waitFor();
    // card: false leaves a column out of the cards.
    assert.equal(await first.getByText("Unit price").count(), 0);
    await first.getByRole("button", { name: "Show less" }).click();
    assert.equal(await first.getByText("Warehouse").count(), 0);
    assert.ok((await overflowX(page)) <= 0, "the page scrolls sideways");
  }),
);

test(
  "DataTable cards: the toolbar shows icons on a phone and the words above it",
  withPage(phone, async (page) => {
    const box = boxOf(page);
    await box.scrollIntoViewIfNeeded();
    for (const name of ["Refresh", "Export", "Columns"]) {
      const button = box.getByRole("button", { name });
      const width = await button.evaluate(
        (el) => el.getBoundingClientRect().width,
      );
      assert.ok(
        width < 56,
        `${name} is ${width} wide: it should be only an icon`,
      );
    }
    await page.setViewportSize({ width: 1000, height: 900 });
    await box.getByRole("table", { name: NAME }).waitFor();
    assert.equal(await cardsOf(box).count(), 0);
    const wideWidth = await box
      .getByRole("button", { name: "Refresh" })
      .evaluate((el) => el.getBoundingClientRect().width);
    assert.ok(wideWidth > 70, "the label shows again on a wide screen");
    // And back to a phone: the cards come back.
    await page.setViewportSize({ width: 390, height: 844 });
    await cardsOf(box).first().waitFor();
  }),
);

test(
  "DataTable cards: a menu sorts, a button turns the direction, and a card can be selected",
  withPage(phone, async (page) => {
    const box = boxOf(page);
    await box.scrollIntoViewIfNeeded();
    const titles = () =>
      cardsOf(box).evaluateAll((all) =>
        all.map((li) => li.querySelector("dd")?.textContent?.trim()),
      );
    const before = await titles();
    const sort = box.getByRole("combobox", { name: "Sort:" });
    const flip = box.getByRole("button", {
      name: /^Sort (ascending|descending)$/,
    });
    assert.equal(await flip.isDisabled(), true);

    await sort.selectOption({ label: "Sort: Order quantity" });
    await page.waitForTimeout(300);
    const quantities = async () =>
      (
        await cardsOf(box)
          .getByText(/^\d+ PCS$/)
          .allTextContents()
      ).map((t) => parseInt(t, 10));
    const asc = await quantities();
    assert.deepEqual(
      asc,
      [...asc].sort((a, b) => a - b),
    );
    assert.notDeepEqual(await titles(), before);
    assert.equal(await flip.isDisabled(), false);
    await flip.click();
    await page.waitForTimeout(300);
    const desc = await quantities();
    assert.deepEqual(
      desc,
      [...desc].sort((a, b) => b - a),
    );
    await sort.selectOption({ label: "Sort: Default" });
    await page.waitForTimeout(300);
    assert.deepEqual(await titles(), before);

    // Selection works on a card like on a row.
    await cardsOf(box).nth(1).getByRole("checkbox").check();
    await box.getByText("1 selected").waitFor();
  }),
);

test(
  "DataTable cards: mobile is off by default, so a phone keeps the table",
  withPage(phone, async (page) => {
    const table = page
      .getByRole("main")
      .getByRole("table", { name: "Orders", exact: true });
    await table.scrollIntoViewIfNeeded();
    assert.equal(await table.count(), 1);
  }),
);

test(
  "DataTable cards: a wide screen keeps the table, with the labels",
  withPage(wide, async (page) => {
    const box = boxOf(page);
    await box.scrollIntoViewIfNeeded();
    await box.getByRole("table", { name: NAME }).waitFor();
    assert.equal(await cardsOf(box).count(), 0);
  }),
);

test(
  "DataTable cards: groups are headings between the cards, they fold and select",
  withPage(phone, async (page) => {
    const group = page
      .locator("main div.min-h-40.rounded-xl")
      .filter({ has: page.getByRole("list", { name: "Orders by status" }) })
      .first();
    await group.scrollIntoViewIfNeeded();
    const list = group.getByRole("list", { name: "Orders by status" });
    const heading = list.locator("> li[data-group]").first();
    await heading.waitFor();
    // Grouped by status: "open" is the first group, 46 rows in all.
    assert.equal(await heading.getAttribute("data-group"), "open");
    await heading.getByText("46").waitFor();
    const cards = list.locator("> li[data-row-id]");
    assert.equal(await cards.count(), 25);

    // The checkbox of the heading selects the whole group, even the pages not seen.
    await heading.getByRole("checkbox").check();
    await group.getByText("46 selected").waitFor();
    await heading.getByRole("checkbox").uncheck();

    // Folding hides the cards of the group.
    await heading.getByRole("button", { name: /^Collapse/ }).click();
    assert.equal(await cards.count(), 0);
    await heading.getByRole("button", { name: /^Expand/ }).click();
    assert.equal(await cards.count(), 25);
  }),
);
