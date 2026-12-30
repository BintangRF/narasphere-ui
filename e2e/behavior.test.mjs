// Behaviour of the interactive components, driven through the docs examples:
// mouse, keyboard, focus and the state they report. Each test opens one docs
// page and uses only roles and accessible names, as a user (or a screen
// reader) would.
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

/** Opens a page, runs the test body, then closes it and checks the console. */
const withPage = (route, body, options) => async () => {
  const page = await openPage(browser, server.url, route, options);
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
};

test(
  "Pagination: click and keyboard change the page, the ends disable the buttons",
  withPage("/components/pagination", async (page) => {
    const prev = page.getByRole("button", { name: "Previous page" }).first();
    const next = page.getByRole("button", { name: "Next page" }).first();
    assert.equal(await prev.isDisabled(), true);
    await next.click();
    await page.getByText("Page 2 of 20").waitFor();
    assert.equal(await prev.isDisabled(), false);
    await page.getByRole("button", { name: "Page 3" }).first().click();
    await page.getByText("Page 3 of 20").waitFor();
    const current = page
      .getByRole("main")
      .locator("[aria-current=page]")
      .first();
    assert.equal(await current.getAttribute("aria-label"), "Page 3");
    await next.focus();
    await page.keyboard.press("Enter");
    await page.getByText("Page 4 of 20").waitFor();
  }),
);

test(
  "Pagination: page size keeps the first row on screen, summary follows",
  withPage("/components/pagination", async (page) => {
    const nav = page.getByRole("main").locator("nav", {
      has: page.getByRole("combobox", { name: "Rows per page" }),
    });
    const size = nav.getByRole("combobox", { name: "Rows per page" });
    await nav.getByText("1–10 / 47").waitFor();
    await nav.getByRole("button", { name: "Page 3" }).click();
    await nav.getByText("21–30 / 47").waitFor();
    // Row 21 is on page 1 at 25 a page.
    await size.selectOption("25");
    await nav.getByText("1–25 / 47").waitFor();
    assert.equal(
      await nav.locator("[aria-current=page]").getAttribute("aria-label"),
      "Page 1",
    );
    await nav.getByRole("button", { name: "Next page" }).click();
    await nav.getByText("26–47 / 47").waitFor();
    // Row 26 is on page 3 at 10 a page.
    await size.selectOption("10");
    await nav.getByText("21–30 / 47").waitFor();
    assert.equal(
      await nav.locator("[aria-current=page]").getAttribute("aria-label"),
      "Page 3",
    );
    assert.equal(await size.inputValue(), "10");
  }),
);

test(
  "Popover: opens, closes with Escape and returns focus to the trigger",
  withPage("/components/popover", async (page) => {
    const trigger = page.getByRole("button", { name: "Details" }).first();
    assert.equal(await trigger.getAttribute("aria-expanded"), "false");
    await trigger.click();
    await page.getByText("Invoice INV-2041").waitFor();
    assert.equal(await trigger.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("Escape");
    await page.getByText("Invoice INV-2041").waitFor({ state: "detached" });
    assert.equal(await trigger.getAttribute("aria-expanded"), "false");
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent),
      "Details",
    );
  }),
);

test(
  "DropdownMenu: arrow keys move, Enter chooses, Escape closes",
  withPage("/components/dropdown-menu", async (page) => {
    const trigger = page
      .getByRole("main")
      .getByRole("button", { name: "Actions" })
      .first();
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    const menu = page.getByRole("menu");
    await menu.waitFor();
    const items = menu.getByRole("menuitem");
    assert.equal(await items.count(), 4);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await menu.waitFor({ state: "detached" });
    await page
      .getByText(/Chose: (Edit|Duplicate|Archive)/)
      .first()
      .waitFor();
    await trigger.click();
    await menu.waitFor();
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent),
      "Actions",
    );
  }),
);

test(
  "DropdownMenu: checkbox items toggle and keep the menu open",
  withPage("/components/dropdown-menu", async (page) => {
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Columns" }).click();
    const menu = page.getByRole("menu", { name: "Columns" });
    await menu.waitFor();
    const due = menu.getByRole("menuitemcheckbox", { name: "Due date" });
    const invoice = menu.getByRole("menuitemcheckbox", { name: "Invoice" });
    assert.equal(await due.getAttribute("aria-checked"), "false");
    assert.equal(await invoice.getAttribute("aria-checked"), "true");
    await due.click();
    await main
      .getByText("Showing: Invoice, Customer, Due date, Amount")
      .waitFor();
    // The menu is still open and the item now reads as checked.
    assert.equal(await due.getAttribute("aria-checked"), "true");
    await invoice.click();
    await main.getByText("Showing: Customer, Due date, Amount").waitFor();
    assert.equal(await menu.isVisible(), true);
    // The keyboard toggles too, and focus stays on the item.
    await due.focus();
    await page.keyboard.press("Space");
    await main.getByText("Showing: Customer, Amount").waitFor();
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent),
      "Due date",
    );
    await page.keyboard.press("Escape");
    await menu.waitFor({ state: "detached" });
  }),
);

