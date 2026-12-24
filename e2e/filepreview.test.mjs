// FilePreview: each kind of file, zoom, sheets, files that cannot be shown, the
// dialog and a phone. Run with `npm run test:e2e`.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { launch, openPage, overflowX, startDocs, warmUp } from "./harness.mjs";
import { zip } from "../src/components/DataTable/xlsx.js";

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

const ROUTE = "/components/file-preview";
const enc = new TextEncoder();
const file = (name, text) => ({ name, data: enc.encode(text) });

// A workbook of two sheets, written here (the docs write one sheet only).
const NS = `xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`;
const twoSheets = Buffer.from(
  zip([
    file(
      "xl/workbook.xml",
      `<workbook ${NS}><sheets><sheet name="Stock" sheetId="1" r:id="rId1"/><sheet name="Prices" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    ),
    file(
      "xl/_rels/workbook.xml.rels",
      `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="worksheets/sheet2.xml"/></Relationships>`,
    ),
    file(
      "xl/worksheets/sheet1.xml",
      `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Item</t></is></c><c r="B1" t="inlineStr"><is><t>Qty</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Paper</t></is></c><c r="B2"><v>12</v></c></row></sheetData></worksheet>`,
    ),
    file(
      "xl/worksheets/sheet2.xml",
      `<worksheet ${NS}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Item</t></is></c><c r="B1" t="inlineStr"><is><t>Price</t></is></c></row><row r="2"><c r="A2" t="inlineStr"><is><t>Paper</t></is></c><c r="B2"><v>4.5</v></c></row></sheetData></worksheet>`,
    ),
  ]),
);

const preview = (page, name) =>
  page.getByRole("main").getByRole("group", { name }).first();

const choose = async (page, label) => {
  await page
    .getByRole("main")
    .getByRole("radio", { name: label })
    .first()
    .check();
};

test(
  "FilePreview: Word shows headings, bold text, a list and a table",
  withPage(ROUTE, async (page) => {
    const box = preview(page, "purchase-agreement.docx");
    await box
      .getByRole("heading", { name: "Purchase agreement", level: 1 })
      .waitFor();
    assert.equal(
      await box.locator("strong", { hasText: "office paper" }).count(),
      1,
    );
    assert.equal(await box.locator("em", { hasText: "three" }).count(), 1);
    assert.equal(await box.getByRole("listitem").count(), 2);
    assert.equal(await box.getByRole("cell", { name: "$48.00" }).count(), 1);
  }),
);

test(
  "FilePreview: Excel and CSV show a table with the first row as the header",
  withPage(ROUTE, async (page) => {
    await choose(page, "Excel");
    const xlsx = preview(page, "orders.xlsx");
    await xlsx.getByRole("columnheader", { name: "Customer" }).waitFor();
    assert.ok((await xlsx.getByRole("row").count()) > 20);
    // Numbers sit at the end of the cell.
    const amount = xlsx.getByRole("cell").nth(3);
    assert.equal(
      await amount.evaluate((e) => getComputedStyle(e).textAlign),
      "right",
    );
    await choose(page, "CSV");
    const csv = preview(page, "orders.csv");
    await csv.getByRole("columnheader", { name: "Invoice" }).waitFor();
    await csv.getByRole("cell", { name: "Anna Wijaya" }).first().waitFor();
  }),
);

test(
  "FilePreview: JSON is shown formatted and text as it is",
  withPage(ROUTE, async (page) => {
    await choose(page, "JSON");
    const json = preview(page, "order.json");
    await json.getByText('"order": "SO-1042"').waitFor();
    assert.ok(
      (await json.locator("pre").innerText()).includes('\n  "customer": {'),
    );
    await choose(page, "Text");
    await preview(page, "receiving-checklist.txt")
      .getByText("Check the seals.")
      .waitFor();
  }),
);

test(
  "FilePreview: a picture can be zoomed and the zoom goes back",
  withPage(ROUTE, async (page) => {
    await choose(page, "Image");
    const box = preview(page, "warehouse-layout.svg");
    const img = box.getByRole("img", { name: "warehouse-layout.svg" });
    await img.waitFor();
    const reset = box.getByRole("button", { name: "Reset zoom" });
    assert.equal(await reset.isDisabled(), true);
    const fit = (await img.boundingBox()).width;
    await box.getByRole("button", { name: "Zoom in" }).click();
    await box.getByRole("button", { name: "Zoom in" }).click();
    await box
      .getByRole("button", { name: "Reset zoom" })
      .getByText("150%")
      .waitFor();
    assert.ok((await img.boundingBox()).width > fit);
    await reset.click();
    await box
      .getByRole("button", { name: "Reset zoom" })
      .getByText("100%")
      .waitFor();
    assert.equal(await reset.isDisabled(), true);
  }),
);

test(
  "FilePreview: a PDF is framed when the browser has a viewer, and says so when it has none",
  withPage(ROUTE, async (page) => {
    await choose(page, "PDF");
    const box = preview(page, "delivery-note.pdf");
    const viewer = await page.evaluate(() => navigator.pdfViewerEnabled);
    if (viewer === false) {
      await box.getByText("This browser cannot show a PDF here.").waitFor();
      // The toolbar has a Download link too: the one in the note is the last.
      const link = box.getByRole("link", { name: "Download" }).last();
      assert.equal(await link.getAttribute("download"), "delivery-note.pdf");
    } else {
      await box.locator('iframe[title="delivery-note.pdf"]').waitFor();
    }
  }),
);

test(
  "FilePreview: your own file, several sheets as tabs, and files that cannot be shown",
  withPage(`${ROUTE}`, async (page) => {
    const main = page.getByRole("main");
    const input = main.locator('input[type="file"]').first();
    await input.setInputFiles({
      name: "stock.xlsx",
      mimeType: "application/octet-stream",
      buffer: twoSheets,
    });
    const box = preview(page, "stock.xlsx");
    await box.getByRole("tab", { name: "Stock" }).waitFor();
    await box.getByRole("cell", { name: "Paper" }).waitFor();
    await box.getByRole("tab", { name: "Prices" }).click();
    await box.getByRole("columnheader", { name: "Price" }).waitFor();
    await box.getByRole("cell", { name: "4.5" }).waitFor();

    // A kind it does not know: a note and a Download link, not an empty box.
    await input.setInputFiles({
      name: "backup.zip",
      mimeType: "application/zip",
      buffer: Buffer.from("PK"),
    });
    const other = preview(page, "backup.zip");
    await other
      .getByText("There is no preview for this kind of file.")
      .waitFor();
    await other.getByRole("link", { name: "Download" }).last().waitFor();

    // A file that says it is Excel and is not: the failure is shown.
    await input.setInputFiles({
      name: "broken.xlsx",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("this is not a zip file at all, no it is not"),
    });
    await preview(page, "broken.xlsx")
      .getByText("The file could not be shown.")
      .waitFor();
  }),
);

test(
  "FilePreview: in a dialog, opens from a button and closes with Escape",
  withPage(ROUTE, async (page) => {
    await page
      .getByRole("main")
      .getByRole("button", { name: "Purchase agreement" })
      .click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByRole("heading", { name: "Purchase agreement", level: 1 })
      .waitFor();
    await dialog.getByRole("link", { name: "Download" }).waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
  }),
);

test(
  "FilePreview on a phone: the box stays inside the screen for a wide table and a document",
  withPage(
    ROUTE,
    async (page) => {
      for (const [label, name] of [
        ["Excel", "orders.xlsx"],
        ["Word", "purchase-agreement.docx"],
        ["Image", "warehouse-layout.svg"],
      ]) {
        await choose(page, label);
        const box = preview(page, name);
        await box.waitFor();
        await page.waitForTimeout(150);
        const { width } = await box.boundingBox();
        assert.ok(width <= 390, `${label}: ${width} wide`);
        assert.equal(
          await overflowX(page),
          0,
          `${label}: the page scrolls sideways`,
        );
      }
    },
    { viewport: { width: 390, height: 844 }, hasTouch: true },
  ),
);
