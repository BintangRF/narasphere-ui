// A Word file (.docx) for the preview: its text, headings, lists, tables,
// links and pictures as a list of blocks that the component draws with React
// (nothing here makes HTML). What it leaves out: page layout, headers and
// footers, footnotes, text boxes, comments, charts and tracked changes. Old
// .doc files are a different format and are not read.
import { unzip } from "./zip.js";
import { find, kid, kids, parseXml, textOf } from "./xml.js";

/** Most blocks a preview reads. */
export const MAX_BLOCKS = 3000;

const IMAGES = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
};

const on = (node, name) => {
  const el = kid(node, name);
  if (!el) return false;
  const v = el.attrs["w:val"];
  return v === undefined || !["0", "false", "off", "none"].includes(v);
};

/**
 * The blocks of a .docx: `{ blocks, images }`. A block is
 * `{ type: "p", level, list, runs }` (`level` is 1 to 6 for a heading, 0 for
 * a paragraph, `list` is null or { ordered, depth }) or
 * `{ type: "table", rows: [[blocks]] }`. A run is `{ text, bold, italic,
 * underline, strike, href }`, or `{ image }` (the key of `images`, a map to
 * { bytes, type }), or `{ br: true }`.
 */
export async function readDocx(buffer) {
  const zip = unzip(buffer);
  const main = await zip.readText("word/document.xml");
  if (!main) throw new Error("This is not a Word file");
  const body = kid(parseXml(main), "w:body");

  // Heading styles: the id of a style and its name ("heading 1", "Title").
  const headings = {};
  const styleXml = await zip.readText("word/styles.xml");
  if (styleXml)
    for (const s of find(parseXml(styleXml), "w:style")) {
      const name = kid(s, "w:name")?.attrs["w:val"] ?? "";
      const m = /^heading\s*([1-6])$/i.exec(name);
      if (m) headings[s.attrs["w:styleId"]] = +m[1];
      else if (/^title$/i.test(name)) headings[s.attrs["w:styleId"]] = 1;
    }

  // Lists: which numbering is a bullet and which is numbered.
  const ordered = {};
  const numXml = await zip.readText("word/numbering.xml");
  if (numXml) {
    const root = parseXml(numXml);
    const abstract = {};
    for (const a of kids(root, "w:abstractNum")) {
      const levels = {};
      for (const l of kids(a, "w:lvl"))
        levels[l.attrs["w:ilvl"]] =
          kid(l, "w:numFmt")?.attrs["w:val"] !== "bullet";
      abstract[a.attrs["w:abstractNumId"]] = levels;
    }
    for (const n of kids(root, "w:num")) {
      const id = kid(n, "w:abstractNumId")?.attrs["w:val"];
      ordered[n.attrs["w:numId"]] = abstract[id] ?? {};
    }
  }

  // Links and pictures are named in the relationships of the document.
  const rel = {};
  const relXml = await zip.readText("word/_rels/document.xml.rels");
  if (relXml)
    for (const r of find(parseXml(relXml), "Relationship"))
      rel[r.attrs.Id] = r.attrs;

  const images = {};
  let imageCount = 0;
  let blocks = 0;

  const runsOf = async (node, href) => {
    const out = [];
    for (const k of kids(node)) {
      if (k.name === "w:hyperlink") {
        const to = rel[k.attrs["r:id"]]?.Target ?? "";
        out.push(
          ...(await runsOf(k, /^(https?:|mailto:)/i.test(to) ? to : undefined)),
        );
      } else if (k.name === "w:r") {
        const pr = kid(k, "w:rPr");
        const style = {
          bold: on(pr, "w:b"),
          italic: on(pr, "w:i"),
          underline: on(pr, "w:u"),
          strike: on(pr, "w:strike"),
          href,
        };
        let text = "";
        const flush = () => {
          if (text) out.push({ ...style, text });
          text = "";
        };
        for (const part of kids(k)) {
          if (part.name === "w:t") text += textOf(part);
          else if (part.name === "w:tab") text += "\t";
          else if (part.name === "w:br" || part.name === "w:cr") {
            flush();
            out.push({ br: true });
          } else if (part.name === "w:drawing" || part.name === "w:pict") {
            flush();
            const blip = find(part, "a:blip")[0];
            const target = blip && rel[blip.attrs["r:embed"]]?.Target;
            const ext = target?.split(".").pop().toLowerCase();
            if (target && IMAGES[ext] && imageCount < 50) {
              const bytes = await zip.read(
                target.startsWith("/") ? target.slice(1) : `word/${target}`,
              );
              if (bytes) {
                const key = `i${imageCount++}`;
                images[key] = { bytes, type: IMAGES[ext] };
                const alt = find(part, "wp:docPr")[0]?.attrs.descr;
                out.push({ image: key, alt });
              }
            }
          }
        }
        flush();
      } else if (k.name === "w:sdt") {
        out.push(...(await runsOf(kid(k, "w:sdtContent") ?? k, href)));
      } else if (k.name === "w:smartTag" || k.name === "w:ins") {
        out.push(...(await runsOf(k, href)));
      }
    }
    return out;
  };

  const blocksOf = async (node) => {
    const out = [];
    for (const k of kids(node)) {
      if (blocks >= MAX_BLOCKS) break;
      if (k.name === "w:p") {
        blocks++;
        const pr = kid(k, "w:pPr");
        const style = kid(pr, "w:pStyle")?.attrs["w:val"];
        const num = kid(pr, "w:numPr");
        const numId = kid(num, "w:numId")?.attrs["w:val"];
        const depth = +(kid(num, "w:ilvl")?.attrs["w:val"] ?? 0);
        out.push({
          type: "p",
          level: headings[style] ?? 0,
          list:
            num && numId && numId !== "0"
              ? { ordered: ordered[numId]?.[depth] ?? false, depth }
              : null,
          align: kid(pr, "w:jc")?.attrs["w:val"],
          runs: await runsOf(k),
        });
      } else if (k.name === "w:tbl") {
        blocks++;
        const rows = [];
        for (const tr of kids(k, "w:tr")) {
          const cells = [];
          for (const tc of kids(tr, "w:tc")) cells.push(await blocksOf(tc));
          rows.push(cells);
        }
        out.push({ type: "table", rows });
      } else if (k.name === "w:sdt") {
        out.push(...(await blocksOf(kid(k, "w:sdtContent") ?? k)));
      }
    }
    return out;
  };

  const list = await blocksOf(body);
  return { blocks: list, images, truncated: blocks >= MAX_BLOCKS };
}
