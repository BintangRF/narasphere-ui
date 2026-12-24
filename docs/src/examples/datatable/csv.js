// Copy this file into your project. It is not part of narasphere-ui, so the
// library stays small and you can change it (a delimiter, a date format,
// another file type) without waiting for a release.
//
//   toCsv(rows, columns)   the rows as CSV text, with a header line
//   parseCsv(text)         CSV text as { header, rows }
//   downloadFile(name, content)   hands a file to the browser

const text = (v) => {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return v.toISOString();
  return typeof v === "object" ? JSON.stringify(v) : String(v);
};

// One cell: quoted when it holds a comma, a quote or a line break. A text
// that starts like a formula gets an apostrophe, so a spreadsheet does not
// run it.
function cell(value) {
  let out = text(value);
  if (/^[=+\-@\t\r]/.test(out) && typeof value !== "number") out = "'" + out;
  return /[",\r\n]/.test(out) ? `"${out.replace(/"/g, '""')}"` : out;
}

/**
 * CSV text for these rows. `columns` is what an action receives in
 * `ctx.columns` (or your own list of { key, header }). A column can give
 * `exportValue(row)` for what is written when it is not the cell value.
 */
export function toCsv(rows, columns) {
  const read = (row, c) =>
    c.exportValue ? c.exportValue(row) : c.get ? c.get(row) : row[c.key];
  const head = columns.map((c) =>
    cell(typeof c.header === "string" ? c.header : c.key),
  );
  const lines = rows.map((row) =>
    columns.map((c) => cell(read(row, c))).join(","),
  );
  return [head.join(","), ...lines].join("\r\n");
}

/**
 * The text of a CSV file as `{ header, rows }`, the first line being the
 * header. Reads quotes, line breaks inside quotes and `\n`, `\r\n` or `\r`
 * between lines. Every value is text: turning it into a number or a date is
 * up to you. `delimiter` is a comma unless you say (";" for a file from a
 * spreadsheet in some countries).
 */
export function parseCsv(source, { delimiter = "," } = {}) {
  const src = String(source ?? "").replace(/^\uFEFF/, "");
  const lines = [];
  let row = [];
  let field = "";
  let quoted = false;
  let started = false;

  const endField = () => {
    row.push(field);
    field = "";
  };
  const endLine = () => {
    endField();
    if (!(row.length === 1 && row[0] === "" && !started)) lines.push(row);
    row = [];
    started = false;
  };

  for (let i = 0; i < src.length; i++) {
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
  if (field !== "" || row.length > 0 || started) endLine();

  // Take the apostrophe that toCsv adds before a formula off again.
  const clean = (v) => v.replace(/^'([=+\-@\t\r])/, "$1");
  const all = lines.map((r) => r.map(clean));
  return { header: all[0] ?? [], rows: all.slice(1) };
}

/**
 * Hands a file to the browser to download. `content` is text, bytes (what
 * `toXlsx` returns) or a Blob. A CSV written from text gets the mark that
 * makes Excel read it as UTF-8.
 */
export function downloadFile(name, content, type) {
  const csv = /\.csv$/i.test(name);
  const blob =
    content instanceof Blob
      ? content
      : new Blob(
          [csv && typeof content === "string" ? `\uFEFF${content}` : content],
          {
            type:
              type ??
              (csv
                ? "text/csv;charset=utf-8"
                : /\.xlsx$/i.test(name)
                  ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  : "application/octet-stream"),
          },
        );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
