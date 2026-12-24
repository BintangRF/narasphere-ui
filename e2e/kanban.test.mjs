// The cards of Kanban: the built-in design, and your own with bareCards. Run
// with `npm run test:e2e`.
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

const withPage = (route, body) => async () => {
  const page = await openPage(browser, server.url, route);
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
};

// The board of an example: the section that holds a column with this name.
const boardOf = (page, firstColumn) =>
  page
    .getByRole("main")
    .locator(`section[aria-label="${firstColumn}"]`)
    .first()
    .locator("xpath=..");

test(
  "Kanban: the built-in card shows the parts a card has, and only those",
  withPage("/components/kanban", async (page) => {
    const board = boardOf(page, "To do");
    await board.scrollIntoViewIfNeeded();
    const full = board.locator("li", { hasText: "Send the quotation" });
    await full.getByText("high", { exact: true }).waitFor();
    await full.getByText("PT Maju Jaya asked for a price").waitFor();
    await full.getByText("Sales", { exact: true }).waitFor();
    await full.getByText("Urgent", { exact: true }).waitFor();
    await full.getByText("12 Jan").waitFor();
    assert.equal(
      await full.getByRole("img", { name: "Anna Wijaya" }).count(),
      1,
      "the assignee is an avatar with a name",
    );
    // A card with a title and a tag has no description, date or avatar.
    const small = board.locator("li", { hasText: "Check the stock count" });
    assert.equal(await small.getByRole("img").count(), 0);
    assert.equal(await small.getByText("PT Maju").count(), 0);
    // A card with a label only is only that text.
    const plain = board.locator("li", { hasText: "Only a label" });
    assert.equal(await plain.locator("ul, p, span").count(), 0);
    // The avatar is small.
    const avatar = await full
      .getByRole("img", { name: "Anna Wijaya" })
      .evaluate((el) => el.parentElement.getBoundingClientRect().width);
    assert.ok(avatar <= 26, `the avatar is ${avatar} wide`);
    // The handle is named after the title.
    await board
      .getByRole("button", { name: "Move Send the quotation" })
      .waitFor();
  }),
);

test(
  "Kanban: the built-in card moves with the keyboard to another column",
  withPage("/components/kanban", async (page) => {
    const board = boardOf(page, "To do");
    await board.scrollIntoViewIfNeeded();
    await board
      .getByRole("button", { name: "Move Book the delivery truck" })
      .focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    const done = board.locator('section[aria-label="Done"]');
    await done.getByText("Book the delivery truck").waitFor();
    assert.equal(
      await board
        .locator('section[aria-label="In progress"]')
        .getByText("Book the delivery truck")
        .count(),
      0,
    );
  }),
);

test(
  "Kanban: with bareCards the card is yours, the handle is where you put it, and it still moves",
  withPage("/components/kanban", async (page) => {
    const board = boardOf(page, "New orders");
    await board.scrollIntoViewIfNeeded();
    const item = board.locator("li", { hasText: "INV-1001" });
    // No standard card: no border or background of its own on the item.
    const style = await item.evaluate((el) => {
      const s = getComputedStyle(el);
      return [s.borderTopWidth, s.backgroundColor, s.paddingTop];
    });
    assert.deepEqual(style, ["0px", "rgba(0, 0, 0, 0)", "0px"]);
    // The handle is the last thing in the design, after the badge.
    const handle = item.getByRole("button", { name: "Move INV-1001" });
    assert.equal(await handle.count(), 1);
    const badge = await item.getByText("$1240").boundingBox();
    const grip = await handle.boundingBox();
    assert.ok(grip.x > badge.x, "the handle comes after the amount");

    await handle.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Space");
    await board
      .locator('section[aria-label="Packed"]')
      .getByText("INV-1001")
      .waitFor();
  }),
);
