// A small XML reader for the files inside a .docx and an .xlsx. It is not
// DOMParser, so it runs everywhere (also in tests) and never builds a page
// from the file: it only returns a tree of { name, attrs, kids }, where a kid
// is a node or a string.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n =
        e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });

/** The root node of this XML text. A name keeps its prefix ("w:p"). */
export function parseXml(text) {
  const root = { name: "#root", attrs: {}, kids: [] };
  const stack = [root];
  const re =
    /<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<(\/?)([^\s/>]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const top = stack[stack.length - 1];
    if (m[1] !== undefined) top.kids.push(m[1]);
    else if (m[6] !== undefined) {
      const t = decode(m[6]);
      if (t) top.kids.push(t);
    } else if (m[3]) {
      if (m[2]) {
        if (stack.length > 1 && top.name === m[3]) stack.pop();
      } else {
        const attrs = {};
        m[4].replace(
          /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
          (_, k, a, b) => {
            attrs[k] = decode(a ?? b ?? "");
          },
        );
        const node = { name: m[3], attrs, kids: [] };
        top.kids.push(node);
        if (!m[5]) stack.push(node);
      }
    }
  }
  return root.kids.find((k) => typeof k !== "string") ?? root;
}

/** The kid nodes of `node`, all of them or only those named `name`. */
export function kids(node, name) {
  if (!node) return [];
  return node.kids.filter(
    (k) => typeof k !== "string" && (name === undefined || k.name === name),
  );
}

/** The first kid named `name`. */
export const kid = (node, name) => kids(node, name)[0];

/** All the text inside a node. */
export function textOf(node) {
  if (typeof node === "string") return node;
  return node ? node.kids.map(textOf).join("") : "";
}

/** The nodes named `name` anywhere below `node`. */
export function find(node, name, out = []) {
  for (const k of kids(node)) {
    if (k.name === name) out.push(k);
    find(k, name, out);
  }
  return out;
}
