// Indicator, TimeAgo and InlineEdit in a real browser. Run with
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

test(
  "Indicator: the number is read after the button, with its label",
  withPage("/components/indicator", async (page) => {
    const main = page.getByRole("main");
    const inbox = main.locator("span", { hasText: "Inbox" }).first();
    const text = await inbox.innerText();
    assert.match(text, /Inbox/);
    assert.match(await inbox.textContent(), /3\s*unread messages/);
    // 128 with max 99 reads "99+".
    await main.getByText("99+", { exact: true }).first().waitFor();
    // A count of 0 is not shown unless showZero (Drafts has it).
    await main.getByText("0", { exact: true }).first().waitFor();
  }),
);

test(
  "TimeAgo: words, the exact moment in dateTime and a tooltip",
  withPage("/components/time-ago", async (page) => {
    const first = page.getByRole("main").locator("time").first();
    await first.scrollIntoViewIfNeeded();
    assert.equal(await first.innerText(), "5 minutes ago");
    assert.match(await first.getAttribute("datetime"), /^\d{4}-\d\d-\d\dT/);
    assert.ok((await first.getAttribute("title")).length > 6);
    // The language comes from locale.
    const id = page.getByRole("main").locator("time", { hasText: "kemarin" });
    assert.ok((await id.count()) >= 1, "Indonesian words");
  }),
);

test(
  "InlineEdit: click, type, Enter saves; Escape and blur",
  withPage("/components/inline-edit", async (page) => {
    const main = page.getByRole("main");
    const open = main.getByRole("button", { name: /^Order name/ }).first();
    await open.scrollIntoViewIfNeeded();
    await open.click();
    const field = main.getByRole("textbox", { name: "Order name" }).first();
    await field.waitFor();
    assert.equal(
      await field.evaluate((el) => document.activeElement === el),
      true,
    );
    // The text is selected, so typing replaces it.
    await page.keyboard.type("Pallet 7");
    await page.keyboard.press("Enter");
    const back = main.getByRole("button", { name: /^Order name: Pallet 7/ });
    await back.waitFor();
    assert.equal(
      await back.evaluate((el) => document.activeElement === el),
      true,
      "focus goes back to the text",
    );
    // Escape puts the old text back.
    await back.click();
    await page.keyboard.type("nothing");
    await page.keyboard.press("Escape");
    await main.getByRole("button", { name: /^Order name: Pallet 7/ }).waitFor();
    // Leaving the field saves it.
    await main.getByRole("button", { name: /^Order name: Pallet 7/ }).click();
    await page.keyboard.type("Blur saved");
    await main.getByRole("heading", { level: 1 }).click();
    await main
      .getByRole("button", { name: /^Order name: Blur saved/ })
      .waitFor();
    // The price is shown formatted, and edited raw.
    await main.getByRole("button", { name: /Price: Rp 1\.250\.000/ }).waitFor();
    // Empty: the placeholder is the button.
    await main.getByRole("button", { name: /Add a note/ }).waitFor();
  }),
);

test(
  "InlineEdit: a refusing server keeps the field open with the message",
  withPage("/components/inline-edit", async (page) => {
    const main = page.getByRole("main");
    const open = main.getByRole("button", { name: /^Supplier/ }).first();
    await open.scrollIntoViewIfNeeded();
    await open.click();
    await page.keyboard.type("Xenon");
    await page.keyboard.press("Enter");
    const alert = main
      .getByRole("alert")
      .filter({ hasText: "does not accept" });
    await alert.waitFor();
    const field = main.getByRole("textbox", { name: "Supplier" });
    assert.equal(await field.getAttribute("aria-invalid"), "true");
    // Required: an empty text is refused before the server is asked.
    await field.fill("");
    await page.keyboard.press("Enter");
    await main.getByRole("alert").filter({ hasText: "required" }).waitFor();
    // Cancel with the button.
    const actions = field.locator("xpath=..");
    await actions.getByRole("button", { name: "Cancel" }).click();
    await main
      .getByRole("button", { name: /^Supplier: PT Maju Jaya/ })
      .waitFor();
    // A good text goes through.
    await main.getByRole("button", { name: /^Supplier/ }).click();
    await page.keyboard.type("PT Baru");
    await main
      .getByRole("textbox", { name: "Supplier" })
      .locator("xpath=..")
      .getByRole("button", { name: "Save" })
      .click();
    await main.getByRole("button", { name: /^Supplier: PT Baru/ }).waitFor();
  }),
);

