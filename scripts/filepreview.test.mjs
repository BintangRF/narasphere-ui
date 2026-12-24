import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { parseXml, textOf, find } from "../src/components/FilePreview/xml.js";
import { unzip } from "../src/components/FilePreview/zip.js";
import {
  kindOf,
  extensionOf,
  nameFromPath,
} from "../src/components/FilePreview/kinds.js";
import {
  readXlsx,
  readCsv,
  columnIndex,
  serialToDate,
  MAX_ROWS,
} from "../src/components/FilePreview/sheets.js";
import { readDocx } from "../src/components/FilePreview/docx.js";
import { zip, toXlsx } from "../src/components/DataTable/xlsx.js";
import { formatBytes } from "../src/lib/bytes.js";

const enc = new TextEncoder();
const file = (name, text) => ({ name, data: enc.encode(text) });

test("parseXml: attributes, entities, CDATA, self-closing and comments", () => {
  const root = parseXml(
    `<?xml version="1.0"?><!-- c --><a x="1" y='2&amp;3'><b/><c>a &lt; b &#65;<![CDATA[<raw>]]></c></a>`,
  );
  assert.equal(root.name, "a");
  assert.deepEqual(root.attrs, { x: "1", y: "2&3" });
  assert.equal(textOf(find(root, "c")[0]), "a < b A<raw>");
  assert.equal(find(root, "b").length, 1);
});

test("kindOf trusts the type, then the extension", () => {
  assert.equal(kindOf({ type: "image/png" }), "image");
  assert.equal(kindOf({ type: "application/pdf" }), "pdf");
  assert.equal(kindOf({ type: "", name: "Report.PDF" }), "pdf");
  assert.equal(
    kindOf({ type: "application/octet-stream", name: "a.xlsx" }),
    "xlsx",
  );
  assert.equal(kindOf({ name: "https://x.io/a/b.docx?v=2" }), "docx");
  assert.equal(kindOf({ type: "text/html", name: "a.html" }), "text");
  assert.equal(kindOf({ type: "application/zip", name: "a.zip" }), "other");
  assert.equal(kindOf({}), "other");
  assert.equal(extensionOf("a.b/c"), "");
  assert.equal(
    nameFromPath("https://x.io/files/My%20File.pdf?x=1"),
    "My File.pdf",
  );
  assert.equal(formatBytes(1536), "1.5 KB");
});

test("unzip reads stored and deflated entries, and says when it is not a ZIP", async () => {
  const stored = unzip(zip([file("a.txt", "hello"), file("b/c.txt", "world")]));
  assert.deepEqual(stored.names, ["a.txt", "b/c.txt"]);
  assert.equal(await stored.readText("b/c.txt"), "world");
  assert.equal(await stored.read("none"), null);
  assert.throws(
    () => unzip(enc.encode("not a zip file at all, really")),
    /not a ZIP/,
  );

  // An entry that is deflated: take the stored one and change how it is packed.
  const raw = enc.encode("deflate me ".repeat(50));
  const packed = deflateRawSync(raw);
  const bytes = zip([{ name: "d.txt", data: packed }]);
  const v = new DataView(bytes.buffer);
  v.setUint16(8, 8, true); // local header: deflate
  const central = v.getUint32(bytes.length - 22 + 16, true);
  v.setUint16(central + 10, 8, true);
  const out = unzip(bytes);
  assert.equal(await out.readText("d.txt"), "deflate me ".repeat(50));
});

test("readXlsx reads back what toXlsx writes (text, numbers, dates, booleans)", async () => {
  const rows = [
    {
      name: "Ana & Co",
      qty: 3,
      price: 12.5,
      on: true,
      day: new Date("2026-12-23T00:00:00Z"),
    },
    { name: "Bo", qty: 0, price: null, on: false, day: null },
  ];
  const cols = ["name", "qty", "price", "on", "day"].map((key) => ({
    key,
    header: key,
    get: (r) => r[key],
  }));
  const { sheets } = await readXlsx(toXlsx(rows, cols));
  assert.equal(sheets.length, 1);
  const [head, a, b] = sheets[0].rows;
  assert.deepEqual(head, ["name", "qty", "price", "on", "day"]);
  assert.equal(a[0], "Ana & Co");
  assert.equal(a[1], "3");
  assert.equal(a[2], "12.5");
  assert.equal(a[3], "TRUE");
  assert.equal(a[4], "2026-12-23");
  assert.equal(b[3], "FALSE");
  assert.equal(b[2], "");
});

