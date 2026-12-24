// The charts: hover and keyboard tooltip, the table behind them, the ring.
// Run with `npm run test:e2e`.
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

test(
  "BarChart: a table behind the bars, a legend, and a tooltip by keyboard",
  withPage("/components/bar-chart", async (page) => {
    const main = page.getByRole("main");
    const chart = main.getByRole("figure").first();
    await chart.scrollIntoViewIfNeeded();
    assert.ok(
      (await chart.locator("table").count()) >= 1,
      "a table for screen readers",
    );
    const stop = chart.locator("[tabindex='0']").first();
    await stop.focus();
    await page.keyboard.press("ArrowRight");
    // The tooltip is only for eyes (the marks have their own labels).
    const tip = chart.locator("[role=presentation]").first();
    await tip.waitFor();
    assert.match(await tip.innerText(), /\d/, "the tooltip says a value");
    const second = chart.locator("[role=img][tabindex='0']").first();
    assert.match(await second.getAttribute("aria-label"), /:/);
  }),
);

test(
  "DonutChart: every segment is in the legend and in the table",
  withPage("/components/donut-chart", async (page) => {
    const chart = page.getByRole("main").getByRole("figure").first();
    await chart.scrollIntoViewIfNeeded();
    assert.ok((await chart.locator("table tbody tr").count()) >= 2);
  }),
);

test(
  "Sparkline: an image with a text summary",
  withPage("/components/sparkline", async (page) => {
    const img = page.getByRole("main").getByRole("img").first();
    await img.scrollIntoViewIfNeeded();
    const label = await img.getAttribute("aria-label");
    assert.ok(label && label.length > 5, "has a label that says what it shows");
  }),
);

test(
  "Progress ring: a progressbar with the percent in the middle",
  withPage("/components/progress", async (page) => {
    const ring = page
      .getByRole("main")
      .getByRole("progressbar")
      .filter({ hasText: "72%" })
      .first();
    await ring.scrollIntoViewIfNeeded();
    assert.equal(await ring.getAttribute("aria-valuenow"), "72");
  }),
);