test(
  "Barcode: an image with a name, and the text under the bars",
  withPage("/components/barcode", async (page) => {
    const main = page.getByRole("main");
    const bars = main.getByRole("img", { name: "Barcode: INV-2026-0042" });
    await bars.scrollIntoViewIfNeeded();
    assert.ok((await bars.locator("path").getAttribute("d")).length > 100);
    await main.getByText("8 991234 567890", { exact: true }).waitFor();
    // The bars have width: the SVG is drawn, not empty.
    const box = await bars.boundingBox();
    assert.ok(box.width > 100 && box.height > 20);
  }),
);

test(
  "SignaturePad: draw, get an image, clear; type a name",
  withPage("/components/signature-pad", async (page) => {
    const main = page.getByRole("main");
    const pad = main.getByRole("img", { name: "Delivery signature" });
    await pad.scrollIntoViewIfNeeded();
    const clear = main.getByRole("button", { name: "Clear" }).first();
    assert.equal(await clear.isDisabled(), true, "nothing to clear yet");
    const box = await pad.boundingBox();
    await page.mouse.move(box.x + 30, box.y + 60);
    await page.mouse.down();
    for (let i = 1; i <= 12; i++) {
      await page.mouse.move(box.x + 30 + i * 12, box.y + 60 + Math.sin(i) * 25);
    }
    await page.mouse.up();
    const img = main.getByRole("img", { name: "The signature as an image" });
    await img.waitFor();
    const src = await img.getAttribute("src");
    assert.match(src, /^data:image\/png;base64,/);
    // Dark ink on a transparent background: the image has pixels of both.
    const kinds = await page.evaluate(async (url) => {
      const im = new Image();
      im.src = url;
      await im.decode();
      const c = document.createElement("canvas");
      c.width = im.width;
      c.height = im.height;
      const x = c.getContext("2d");
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      let ink = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) clear++;
        else if (d[i] < 80 && d[i + 3] > 200) ink++;
      }
      return { clear, ink };
    }, src);
    assert.ok(kinds.clear > 0 && kinds.ink > 50, JSON.stringify(kinds));
    await clear.click();
    await main.getByText("Nothing signed yet.").waitFor();
    assert.equal(await clear.isDisabled(), true);
  }),
);

test(
  "SignaturePad: a typed name goes into the hidden input of the form",
  withPage("/components/signature-pad", async (page) => {
    const main = page.getByRole("main");
    const typed = main.getByRole("textbox", { name: "Or type your name" });
    await typed.scrollIntoViewIfNeeded();
    await typed.fill("Anna Wijaya");
    const hidden = main.locator("input[type=hidden][name=signature]");
    await page.waitForFunction(() =>
      document
        .querySelector("input[type=hidden][name=signature]")
        ?.value.startsWith("data:image/png"),
    );
    assert.ok((await hidden.inputValue()).length > 500);
    await typed.fill("");
    await page.waitForFunction(
      () =>
        document.querySelector("input[type=hidden][name=signature]")?.value ===
        "",
    );
  }),
);

test(
  "TreeSelect: opens on the chosen branch, chooses with the keyboard, Escape",
  withPage("/components/tree-select", async (page) => {
    const main = page.getByRole("main");
    const field = main.getByRole("combobox", { name: "Parent account" });
    await field.scrollIntoViewIfNeeded();
    assert.match(await field.innerText(), /Bank BCA/);
    await field.click();
    const tree = main.getByRole("tree");
    await tree.waitFor();
    // The branch of the chosen node is open already.
    await tree.getByRole("treeitem", { name: /Bank BCA/ }).waitFor();
    assert.equal(await field.getAttribute("aria-expanded"), "true");
    // The focus is in the tree; Escape closes it and gives it back.
    await page.keyboard.press("Escape");
    await tree.waitFor({ state: "detached" });
    assert.equal(
      await field.evaluate((el) => document.activeElement === el),
      true,
    );
    // Open with the keyboard, choose another leaf with Enter.
    await page.keyboard.press("Enter");
    await main.getByRole("tree").waitFor();
    await main.getByRole("treeitem", { name: /Bank Mandiri/ }).click();
    await main.getByRole("tree").waitFor({ state: "detached" });
    assert.match(await field.innerText(), /Bank Mandiri/);
    // Clear.
    await main.getByRole("button", { name: "Clear selection" }).first().click();
    assert.match(await field.innerText(), /Select/);
  }),
);

