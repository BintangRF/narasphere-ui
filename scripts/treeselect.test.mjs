import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ancestorIds,
  findNode,
  labelOf,
  pathTo,
} from "../src/components/TreeSelect/path.js";

const tree = [
  {
    id: "a",
    label: "Assets",
    children: [
      { id: "a1", label: "Cash", children: [{ id: "a11", label: "Bank" }] },
      { id: 2, label: "Stock" },
    ],
  },
  { id: "e", label: "Equity" },
  { label: "No id: skipped" },
];

test("pathTo gives the nodes from the top down", () => {
  assert.deepEqual(
    pathTo(tree, "a11").map((n) => n.id),
    ["a", "a1", "a11"],
  );
  assert.deepEqual(
    pathTo(tree, "e").map((n) => n.id),
    ["e"],
  );
  assert.equal(pathTo(tree, "nope"), null);
  assert.equal(pathTo(tree, null), null);
  assert.equal(pathTo(tree, undefined), null);
  assert.equal(pathTo(undefined, "a"), null);
});

test("ids can be numbers, and 0 is an id", () => {
  assert.equal(findNode(tree, 2).label, "Stock");
  assert.equal(findNode([{ id: 0, label: "Zero" }], 0).label, "Zero");
});

test("findNode and ancestorIds", () => {
  assert.equal(findNode(tree, "a1").label, "Cash");
  assert.equal(findNode(tree, "x"), null);
  assert.deepEqual(ancestorIds(tree, "a11"), ["a", "a1"]);
  assert.deepEqual(ancestorIds(tree, "a"), []);
  assert.deepEqual(ancestorIds(tree, "x"), []);
});

test("labelOf: the label, or the id when there is no text", () => {
  assert.equal(labelOf({ id: "a", label: "Assets" }), "Assets");
  assert.equal(labelOf({ id: "a", label: 12 }), "12");
  assert.equal(labelOf({ id: "a", label: { not: "text" } }), "a");
  assert.equal(labelOf(null), "");
});