test("readXlsx: shared strings, several sheets, sparse cells, inline text, a custom date format", async () => {
  const ns = `xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`;
  const book = zip([
    file(
      "xl/workbook.xml",
      `<workbook ${ns}><sheets><sheet name="First" sheetId="1" r:id="rId1"/><sheet name="Second" sheetId="2" r:id="rId2"/></sheets></workbook>`,
    ),
    file(
      "xl/_rels/workbook.xml.rels",
      `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>`,
    ),
    file(
      "xl/sharedStrings.xml",
      `<sst ${ns}><si><t>Hello</t></si><si><r><t>Rich </t></r><r><t>text</t></r></si></sst>`,
    ),
    file(
      "xl/styles.xml",
      `<styleSheet ${ns}><numFmts><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><cellXfs><xf numFmtId="0"/><xf numFmtId="164"/><xf numFmtId="14"/></cellXfs></styleSheet>`,
    ),
    file(
      "xl/worksheets/sheet1.xml",
      `<worksheet ${ns}><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="3"><c r="B3" s="1"><v>46013</v></c><c r="C3" s="2"><v>46013.5</v></c><c r="D3"><f>1+1</f><v>2</v></c></row></sheetData></worksheet>`,
    ),
    file(
      "xl/worksheets/sheet2.xml",
      `<worksheet ${ns}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Inline</t></is></c></row></sheetData></worksheet>`,
    ),
  ]);
  const { sheets } = await readXlsx(book);
  assert.deepEqual(
    sheets.map((s) => s.name),
    ["First", "Second"],
  );
  assert.deepEqual(sheets[0].rows[0], ["Hello", "", "Rich text"]);
  assert.deepEqual(sheets[0].rows[1], []);
  assert.deepEqual(sheets[0].rows[2], [
    "",
    "2025-12-22",
    "2025-12-22 12:00",
    "2",
  ]);
  assert.deepEqual(sheets[1].rows, [["Inline"]]);
  await assert.rejects(readXlsx(zip([file("x.txt", "x")])), /not an Excel/);
});

test("readXlsx stops at the row limit", async () => {
  const ns = `xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`;
  const many = Array.from(
    { length: MAX_ROWS + 5 },
    (_, i) => `<row r="${i + 1}"><c r="A${i + 1}"><v>${i}</v></c></row>`,
  ).join("");
  const book = zip([
    file(
      "xl/workbook.xml",
      `<workbook ${ns}><sheets><sheet name="S" r:id="rId1"/></sheets></workbook>`,
    ),
    file(
      "xl/_rels/workbook.xml.rels",
      `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>`,
    ),
    file(
      "xl/worksheets/sheet1.xml",
      `<worksheet ${ns}><sheetData>${many}</sheetData></worksheet>`,
    ),
  ]);
  const [sheet] = (await readXlsx(book)).sheets;
  assert.equal(sheet.rows.length, MAX_ROWS);
  assert.equal(sheet.truncated, true);
});

test("columnIndex and serialToDate", () => {
  assert.equal(columnIndex("A"), 0);
  assert.equal(columnIndex("Z"), 25);
  assert.equal(columnIndex("AB"), 27);
  assert.equal(serialToDate(46013), "2025-12-22");
  assert.equal(serialToDate(25569), "1970-01-01");
});

