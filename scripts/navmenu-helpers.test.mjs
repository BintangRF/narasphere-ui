// Unit tests for the pure helpers behind NavMenu. Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasActive,
  isActive,
  isDecoration,
  isEntry,
  isGroup,
  openKeys,
} from "../src/components/NavMenu/nav.js";

const tree = {
  label: "Sales",
  children: [
    { label: "Orders", href: "/orders" },
    { label: "Reports", children: [{ label: "Monthly", href: "/reports/m" }] },
  ],
};

test("isEntry / isDecoration / isGroup", () => {
  assert.equal(isDecoration({ type: "label" }), true);
  assert.equal(isDecoration({ type: "separator" }), true);
  assert.equal(isDecoration({ label: "x" }), false);
  assert.equal(isEntry({ label: "x" }), true);
  assert.equal(isEntry({ type: "separator" }), false);
  for (const bad of [null, undefined, "text", 3, true]) {
    assert.equal(isEntry(bad), false);
    assert.equal(isDecoration(bad), false);
    assert.equal(isGroup(bad), false);
  }
  assert.equal(isGroup(tree), true);
  assert.equal(isGroup({ label: "x", children: [] }), false);
  assert.equal(isGroup({ label: "x", children: "no" }), false);
});

test("isActive: exact href match, explicit active wins", () => {
  assert.equal(isActive({ href: "/orders" }, "/orders"), true);
  assert.equal(isActive({ href: "/orders" }, "/orders/12"), false);
  assert.equal(isActive({ href: "/orders" }, undefined), false);
  assert.equal(
    isActive({ label: "x" }, undefined),
    false,
    "no href, no current",
  );
  assert.equal(isActive({ href: "/orders", active: false }, "/orders"), false);
  assert.equal(isActive({ href: "/a", active: true }, "/b"), true);
  assert.equal(isActive({ href: "" }, ""), true);
  assert.equal(isActive(null, "/x"), false);
});

test("hasActive looks through every level", () => {
  assert.equal(hasActive(tree, "/orders"), true);
  assert.equal(hasActive(tree, "/reports/m"), true);
  assert.equal(hasActive(tree, "/nope"), false);
  assert.equal(hasActive(tree, undefined), false);
  assert.equal(
    hasActive({ label: "x", children: [null, "x", { href: "/a" }] }, "/a"),
    true,
  );
});

const items = [
  { label: "Home", href: "/" },
  tree,
  {
    label: "Stock",
    defaultOpen: true,
    children: [{ label: "Items", href: "/items" }],
  },
  { label: "Quiet", children: [{ label: "Hidden", href: "/h" }] },
];

test("openKeys: groups that hold the current page, at every depth", () => {
  assert.deepEqual(openKeys(items, "/reports/m"), ["1", "1.1"]);
  assert.deepEqual(openKeys(items, "/orders"), ["1"]);
  assert.deepEqual(openKeys(items, "/nope"), []);
  assert.deepEqual(openKeys(items, undefined), []);
});

test("openKeys: defaultOpen counts only when asked for", () => {
  assert.deepEqual(openKeys(items, "/nope", true), ["2"]);
  assert.deepEqual(openKeys(items, "/orders", true), ["1", "2"]);
  assert.deepEqual(openKeys(items, "/orders", false), ["1"]);
});

test("openKeys: odd input does not throw", () => {
  assert.deepEqual(openKeys(undefined, "/x"), []);
  assert.deepEqual(openKeys("no", "/x"), []);
  assert.deepEqual(
    openKeys(
      [null, "x", { children: "no" }, { label: "g", children: [null] }],
      "/x",
    ),
    [],
  );
});
