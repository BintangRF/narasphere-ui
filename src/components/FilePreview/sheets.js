// Spreadsheets for the preview: the sheets of an .xlsx and the rows of a CSV,
// both as rows of text. Dates are written as dates, numbers as they are
// stored. Formulas show their last saved result.
import { unzip } from "./zip.js";
import { find, kid, kids, parseXml, textOf } from "./xml.js";

/** The most rows and columns a preview reads: the file may be far bigger. */
export const MAX_ROWS = 1000;
export const MAX_COLS = 50;

const BUILTIN_DATES = /* @__PURE__ */ new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 30, 36, 45, 46, 47, 50, 57,
]);

/** Column letters ("AB") as an index (27). */
export function columnIndex(letters) {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
  return n - 1;
}

/** A date serial of a spreadsheet as "2026-12-23" (with the time when it has one). */
export function serialToDate(serial) {
  const ms = Math.round((serial - 25569) * 86400000);
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(serial);
  const iso = d.toISOString();
  return serial % 1 === 0
    ? iso.slice(0, 10)
    : iso.slice(0, 16).replace("T", " ");
}

const isDateFormat = (code) =>
  /[ymdhs]/i.test(code.replace(/"[^"]*"|\[[^\]]*\]|\\.|_.|\*./g, ""));

/**
 * The sheets of an .xlsx file: `{ sheets: [{ name, rows, truncated }] }`.
 * `rows` are arrays of text.
 */
export async function readXlsx(buffer) {
  const zip = unzip(buffer);
  const workbook = await zip.readText("xl/workbook.xml");
  if (!workbook) throw new Error("This is not an Excel file");
  const rels = await zip.readText("xl/_rels/workbook.xml.rels");
  const target = {};
  if (rels)
    for (const r of find(parseXml(rels), "Relationship"))
      target[r.attrs.Id] = r.attrs.Target;

  const shared = [];
  const sst = await zip.readText("xl/sharedStrings.xml");
  if (sst)
    for (const si of find(parseXml(sst), "si")) {
      // Skip the phonetic runs (rPh): they are the reading, not the text.
      const parts = find(si, "t").filter((t) => !isInside(si, t, "rPh"));
      shared.push(parts.map(textOf).join(""));
    }

  // Which cell styles are dates.
  const dateStyle = [];
  const styles = await zip.readText("xl/styles.xml");
  if (styles) {
    const root = parseXml(styles);
    const custom = {};
    for (const f of find(root, "numFmt"))
      custom[f.attrs.numFmtId] = f.attrs.formatCode ?? "";
    const xfs = kid(root, "cellXfs");
    kids(xfs, "xf").forEach((xf, i) => {
      const id = xf.attrs.numFmtId;
      dateStyle[i] =
        custom[id] !== undefined
          ? isDateFormat(custom[id])
          : BUILTIN_DATES.has(+id);
    });
  }

  const sheets = [];
  for (const s of find(parseXml(workbook), "sheet")) {
    const to = target[s.attrs["r:id"]];
    if (!to) continue;
    const path = to.startsWith("/") ? to.slice(1) : `xl/${to}`;
    const xml = await zip.readText(path);
    if (!xml) continue;
    const rows = [];
    let truncated = false;
    const data = kid(parseXml(xml), "sheetData");
    let nextRow = 0;
    for (const row of kids(data, "row")) {
      const at = row.attrs.r ? +row.attrs.r - 1 : nextRow;
      nextRow = at + 1;
      if (at >= MAX_ROWS) {
        truncated = true;
        break;
      }
      const out = [];
      let nextCol = 0;
      for (const c of kids(row, "c")) {
        const ref = /^([A-Z]+)/i.exec(c.attrs.r ?? "");
        const col = ref ? columnIndex(ref[1]) : nextCol;
        nextCol = col + 1;
        if (col >= MAX_COLS) {
          truncated = true;
          continue;
        }
        out[col] = cellText(c, shared, dateStyle);
      }
      rows[at] = Array.from(out, (v) => v ?? "");
    }
    const list = Array.from(rows, (r) => r ?? []);
    // Empty rows at the end are not worth showing.
    while (list.length && list[list.length - 1].every((v) => v === ""))
      list.pop();
    sheets.push({
      name: s.attrs.name ?? `Sheet ${sheets.length + 1}`,
      rows: list,
      truncated,
    });
  }
  return { sheets };
}

function isInside(root, node, name) {
  const walk = (n) => {
    for (const k of kids(n)) {
      if (k === node) return false;
      if (k.name === name) {
        if (contains(k, node)) return true;
      } else if (walk(k)) return true;
    }
    return false;
  };
  return walk(root);
}
const contains = (n, x) => kids(n).some((k) => k === x || contains(k, x));

function cellText(c, shared, dateStyle) {
  const t = c.attrs.t;
  if (t === "inlineStr") return textOf(kid(c, "is"));
  const raw = textOf(kid(c, "v"));
  if (raw === "") return "";
  if (t === "s") return shared[+raw] ?? "";
  if (t === "b") return raw === "1" ? "TRUE" : "FALSE";
  if (t === "str" || t === "e") return raw;
  if (t === "d") return raw.slice(0, 10);
  const n = Number(raw);
  if (dateStyle[+c.attrs.s] && Number.isFinite(n)) return serialToDate(n);
  return raw;
}

/** The rows of CSV text. The separator ("," ";" or a tab) is found from the first line. */
export function readCsv(text) {
  const src = String(text ?? "").replace(/^\uFEFF/, "");
  const first = src.split(/\r\n|\r|\n/, 1)[0];
  const count = (ch) => first.split(ch).length - 1;
  const delimiter = [",", ";", "\t"].sort((a, b) => count(b) - count(a))[0];
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  let started = false;
  let truncated = false;
  const endField = () => {
    if (row.length < MAX_COLS) row.push(field);
    else truncated = true;
    field = "";
  };
  const endLine = () => {
    endField();
    if (!(row.length === 1 && row[0] === "" && !started)) rows.push(row);
    row = [];
    started = false;
  };
  for (let i = 0; i < src.length && rows.length <= MAX_ROWS; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === "") {
      quoted = true;
      started = true;
    } else if (ch === delimiter) {
      started = true;
      endField();
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      endLine();
    } else {
      started = true;
      field += ch;
    }
  }
  if (rows.length <= MAX_ROWS && (field !== "" || row.length > 0 || started))
    endLine();
  if (rows.length > MAX_ROWS) {
    rows.length = MAX_ROWS;
    truncated = true;
  }
  return { rows, truncated };
}