test("readCsv: quotes, line breaks, a BOM, and the separator is found", () => {
  assert.deepEqual(readCsv('\uFEFFa,b\r\n"x, y","say ""hi"""\n\n1,2').rows, [
    ["a", "b"],
    ["x, y", 'say "hi"'],
    ["1", "2"],
  ]);
  assert.deepEqual(readCsv("a;b;c\n1;2;3").rows, [
    ["a", "b", "c"],
    ["1", "2", "3"],
  ]);
  assert.deepEqual(readCsv("a\tb\n1\t2").rows, [
    ["a", "b"],
    ["1", "2"],
  ]);
  assert.deepEqual(readCsv("").rows, []);
  const big = readCsv(
    Array.from({ length: MAX_ROWS + 10 }, (_, i) => `r${i}`).join("\n"),
  );
  assert.equal(big.rows.length, MAX_ROWS);
  assert.equal(big.truncated, true);
});

const W = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"`;

test("readDocx: headings, bold and italic, lists, links, tables and pictures", async () => {
  const png = Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const withPicture = zip([
    { name: "word/media/logo.png", data: png },
    file(
      "word/document.xml",
      `<w:document ${W}><w:body>
      <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Title here</w:t></w:r></w:p>
      <w:p><w:r><w:t xml:space="preserve">Plain </w:t></w:r><w:r><w:rPr><w:b/><w:i w:val="0"/></w:rPr><w:t>bold</w:t></w:r><w:r><w:br/><w:t>next</w:t></w:r></w:p>
      <w:p><w:pPr><w:numPr><w:ilvl w:val="1"/><w:numId w:val="2"/></w:numPr></w:pPr><w:r><w:t>item</w:t></w:r></w:p>
      <w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="3"/></w:numPr></w:pPr><w:r><w:t>bullet</w:t></w:r></w:p>
      <w:p><w:hyperlink r:id="rId1"><w:r><w:t>site</w:t></w:r></w:hyperlink><w:hyperlink r:id="rId2"><w:r><w:t>bad</w:t></w:r></w:hyperlink></w:p>
      <w:tbl><w:tr><w:tc><w:p><w:r><w:t>A1</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>B1</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
      <w:p><w:r><w:drawing><wp:inline><wp:docPr id="1" descr="A logo"/><a:graphic><a:graphicData><a:blip r:embed="rId9"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>
    </w:body></w:document>`,
    ),
    file(
      "word/styles.xml",
      `<w:styles ${W}><w:style w:styleId="Heading1"><w:name w:val="heading 1"/></w:style></w:styles>`,
    ),
    file(
      "word/numbering.xml",
      `<w:numbering ${W}>
      <w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl><w:lvl w:ilvl="1"><w:numFmt w:val="decimal"/></w:lvl></w:abstractNum>
      <w:num w:numId="2"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="3"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
    ),
    file(
      "word/_rels/document.xml.rels",
      `<Relationships><Relationship Id="rId1" Target="https://example.com" TargetMode="External"/><Relationship Id="rId2" Target="javascript:alert(1)" TargetMode="External"/><Relationship Id="rId9" Target="media/logo.png"/></Relationships>`,
    ),
  ]);
  const { blocks, images } = await readDocx(withPicture);
  assert.equal(blocks.length, 7);
  assert.equal(blocks[0].level, 1);
  assert.equal(blocks[0].runs[0].text, "Title here");
  const runs = blocks[1].runs;
  assert.equal(runs[0].text, "Plain ");
  assert.equal(runs[1].bold, true);
  assert.equal(runs[1].italic, false);
  assert.deepEqual(runs[2], { br: true });
  assert.equal(runs[3].text, "next");
  assert.deepEqual(blocks[2].list, { ordered: true, depth: 1 });
  assert.deepEqual(blocks[3].list, { ordered: false, depth: 0 });
  assert.equal(blocks[4].runs[0].href, "https://example.com");
  assert.equal(blocks[4].runs[1].href, undefined);
  assert.equal(blocks[5].type, "table");
  assert.equal(blocks[5].rows[0][1][0].runs[0].text, "B1");
  const image = blocks[6].runs[0];
  assert.equal(image.alt, "A logo");
  assert.deepEqual([...images[image.image].bytes], [...png]);
  assert.equal(images[image.image].type, "image/png");
  await assert.rejects(readDocx(zip([file("x.txt", "x")])), /not a Word/);
});
