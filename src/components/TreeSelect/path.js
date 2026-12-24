// The tree searches behind TreeSelect, with no React. Tested in
// scripts/treeselect.test.mjs. A node is `{ id, label, children }`, as in
// TreeView.
import { hasChildren, isNode } from "../TreeView/tree.js";

/** The nodes from the top down to the one with `id`, or null if it is not there. */
export function pathTo(nodes, id) {
  if (id === null || id === undefined || !Array.isArray(nodes)) return null;
  for (const node of nodes) {
    if (!isNode(node)) continue;
    if (node.id === id) return [node];
    if (hasChildren(node)) {
      const rest = pathTo(node.children, id);
      if (rest) return [node, ...rest];
    }
  }
  return null;
}

/** The node with `id`, or null. */
export const findNode = (nodes, id) => pathTo(nodes, id)?.at(-1) ?? null;

/** The ids of the parents above `id` (the ones to open to show it). */
export const ancestorIds = (nodes, id) =>
  (pathTo(nodes, id) ?? []).slice(0, -1).map((n) => n.id);

/** The text of a node for the field: its label, or its id when it has none. */
export const labelOf = (node) =>
  typeof node?.label === "string" || typeof node?.label === "number"
    ? String(node.label)
    : String(node?.id ?? "");