test(
  "TreeSelect onlyLeaves: a branch opens and does not close the panel",
  withPage("/components/tree-select", async (page) => {
    const main = page.getByRole("main");
    const field = main.getByRole("combobox", { name: /Post to/ });
    await field.scrollIntoViewIfNeeded();
    await field.click();
    await main
      .getByRole("treeitem", { name: /^Assets/ })
      .first()
      .click();
    // Still open, and the branch below is shown.
    await main.getByRole("treeitem", { name: /Cash and bank/ }).click();
    await main.getByRole("treeitem", { name: /Bank BCA/ }).click();
    await main.getByRole("tree").waitFor({ state: "detached" });
    // showPath writes the whole way.
    assert.match(
      await field.innerText(),
      /Assets \/ Cash and bank \/ Bank BCA/,
    );
    assert.equal(
      await main
        .locator("input[type=hidden][name=account]")
        .first()
        .inputValue(),
      "bca",
    );
  }),
);

test(
  "Tour: lights an element, moves with Next and Back, Escape ends it",
  withPage("/components/tour", async (page) => {
    const main = page.getByRole("main");
    const start = main.getByRole("button", { name: "Start the tour" });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    const dialog = page.getByRole("dialog", { name: "Welcome to orders" });
    await dialog.waitFor();
    assert.equal(
      await dialog.evaluate((el) => document.activeElement === el),
      true,
      "the focus is on the panel",
    );
    await dialog.getByText("Step 1 of 4").waitFor();
    // The first step has no target: it is in the middle of the screen.
    const mid = await dialog.boundingBox();
    const vp = page.viewportSize();
    assert.ok(Math.abs(mid.x + mid.width / 2 - vp.width / 2) < 30);
    await dialog.getByRole("button", { name: "Next" }).click();
    const second = page.getByRole("dialog", { name: "Create an order" });
    await second.waitFor();
    // It sits next to the lit button and not on top of it.
    const target = await main.locator("#tour-new").boundingBox();
    const box = await second.boundingBox();
    const overlaps =
      box.x < target.x + target.width &&
      box.x + box.width > target.x &&
      box.y < target.y + target.height &&
      box.y + box.height > target.y;
    assert.equal(overlaps, false, "the panel does not cover the target");
    // Back, then on to the end.
    await second.getByRole("button", { name: "Back" }).click();
    await page.getByRole("dialog", { name: "Welcome to orders" }).waitFor();
    for (const title of ["Create an order", "Find an order", "Status"]) {
      await page
        .getByRole("dialog", { name: /./ })
        .getByRole("button", { name: "Next" })
        .or(page.getByRole("button", { name: "Done" }))
        .click();
      await page.getByRole("dialog", { name: title }).waitFor();
    }
    // Tab stays inside the panel.
    const last = page.getByRole("dialog", { name: "Status" });
    for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
    assert.equal(
      await last.evaluate((el) => el.contains(document.activeElement)),
      true,
    );
    await page.keyboard.press("Escape");
    await last.waitFor({ state: "detached" });
    assert.equal(
      await start.evaluate((el) => document.activeElement === el),
      true,
      "the focus goes back to the button that started it",
    );
  }),
);

test(
  "Tour: Done ends it and calls onFinish",
  withPage("/components/tour", async (page) => {
    const main = page.getByRole("main");
    const start = main.getByRole("button", { name: "Start the tour" });
    await start.scrollIntoViewIfNeeded();
    await start.click();
    await page.getByRole("dialog").waitFor();
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: "Next" }).click();
    }
    await page.getByRole("button", { name: "Done" }).click();
    await main.getByText("You finished the tour.").waitFor();
    assert.equal(await page.getByRole("dialog").count(), 0);
  }),
);

