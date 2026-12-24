// Files made in the browser for the examples, so they need no server.
import { toXlsx } from "narasphere-ui";
import { orders } from "../datatable/orders";

const enc = new TextEncoder();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
  <rect width="640" height="400" fill="#f8fafc"/>
  <text x="32" y="48" font-family="sans-serif" font-size="22" font-weight="700" fill="#0f172a">Warehouse layout</text>
  <rect x="32" y="80" width="260" height="140" rx="8" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>
  <text x="48" y="110" font-family="sans-serif" font-size="16" fill="#1e3a8a">Receiving</text>
  <rect x="320" y="80" width="288" height="140" rx="8" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
  <text x="336" y="110" font-family="sans-serif" font-size="16" fill="#14532d">Storage A to D</text>
  <rect x="32" y="248" width="576" height="110" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
  <text x="48" y="278" font-family="sans-serif" font-size="16" fill="#78350f">Packing and dispatch</text>
</svg>`;

/** A one page PDF with a few lines of text (the offsets are worked out here). */
function pdf() {
  const lines = [
    "Delivery note DN-2026-0042",
    "",
    "12 boxes of A4 paper",
    "Signed on receipt",
  ];
  const text = lines
    .map(
      (l, i) => `${i ? "0 -24 Td " : ""}(${l.replace(/[()\\]/g, "\\$&")}) Tj`,
    )
    .join("\n");
  const stream = `BT /F1 20 Tf 56 760 Td\n${text}\nET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const at = [];
  objects.forEach((o, i) => {
    at.push(out.length);
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const n of at) out += `${String(n).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return out;
}

const table = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = table[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

/** A ZIP with the files stored as they are (what a .docx needs). */
function zip(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name);
    const data = enc.encode(f.text);
    const sum = crc(data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint32(14, sum, true);
    head.setUint32(18, data.length, true);
    head.setUint32(22, data.length, true);
    head.setUint16(26, name.length, true);
    parts.push(new Uint8Array(head.buffer), name, data);
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint32(16, sum, true);
    entry.setUint32(20, data.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, name.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end]);
}

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (text, extra = "", run = "") =>
  `<w:p>${extra}<w:r>${run}<w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;
const cell = (t) => `<w:tc>${p(t)}</w:tc>`;

function docx() {
  const body = [
    p("Purchase agreement", '<w:pPr><w:pStyle w:val="Heading1"/></w:pPr>'),
    `<w:p><w:r><w:t xml:space="preserve">This agreement covers the supply of </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>office paper</w:t></w:r><w:r><w:t xml:space="preserve"> to the Jakarta warehouse, with delivery in </w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>three</w:t></w:r><w:r><w:t xml:space="preserve"> batches.</w:t></w:r></w:p>`,
    p("Terms", '<w:pPr><w:pStyle w:val="Heading2"/></w:pPr>'),
    p(
      "Payment within 30 days of delivery",
      '<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>',
    ),
    p(
      "Damaged boxes are replaced at no cost",
      '<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>',
    ),
    p("Prices", '<w:pPr><w:pStyle w:val="Heading2"/></w:pPr>'),
    `<w:tbl><w:tr>${cell("Item")}${cell("Boxes")}${cell("Price")}</w:tr><w:tr>${cell("A4 paper")}${cell("12")}${cell("$48.00")}</w:tr><w:tr>${cell("Folders")}${cell("40")}${cell("$20.00")}</w:tr></w:tbl>`,
    p(""),
    p("Signed by both parties.", "", '<w:rPr><w:u w:val="single"/></w:rPr>'),
  ].join("");
  return zip([
    {
      name: "word/document.xml",
      text: `<w:document ${W}><w:body>${body}</w:body></w:document>`,
    },
    {
      name: "word/styles.xml",
      text: `<w:styles ${W}><w:style w:styleId="Heading1"><w:name w:val="heading 1"/></w:style><w:style w:styleId="Heading2"><w:name w:val="heading 2"/></w:style></w:styles>`,
    },
    {
      name: "word/numbering.xml",
      text: `<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
    },
  ]);
}

const columns = ["id", "customer", "status", "amount"].map((key) => ({
  key,
  header: key[0].toUpperCase() + key.slice(1),
  get: (row) => row[key],
}));

/** The sample files, by name. Each one is made when it is asked for. */
export const samples = {
  image: () =>
    new File([svg], "warehouse-layout.svg", { type: "image/svg+xml" }),
  pdf: () =>
    new File([pdf()], "delivery-note.pdf", { type: "application/pdf" }),
  text: () =>
    new File(
      [
        "Receiving checklist\n\n1. Count the boxes against the delivery note.\n2. Check the seals.\n3. Photograph any damage before signing.\n",
      ],
      "receiving-checklist.txt",
      { type: "text/plain" },
    ),
  json: () =>
    new File(
      [
        JSON.stringify({
          order: "SO-1042",
          customer: { name: "Acme", country: "ID" },
          lines: [
            { sku: "A4", qty: 12 },
            { sku: "FLD", qty: 40 },
          ],
          paid: false,
        }),
      ],
      "order.json",
      { type: "application/json" },
    ),
  csv: () =>
    new File(
      [
        [
          "Invoice,Customer,Status,Amount",
          ...orders
            .slice(0, 20)
            .map((o) => `${o.id},"${o.customer}",${o.status},${o.amount}`),
        ].join("\n"),
      ],
      "orders.csv",
      { type: "text/csv" },
    ),
  xlsx: () =>
    new File(
      [
        new Uint8Array(
          toXlsx(orders.slice(0, 40), columns, { sheet: "Orders" }),
        ),
      ],
      "orders.xlsx",
      {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    ),
  docx: () =>
    new File([docx()], "purchase-agreement.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }),
};

export const sampleOptions = [
  { value: "image", label: "Image" },
  { value: "pdf", label: "PDF" },
  { value: "docx", label: "Word" },
  { value: "xlsx", label: "Excel" },
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" },
  { value: "text", label: "Text" },
];