test(
  "Skeleton: columns and rows make a grid of bars, then the content takes over",
  withPage("/components/skeleton", async (page) => {
    const main = page.getByRole("main");
    const grid = main.locator("div[aria-hidden=true].grid");
    await grid.first().waitFor();
    assert.equal(await grid.first().locator("> span").count(), 12);
    const columns = await grid
      .first()
      .evaluate(
        (e) => getComputedStyle(e).gridTemplateColumns.split(" ").length,
      );
    assert.equal(columns, 4);
    await main.getByText("Ada Lovelace").waitFor({ timeout: 4000 });
    await main.getByRole("button", { name: "Load again" }).click();
    await grid.first().waitFor();
  }),
);

test(
  "DateRangePicker: a quick range fills both dates and closes the calendar",
  withPage("/components/date-range-picker", async (page) => {
    const main = page.getByRole("main");
    const trigger = main.getByLabel("Report period");
    await trigger.click();
    const group = page.getByRole("group", { name: "Quick ranges" });
    await group.waitFor();
    assert.equal(await group.getByRole("button").count(), 7);
    await group.getByRole("button", { name: "Last 7 days" }).click();
    await group.waitFor({ state: "detached" });
    // The text is the two dates, six days apart.
    const text = (await trigger.textContent()).trim();
    const dates = text.split("–").map((t) => new Date(t.trim()));
    assert.equal(dates.length, 2, text);
    assert.equal(Math.round((dates[1] - dates[0]) / 86400000), 6, text);
    // Opened again, that preset is the pressed one.
    await trigger.click();
    await group.waitFor();
    assert.equal(
      await group
        .getByRole("button", { name: "Last 7 days" })
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await group
        .getByRole("button", { name: "Today" })
        .getAttribute("aria-pressed"),
      "false",
    );
    await page.keyboard.press("Escape");
    await group.waitFor({ state: "detached" });
  }),
);

test(
  "Input mask: typing, pasting, editing in the middle, and values set from outside",
  withPage("/components/input", async (page) => {
    const main = page.getByRole("main");
    const npwp = main.getByLabel("NPWP");
    await npwp.click();
    await page.keyboard.type("1234567890");
    assert.equal(await npwp.inputValue(), "12.345.678.9-0");
    await main.getByText("Digits only: 1234567890").waitFor();
    // A letter and a separator typed by hand change nothing.
    await page.keyboard.type("x.");
    assert.equal(await npwp.inputValue(), "12.345.678.9-0");
    // Delete back through a separator: no stuck dot.
    for (let i = 0; i < 3; i++) await page.keyboard.press("Backspace");
    assert.equal(await npwp.inputValue(), "12.345.67");
    // Edit in the middle: the caret stays after the digit that was typed.
    await npwp.press("Home");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.type("9");
    assert.equal(await npwp.inputValue(), "12.934.567");
    const caret = await npwp.evaluate((e) => e.selectionStart);
    assert.equal(caret, 4, "after the 9 that was typed");
    // A paste is masked and cut to the mask.
    await npwp.fill("");
    await npwp.fill("99.88 77x66-5544332211");
    assert.equal(await npwp.inputValue(), "99.887.766.5-544.332");
    assert.equal(await npwp.getAttribute("inputmode"), "numeric");
    // A value that arrives unformatted through the form is masked.
    const plate = main.getByLabel("Plate");
    assert.equal(await plate.inputValue(), "b 1234 xyz");
    await plate.fill("");
    await plate.pressSequentially("d4321abc9");
    assert.equal(await plate.inputValue(), "d 4321 abc");
    await main
      .locator("form", { hasText: "Plate" })
      .getByRole("button", { name: /submit/i })
      .click();
    await main.getByText('"plate": "d 4321 abc"').waitFor();
  }),
);

test(
  "Avatar: status adds a named dot, and without it nothing changes",
  withPage("/components/avatar", async (page) => {
    const main = page.getByRole("main");
    assert.equal(await main.getByRole("img", { name: "Online" }).count(), 2);
    for (const name of ["Away", "Busy", "Offline"]) {
      assert.equal(await main.getByRole("img", { name }).count(), 1, name);
    }
    // The dot is inside the avatar's edge, not clipped away.
    const dot = main.getByRole("img", { name: "Busy" });
    const inside = await dot.evaluate((d) => {
      const a = d.parentElement.getBoundingClientRect();
      const r = d.getBoundingClientRect();
      return (
        r.right <= a.right + 0.5 && r.bottom <= a.bottom + 0.5 && r.width > 4
      );
    });
    assert.equal(inside, true);
    // An avatar with no status has no dot and still clips its picture.
    const plain = main.locator("[data-shape]:not([data-status])").first();
    assert.equal(
      await plain.locator("[role=img][aria-label=Online]").count(),
      0,
    );
    assert.equal(
      await plain.evaluate((e) => getComputedStyle(e).overflow),
      "hidden",
    );
  }),
);

