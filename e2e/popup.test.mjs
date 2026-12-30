// Floating panels inside something that scrolls (a table, a dialog): they must
// show in full and must not make it scroll. Run with `npm run test:e2e`.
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

const tableOf = (page) =>
  page
    .getByRole("main")
    .getByRole("table", { name: "Orders with selection", exact: true });

/** The box around the table that scrolls, and how far it can. */
const scrollSize = (table) =>
  table.evaluate((el) => ({
    width: el.parentElement.scrollWidth,
    height: el.parentElement.scrollHeight,
  }));

/** What of the panel is really on screen: each corner and every item is hit. */
const uncovered = (panel) =>
  panel.evaluate((el) => {
    const hit = (node, dx, dy) => {
      const r = node.getBoundingClientRect();
      return node.contains(
        document.elementFromPoint(r.left + r.width * dx, r.top + r.height * dy),
      );
    };
    return [el, ...el.querySelectorAll('[role="menuitem"]')].every(
      (node) => hit(node, 0.5, 0.1) && hit(node, 0.5, 0.9),
    );
  });

test(
  "popup: the row menu of the last DataTable row is not cut off by the table",
  withPage("/components/data-table", async (page) => {
    const table = tableOf(page);
    const row = table.locator("tbody tr[data-row-id]").last();
    const button = row.getByRole("button", { name: "Row actions" });
    // The row near the bottom of the screen and near the top of it.
    for (const block of ["center", "end"]) {
      await button.evaluate((el, b) => el.scrollIntoView({ block: b }), block);
      const before = await scrollSize(table);
      await button.click();
      const menu = page.getByRole("menu", { name: "Row actions" });
      await menu.waitFor();
      assert.ok(await uncovered(menu), `the menu is cut off (${block})`);
      assert.deepEqual(await scrollSize(table), before, "the table scrolls");
      // The panel stays next to its button.
      const b = await button.boundingBox();
      const m = await menu.boundingBox();
      const gap = Math.min(
        Math.abs(m.y - (b.y + b.height)),
        Math.abs(b.y - (m.y + m.height)),
      );
      assert.ok(gap < 12, `gap ${gap}`);
      assert.ok(Math.abs(m.x + m.width - (b.x + b.width)) < 12, "right edge");

      // It follows the button when the page scrolls.
      await page.mouse.wheel(0, -60);
      await page.waitForTimeout(200);
      const b2 = await button.boundingBox();
      const m2 = await menu.boundingBox();
      assert.ok(Math.abs(m2.y - b2.y - (m.y - b.y)) < 3, "left behind");

      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "detached" });
    }
    // A click outside still closes it.
    await button.click();
    const menu = page.getByRole("menu", { name: "Row actions" });
    await menu.waitFor();
    await page.mouse.click(5, 5);
    await menu.waitFor({ state: "detached" });
  }),
);
