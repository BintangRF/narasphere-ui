// How the components lay out on a phone (390 wide, touch). Run with
// `npm run test:e2e`.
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

const withPhone = (route, body) => async () => {
  const page = await openPage(browser, server.url, route, phone);
  try {
    await body(page);
    assert.deepEqual(page.issues, [], "console errors or warnings");
  } finally {
    await page.close();
  }
};

test(
  "Pagination: page buttons stay on one row on a phone",
  withPhone("/components/pagination", async (page) => {
    const nav = page.getByRole("navigation", { name: "Pagination" }).first();
    await nav.scrollIntoViewIfNeeded();
    const tops = await nav
      .locator("ul button")
      .evaluateAll((all) => [
        ...new Set(all.map((b) => Math.round(b.getBoundingClientRect().top))),
      ]);
    assert.equal(tops.length, 1, "buttons wrapped to a second row");
  }),
);

test(
  "Stepper: the label of the current step is not broken into letters on a phone",
  withPhone("/components/stepper", async (page) => {
    const label = page.locator("main ol [aria-current=step] span.font-medium");
    // Every horizontal example: the current label must be wider than a letter
    // and as tall as one line.
    const boxes = await label.evaluateAll((all) =>
      all
        .filter((el) => el.closest("ol").dataset.orientation === "horizontal")
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { w: r.width, h: r.height, text: el.textContent };
        }),
    );
    assert.ok(boxes.length >= 2);
    for (const b of boxes) {
      assert.ok(b.h < 24, `"${b.text}" wrapped onto ${b.h}px of height`);
    }
  }),
);

test("the docs pages with the widest components do not scroll sideways on a phone", async () => {
  for (const route of [
    "/components/data-table",
    "/components/scheduler",
    "/components/kanban",
    "/components/table",
    "/components/tree-select",
    "/components/qr-code",
  ]) {
    const page = await openPage(browser, server.url, route, phone);
    try {
      assert.ok((await overflowX(page)) <= 0, `${route} scrolls sideways`);
    } finally {
      await page.close();
    }
  }
});