test(
  "Scheduler: month, week and day, clicks on events and empty places",
  withPage("/components/scheduler", async (page) => {
    const main = page.getByRole("main");
    const section = main.locator("section[aria-label='Click log']");
    await section.scrollIntoViewIfNeeded();
    // The month shows the name of the month and a day cell for each day.
    const title = new Intl.DateTimeFormat("en", {
      month: "long",
      year: "numeric",
    }).format(new Date());
    await section.getByText(title, { exact: true }).waitFor();
    assert.ok((await section.getByRole("gridcell").count()) >= 28);
    // An event reports itself.
    await section
      .getByRole("button", { name: /^Morning shift/ })
      .first()
      .click();
    await main.getByText("Event: Morning shift").waitFor();
    // An empty day reports its date.
    await section
      .getByRole("button", { name: /\d{4}$/ })
      .first()
      .click();
    await main.getByText(/^Empty place:/).waitFor();
    // Next month, and back with Today.
    await section.getByRole("button", { name: "Next" }).click();
    assert.equal(await section.getByText(title, { exact: true }).count(), 0);
    await section.getByRole("button", { name: "Today" }).click();
    await section.getByText(title, { exact: true }).waitFor();
    // The week: events sit in a time grid, and an overlap shares the width.
    await section.getByRole("button", { name: "Week", exact: true }).click();
    assert.equal(
      await section
        .getByRole("button", { name: "Week", exact: true })
        .getAttribute("aria-pressed"),
      "true",
    );
    const a = await section
      .getByRole("button", { name: /^Machine check/ })
      .boundingBox();
    const b = await section
      .getByRole("button", { name: /^Supplier call/ })
      .boundingBox();
    assert.ok(a && b);
    assert.ok(
      Math.abs(a.x - b.x) > 5 || a.x + a.width <= b.x + 1,
      "side by side",
    );
    // A click on an empty place in the day column gives a date with a time.
    const col = section
      .getByRole("gridcell")
      .filter({ has: page.locator("button") })
      .first();
    const box = await col.boundingBox();
    await page.mouse.click(box.x + 3, box.y + 3 * 16 * 2.2);
    await main.getByText(/Empty place:/).waitFor();
    // The day number opens that day.
    await section.getByRole("button", { name: "Day", exact: true }).click();
    assert.equal(await section.getByRole("columnheader").count(), 1);
  }),
);

test(
  "Scheduler: the form adds, changes and deletes events",
  withPage("/components/scheduler", async (page) => {
    const main = page.getByRole("main");
    const section = main.locator("section[aria-label='Production plan']");
    await section.scrollIntoViewIfNeeded();
    const dialog = page.getByRole("dialog");
    // A press on the empty part of a day opens the form, starting at 9:00.
    const cell = section.getByRole("gridcell").nth(9);
    const box = await cell.boundingBox();
    await page.mouse.click(box.x + box.width - 8, box.y + box.height - 8);
    await dialog.waitFor();
    assert.match(
      await dialog.getByRole("group", { name: "Starts" }).innerText(),
      /09:00/,
    );
    // Save with nothing typed: the title is asked for and nothing is added.
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.getByText("Required").waitFor();
    assert.equal(await dialog.count(), 1);
    // Enter saves; the event is in the calendar.
    await dialog.getByLabel("Title").fill("Team meeting");
    await dialog.getByLabel("Notes").fill("bring a laptop");
    await dialog.getByLabel("Title").press("Enter");
    await dialog.waitFor({ state: "detached" });
    const event = section.getByRole("button", { name: /^Team meeting/ });
    assert.equal(await event.count(), 1);
    // It opens again with what was saved, and a change replaces it.
    await event.click();
    await dialog.waitFor();
    assert.equal(await dialog.getByLabel("Title").inputValue(), "Team meeting");
    assert.equal(
      await dialog.getByLabel("Notes").inputValue(),
      "bring a laptop",
    );
    await dialog.getByLabel("Title").fill("Team meeting 2");
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.waitFor({ state: "detached" });
    assert.equal(
      await section.getByRole("button", { name: /^Team meeting,/ }).count(),
      0,
    );
    // Delete removes it.
    await section.getByRole("button", { name: /^Team meeting 2/ }).click();
    await dialog.waitFor();
    await dialog.getByRole("button", { name: "Delete" }).click();
    await dialog.waitFor({ state: "detached" });
    assert.equal(
      await section.getByRole("button", { name: /^Team meeting/ }).count(),
      0,
    );
    // The New button is the keyboard way in, and Escape closes without saving.
    await section.getByRole("button", { name: "New" }).click();
    await dialog.waitFor();
    await dialog.getByLabel("Title").fill("Never saved");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    assert.equal(await page.getByText("Never saved").count(), 0);
  }),
);

