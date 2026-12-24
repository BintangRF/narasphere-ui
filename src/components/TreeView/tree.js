/** Pure helpers behind TreeView (no React, tested in Node). */

const isObject = (v) => v !== null && typeof v === "object";

/** A node needs an `id` (a string or a number). */
export const isNode = (n) =>
  isObject(n) && (typeof n.id === "string" || typeof n.id === "number");

export const hasChildren = (n) =>
  isNode(n) && Array.isArray(n.children) && n.children.some(isNode);

/**
 * The rows that are on screen, top to bottom: a node, and the nodes below it
 * only while it is expanded. `expanded` is a Set of ids. Each row knows its
 * `level` (1 at the top), its `parentId`, and its place among its siblings.
 */
export function visibleRows(nodes, expanded, level = 1, parentId = null) {
  const list = (Array.isArray(nodes) ? nodes : []).filter(isNode);
  const rows = [];
  list.forEach((node, i) => {
    const parent = hasChildren(node);
    const open = parent && expanded.has(node.id);
    rows.push({
      id: node.id,
      node,
      level,
      parentId,
      hasChildren: parent,
      expanded: open,
      position: i + 1,
      size: list.length,
      disabled: Boolean(node.disabled),
    });
    if (open)
      rows.push(...visibleRows(node.children, expanded, level + 1, node.id));
  });
  return rows;
}

function nextEnabled(rows, from, step) {
  for (let i = from + step; i >= 0 && i < rows.length; i += step)
    if (!rows[i].disabled) return i;
  return -1;
}

/**
 * What a key does on the row at `index`: { focus: rowIndex }, { expand: id },
 * { collapse: id } or null. Arrow Down / Up move to the next / previous row
 * that is not disabled; Arrow Right opens a closed parent, and on an open one
 * goes to its first child; Arrow Left closes an open parent, otherwise goes to
 * the parent; Home and End go to the first and last row.
 */
export function keyAction(rows, index, key) {
  const row = rows[index];
  if (!row) return null;
  const to = (i) => (i < 0 ? null : { focus: i });
  switch (key) {
    case "ArrowDown":
      return to(nextEnabled(rows, index, 1));
    case "ArrowUp":
      return to(nextEnabled(rows, index, -1));
    case "Home":
      return to(nextEnabled(rows, -1, 1));
    case "End":
      return to(nextEnabled(rows, rows.length, -1));
    case "ArrowRight":
      if (!row.hasChildren) return null;
      if (!row.expanded) return { expand: row.id };
      return rows[index + 1] && !rows[index + 1].disabled
        ? { focus: index + 1 }
        : null;
    case "ArrowLeft": {
      if (row.hasChildren && row.expanded) return { collapse: row.id };
      return to(rows.findIndex((r) => r.id === row.parentId));
    }
    default:
      return null;
  }
}

/** The ids of every node that has children, at every depth. */
export function parentIds(nodes) {
  const out = [];
  for (const n of Array.isArray(nodes) ? nodes : []) {
    if (hasChildren(n)) out.push(n.id, ...parentIds(n.children));
  }
  return out;
}