test(
  "Dialog: opens, traps focus, closes with Escape and restores focus",
  withPage("/components/dialog", async (page) => {
    const open = page.getByRole("button", { name: "Open dialog" }).first();
    await open.click();
    const dlg = page.getByRole("dialog", { name: "Invite your team" });
    await dlg.waitFor();
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() =>
        Boolean(document.activeElement?.closest("[role=dialog]")),
      );
      assert.equal(inside, true, `focus left the dialog after Tab ${i + 1}`);
    }
    await page.keyboard.press("Escape");
    await dlg.waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent),
      "Open dialog",
    );
  }),
);

test(
  "Tabs: arrow keys move between tabs and show the panel",
  withPage("/components/tabs", async (page) => {
    const tabs = page.getByRole("tablist", { name: "Settings" }).first();
    const first = tabs.getByRole("tab", { name: "Account" });
    assert.equal(await first.getAttribute("aria-selected"), "true");
    await first.focus();
    await page.keyboard.press("ArrowRight");
    const billing = tabs.getByRole("tab", { name: "Billing" });
    assert.equal(await billing.getAttribute("aria-selected"), "true");
    await page.getByText("Your plan renews").first().waitFor();
    await page.keyboard.press("End");
    assert.equal(
      await tabs
        .getByRole("tab", { name: "Team" })
        .getAttribute("aria-selected"),
      "true",
    );
  }),
);

test(
  "Accordion: opens and closes, disabled items do nothing",
  withPage("/components/accordion", async (page) => {
    const q = page
      .getByRole("button", { name: "Can I return an item?" })
      .first();
    assert.equal(await q.getAttribute("aria-expanded"), "false");
    await q.click();
    assert.equal(await q.getAttribute("aria-expanded"), "true");
    await q.click();
    assert.equal(await q.getAttribute("aria-expanded"), "false");
    const gift = page.getByRole("button", { name: "Gift wrapping" }).first();
    assert.equal(await gift.isDisabled(), true);
  }),
);

test(
  "TreeView: arrows expand and move, Enter selects",
  withPage("/components/tree-view", async (page) => {
    const tree = page.getByRole("tree", { name: "Chart of accounts" }).first();
    const assets = tree.getByRole("treeitem", { name: /^Assets/ }).first();
    await assets.focus();
    assert.equal(await assets.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("ArrowLeft");
    assert.equal(await assets.getAttribute("aria-expanded"), "false");
    await page.keyboard.press("ArrowRight");
    assert.equal(await assets.getAttribute("aria-expanded"), "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByText("Selected: cash").waitFor();
  }),
);

test(
  "CommandPalette: filters, skips disabled items, runs the chosen one",
  withPage("/components/command-palette", async (page) => {
    await page
      .getByRole("button", { name: /Open \(or press/ })
      .first()
      .click();
    const box = page.getByRole("combobox");
    await box.waitFor();
    await box.fill("custom");
    // "Customers" matches but is disabled, so nothing can be chosen.
    await page.keyboard.press("Enter");
    await page.getByText("Ran: nothing yet").waitFor();
    await box.fill("billing");
    await page.getByRole("option", { name: /New invoice/ }).waitFor();
    await page.keyboard.press("Enter");
    await page.getByText("Ran: New invoice").waitFor();
    await box.waitFor({ state: "detached" });
  }),
);

test(
  "Sortable: the keyboard reorders items",
  withPage("/components/sortable", async (page) => {
    const handle = page
      .getByRole("button", { name: "Reorder Manager approval" })
      .first();
    await handle.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Space");
    await page
      .getByText(
        "Order: Finance check > Manager approval > Legal review > Release",
      )
      .waitFor();
  }),
);

test(
  "Carousel: next, keys, outside control and autoplay controls",
  withPage("/components/carousel", async (page) => {
    const hero = page.getByRole("region", { name: "Highlights" }).first();
    await hero.getByRole("button", { name: "Next slide" }).click();
    await page.waitForTimeout(500);
    assert.equal(
      await hero
        .locator("[role=group][data-active]")
        .getAttribute("aria-label"),
      "2 of 3",
    );
    // The controlled example: an outside button moves the carousel.
    const checkout = page.getByRole("region", { name: "Checkout" });
    await page.getByRole("button", { name: "Payment" }).click();
    await page.waitForTimeout(700);
    assert.equal(
      await checkout
        .locator("[role=group][data-active]")
        .getAttribute("aria-label"),
      "3 of 4",
    );
    // Autoplay offers a stop button that flips to start.
    const stop = page.getByRole("button", { name: "Stop autoplay" });
    await stop.click();
    assert.equal(
      await page.getByRole("button", { name: "Start autoplay" }).count(),
      1,
    );
  }),
);

test(
  "Carousel: autoplay starts paused when reduced motion is requested",
  withPage(
    "/components/carousel",
    async (page) => {
      assert.equal(
        await page.getByRole("button", { name: "Start autoplay" }).count(),
        1,
      );
      assert.equal(
        await page.getByRole("button", { name: "Stop autoplay" }).count(),
        0,
      );
    },
    { reducedMotion: "reduce" },
  ),
);