test(
  "Scheduler: own fields, a check of your own, and your own form",
  withPage("/components/scheduler", async (page) => {
    const main = page.getByRole("main");
    const dialog = page.getByRole("dialog");
    const section = main.locator(
      "section[aria-label='Plan with your own fields']",
    );
    await section.scrollIntoViewIfNeeded();
    await section.getByRole("button", { name: "New" }).click();
    await dialog.waitFor();
    // Own fields are in the form, in the order given.
    for (const name of ["Line", "Crew", "Urgent"])
      await dialog.getByLabel(name).waitFor();
    await dialog.getByLabel("Title").fill("Night run");
    // A required field of your own.
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.getByText("Required").waitFor();
    await dialog.getByLabel("Line").selectOption("b");
    // validate() puts its message in the form and keeps it open.
    await dialog.getByLabel("Urgent").check();
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.getByText("Say why it is urgent in the notes.").waitFor();
    await dialog.getByLabel("Notes").fill("customer waits");
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.waitFor({ state: "detached" });
    await section
      .getByRole("button", { name: /Night run/ })
      .first()
      .waitFor();

    // Your own form: the Scheduler keeps Save and the date check.
    const leave = main.locator("section[aria-label='Leave']");
    await leave.scrollIntoViewIfNeeded();
    await leave.getByRole("button", { name: "New" }).click();
    await dialog.waitFor();
    await dialog.getByText("New leave").waitFor();
    assert.equal(await dialog.getByLabel("Title").count(), 0);
    await dialog.getByLabel("Who").selectOption("Budi");
    await dialog.getByRole("button", { name: "Save" }).click();
    await dialog.waitFor({ state: "detached" });
    await leave
      .getByRole("button", { name: /Budi on leave/ })
      .first()
      .waitFor();
  }),
);

test(
  "Scheduler on a phone: no sideways scroll, events are dots you can press, the hours stay",
  withPage(
    "/components/scheduler",
    async (page) => {
      const main = page.getByRole("main");
      const section = main.locator("section[aria-label='Production plan']");
      await section.scrollIntoViewIfNeeded();
      const fits = () =>
        page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        );
      assert.ok(await fits(), "the page does not scroll sideways");
      // In the month an event is a small dot with its words hidden.
      const dot = section.getByRole("button", { name: /^Restock/ }).first();
      const box = await dot.boundingBox();
      assert.ok(box.width <= 12 && box.height <= 12, "a dot, not a bar");
      assert.equal(await dot.innerText(), "");
      // Pressing a dot still opens the form of that event.
      await dot.click();
      await page.getByRole("dialog").waitFor();
      assert.equal(await page.getByLabel("Title").inputValue(), "Restock");
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "detached" });
      // The title has its own row, under the bar.
      const bar = await section
        .getByRole("button", { name: "Today" })
        .boundingBox();
      const head = await section.getByRole("heading").boundingBox();
      assert.ok(head.y > bar.y + bar.height - 1, "title under the buttons");
      assert.ok(head.height < 30, "one line");
      // The week scrolls sideways inside itself, and the hours stay in view.
      await section.getByRole("button", { name: "Week", exact: true }).click();
      assert.ok(await fits(), "the week does not widen the page");
      const scroller = section.locator(".ui-scroll");
      await scroller.evaluate((el) => {
        el.scrollLeft = 200;
      });
      const hour = section.getByText("10", { exact: true }).first();
      const left = await hour.boundingBox();
      const frame = await scroller.boundingBox();
      assert.ok(
        left.x >= frame.x - 1 && left.x < frame.x + 60,
        "hours stay at the left",
      );
    },
    { viewport: { width: 390, height: 844 } },
  ),
);
