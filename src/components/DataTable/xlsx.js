// An Excel file (.xlsx) written with no library: a ZIP of a few XML files,
// stored without compression. It is its own file on purpose: a table that does
// not export to Excel never loads it (an action of the table calls it). Tested in scripts/datatable.test.mjs.
import { fileValue } from "./core.js";

const encoder = new TextEncoder();

let table;
function crc32(bytes) {
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++)
    crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** A ZIP file of `files` ({ name, data }), each stored as it is. */
export function zip(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  // 1 January 2026, 00:00 (a fixed time makes the file the same every time).
  const time = 0;
  const date = ((2026 - 1980) << 9) | (1 << 5) | 1;
  for (const file of files) {
    const name = encoder.encode(file.name);
    const crc = crc32(file.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // names are UTF-8
    local.setUint16(8, 0, true); // stored
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, file.data.length, true);
    local.setUint32(22, file.data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), name, file.data);

    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(8, 0x0800, true);
    entry.setUint16(10, 0, true);
    entry.setUint16(12, time, true);
    entry.setUint16(14, date, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, file.data.length, true);
    entry.setUint32(24, file.data.length, true);
    entry.setUint16(28, name.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), name);
    offset += 30 + name.length + file.data.length;
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of all) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

// Characters XML cannot hold (most control characters) are dropped.
const bad = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;
const escape = (text) =>
  String(text)
    .replace(bad, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** A column letter: 0 is A, 25 is Z, 26 is AA. */
export function columnName(index) {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

/** Days since 1899-12-30, with the time as a fraction (Excel's date number). */
export const excelDate = (date) => date.getTime() / 86400000 + 25569;

// A sheet name has at most 31 characters, none of : \ / ? * [ ]
const sheetName = (name) =>
  String(name ?? "")
    .replace(/[:\\/?*[\]]/g, " ")
    .replace(/^'+|'+$/g, "")
    .trim()
    .slice(0, 31) || "Sheet1";

const MAX_ROWS = 1048575;

function cell(ref, value, style) {
  if (value === null) return style ? `<c r="${ref}" s="${style}"/>` : "";
  if (typeof value === "number")
    return Number.isFinite(value)
      ? `<c r="${ref}"${style ? ` s="${style}"` : ""}><v>${value}</v></c>`
      : "";
  if (typeof value === "boolean")
    return `<c r="${ref}" t="b"><v>${value ? 1 : 0}</v></c>`;
  if (value instanceof Date) {
    const midnight = value.getTime() % 86400000 === 0;
    return `<c r="${ref}" s="${midnight ? 2 : 3}"><v>${excelDate(value)}</v></c>`;
  }
  // Text is always text (a cell that starts with "=" is not a formula here).
  return `<c r="${ref}"${style ? ` s="${style}"` : ""} t="inlineStr"><is><t xml:space="preserve">${escape(value)}</t></is></c>`;
}

const xml = (body) =>
  `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${body}`;

/**
 * The bytes of an .xlsx file: a header row (bold, frozen) and one row for each
 * row of data. Numbers, booleans and dates stay numbers, booleans and dates.
 * `columns` are the table's columns (what DataTable gives); the column's
 * `exportValue(row)` is used when there is one.
 */
export function toXlsx(rows, columns, { sheet } = {}) {
  const list = rows.slice(0, MAX_ROWS);
  const widths = columns.map((c) =>
    String(typeof c.header === "string" ? c.header : c.key),
  );
  const head = columns
    .map((c, i) => cell(`${columnName(i)}1`, widths[i], 1))
    .join("");
  const lengths = widths.map((w) => w.length);
  const body = list
    .map((row, r) => {
      const cells = columns
        .map((c, i) => {
          const v = fileValue(c.exportValue ? c.exportValue(row) : c.get(row));
          const len =
            v instanceof Date ? 10 : v === null ? 0 : String(v).length;
          if (len > lengths[i]) lengths[i] = len;
          return cell(`${columnName(i)}${r + 2}`, v);
        })
        .join("");
      return `<row r="${r + 2}">${cells}</row>`;
    })
    .join("");
  const cols = lengths
    .map(
      (n, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(8, n + 2))}" customWidth="1"/>`,
    )
    .join("");
  const last = `${columnName(Math.max(columns.length, 1) - 1)}${list.length + 1}`;
  const data = (name, text) => ({ name, data: encoder.encode(xml(text)) });

  return zip([
    data(
      "[Content_Types].xml",
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    ),
    data(
      "_rels/.rels",
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    data(
      "xl/workbook.xml",
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${escape(sheetName(sheet))}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    ),
    data(
      "xl/_rels/workbook.xml.rels",
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ),
    data(
      "xl/styles.xml",
      // Styles: 0 plain, 1 bold (the header), 2 a date, 3 a date and time.
      `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd\\ hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ),
    data(
      "xl/worksheets/sheet1.xml",
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${last}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData><row r="1">${head}</row>${body}</sheetData></worksheet>`,
    ),
  ]);
}
