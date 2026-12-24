// Unit tests for the pure helpers behind TreeView, TransferList, Carousel and Splitter.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  hasChildren,
  isNode,
  keyAction,
  parentIds,
  visibleRows,
} from "../src/components/TreeView/tree.js";
import {
  addValues,
  movable,
  removeValues,
  splitOptions,
  toggleAll,
} from "../src/components/TransferList/transfer.js";
import {
  clampIndex,
  keyTarget,
  maxIndex,
  nearestIndex,
  resolvePerView,
  stepIndex,
} from "../src/components/Carousel/slides.js";
import {
  clampSize,
  sizeFromKey,
  sizeFromPointer,
} from "../src/components/Splitter/size.js";

const tree = [
  {
    id: "a",
    children: [
      { id: "a1" },
      { id: "a2", children: [{ id: "a2x" }] },
      { id: "a3", disabled: true },
    ],
  },
  { id: "b", disabled: true },
  { id: "c" },
  null,
  { label: "no id" },
];

test("TreeView: isNode, hasChildren, parentIds", () => {
  assert.equal(isNode({ id: 0 }), true);
  assert.equal(isNode({ id: "" }), true);
  assert.equal(isNode({ label: "x" }), false);
  assert.equal(isNode(null), false);
  assert.equal(hasChildren({ id: 1, children: [] }), false);
  assert.equal(hasChildren({ id: 1, children: [{ label: "no id" }] }), false);
  assert.equal(hasChildren(tree[0]), true);
  assert.deepEqual(parentIds(tree), ["a", "a2"]);
  assert.deepEqual(parentIds(undefined), []);
});

test("TreeView: visibleRows follows what is expanded", () => {
  const closed = visibleRows(tree, new Set());
  assert.deepEqual(
    closed.map((r) => r.id),
    ["a", "b", "c"],
  );
  assert.equal(closed[0].size, 3);
  assert.equal(closed[2].position, 3);
  const open = visibleRows(tree, new Set(["a", "a2"]));
  assert.deepEqual(
    open.map((r) => [r.id, r.level, r.parentId]),
    [
      ["a", 1, null],
      ["a1", 2, "a"],
      ["a2", 2, "a"],
      ["a2x", 3, "a2"],
      ["a3", 2, "a"],
      ["b", 1, null],
      ["c", 1, null],
    ],
  );
  // A leaf is never "expanded", even when its id is in the set.
  assert.equal(visibleRows(tree, new Set(["c"]))[2].expanded, false);
  assert.deepEqual(visibleRows("no", new Set()), []);
});

test("TreeView: keyAction", () => {
  const rows = visibleRows(tree, new Set(["a"])); // a, a1, a2, a3(d), b(d), c
  const at = (id) => rows.findIndex((r) => r.id === id);
  assert.deepEqual(keyAction(rows, at("a"), "ArrowDown"), { focus: at("a1") });
  assert.deepEqual(
    keyAction(rows, at("a2"), "ArrowDown"),
    { focus: at("c") },
    "skips disabled",
  );
  assert.deepEqual(keyAction(rows, at("c"), "ArrowUp"), { focus: at("a2") });
  assert.equal(keyAction(rows, at("c"), "ArrowDown"), null);
  assert.equal(keyAction(rows, at("a"), "ArrowUp"), null);
  assert.deepEqual(keyAction(rows, 0, "End"), { focus: at("c") });
  assert.deepEqual(keyAction(rows, at("c"), "Home"), { focus: 0 });
  assert.deepEqual(
    keyAction(rows, at("a"), "ArrowRight"),
    { focus: at("a1") },
    "open parent: first child",
  );
  assert.deepEqual(keyAction(rows, at("a2"), "ArrowRight"), { expand: "a2" });
  assert.equal(keyAction(rows, at("c"), "ArrowRight"), null, "leaf");
  assert.deepEqual(keyAction(rows, at("a"), "ArrowLeft"), { collapse: "a" });
  assert.deepEqual(
    keyAction(rows, at("a1"), "ArrowLeft"),
    { focus: at("a") },
    "child: to parent",
  );
  assert.equal(keyAction(rows, at("c"), "ArrowLeft"), null, "top level leaf");
  assert.equal(keyAction(rows, at("a"), "x"), null);
  assert.equal(keyAction(rows, 99, "ArrowDown"), null);
  assert.equal(keyAction([], 0, "ArrowDown"), null);
});

const opts = [
  { value: 1, label: "One" },
  { value: 2, label: "Two", disabled: true },
  { value: "3", label: "Three" },
  { value: 4, label: "Four" },
  null,
  { label: "no value" },
];

test("TransferList: splitOptions keeps the order of value on the right", () => {
  const { left, right } = splitOptions(opts, ["3", 1, "3", 99]);
  assert.deepEqual(
    right.map((o) => o.value),
    ["3", 1],
  );
  assert.deepEqual(
    left.map((o) => o.value),
    [2, 4],
  );
  assert.deepEqual(splitOptions(opts, undefined).right, []);
  assert.deepEqual(splitOptions(undefined, [1]), { left: [], right: [] });
  assert.equal(splitOptions(opts, ["1"]).right.length, 0, "1 and '1' differ");
});

test("TransferList: add, remove, movable, toggleAll", () => {
  assert.deepEqual(addValues([1], [2, 1, 3, 3]), [1, 2, 3]);
  assert.deepEqual(removeValues([1, 2, 3], [2, 9]), [1, 3]);
  assert.deepEqual(
    movable(opts.slice(0, 4), [1, 2, 4, 77]),
    [1, 4],
    "no disabled, no unknown",
  );
  const list = opts.slice(0, 4);
  assert.deepEqual(toggleAll(list, []), [1, "3", 4], "disabled never ticked");
  assert.deepEqual(toggleAll(list, [1, "3", 4]), []);
  assert.deepEqual(toggleAll(list, [1]), [1, "3", 4]);
  assert.deepEqual(toggleAll([], []), []);
  assert.deepEqual(toggleAll([{ value: 1, disabled: true }], []), []);
});

test("Carousel: clampIndex and maxIndex", () => {
  assert.equal(clampIndex(2, 5), 2);
  assert.equal(clampIndex(9, 5), 4);
  assert.equal(clampIndex(-3, 5), 0);
  assert.equal(clampIndex(1.6, 5), 2);
  assert.equal(clampIndex(NaN, 5), 0);
  assert.equal(clampIndex(3, 0), 0);
  assert.equal(maxIndex(5, 1), 4);
  assert.equal(maxIndex(5, 2), 3);
  assert.equal(maxIndex(5, 5), 0);
  assert.equal(maxIndex(2, 4), 0, "more per view than slides");
  assert.equal(maxIndex(0, 1), 0);
  assert.equal(maxIndex(5, 0), 4, "a bad perView counts as 1");
});

test("Carousel: resolvePerView by screen width", () => {
  assert.equal(resolvePerView(3, {}, 10), 3);
  assert.equal(resolvePerView(undefined, {}, 10), 1);
  assert.equal(resolvePerView(0, {}, 10), 1);
  assert.equal(resolvePerView(2.9, {}, 10), 2);
  assert.equal(resolvePerView(9, {}, 4), 4, "never more than the slides");
  assert.equal(resolvePerView(NaN, {}, 4), 1);
  const spec = { base: 1, sm: 2, lg: 4 };
  assert.equal(resolvePerView(spec, {}, 10), 1);
  assert.equal(resolvePerView(spec, { sm: true }, 10), 2);
  assert.equal(resolvePerView(spec, { sm: true, lg: true }, 10), 4);
  assert.equal(resolvePerView(spec, { lg: true }, 10), 4);
  assert.equal(
    resolvePerView({ base: 2, lg: 5 }, { sm: true }, 10),
    2,
    "sm not given: the smaller one",
  );
  assert.equal(resolvePerView({ sm: 3 }, {}, 10), 1, "no base: 1");
  assert.equal(resolvePerView({ base: 2 }, {}, 0), 1, "no slides");
});

test("Carousel: nearestIndex finds the slide at the left edge", () => {
  const offsets = [0, 100, 200, 300];
  assert.equal(nearestIndex(offsets, 0), 0);
  assert.equal(nearestIndex(offsets, 49), 0);
  assert.equal(nearestIndex(offsets, 51), 1);
  assert.equal(nearestIndex(offsets, 9999), 3);
  assert.equal(nearestIndex(offsets, 300, 2), 2, "never past max");
  assert.equal(
    nearestIndex(
      offsets.map((o) => -o),
      -200,
    ),
    2,
    "right-to-left",
  );
  assert.equal(nearestIndex([], 50), 0);
  assert.equal(nearestIndex([0, 120, 260], 130), 1, "unequal widths");
});

test("Carousel: stepIndex stops or wraps at the ends", () => {
  assert.equal(stepIndex(1, 1, 4, false), 2);
  assert.equal(stepIndex(4, 1, 4, false), 4);
  assert.equal(stepIndex(4, 1, 4, true), 0);
  assert.equal(stepIndex(0, -1, 4, false), 0);
  assert.equal(stepIndex(0, -1, 4, true), 4);
  assert.equal(stepIndex(0, 1, 0, true), 0, "one place only");
});

test("Carousel: keyTarget", () => {
  assert.equal(keyTarget("ArrowRight", 1, 3), 2);
  assert.equal(keyTarget("ArrowRight", 3, 3), 3);
  assert.equal(keyTarget("ArrowLeft", 0, 3), 0);
  assert.equal(keyTarget("Home", 3, 3), 0);
  assert.equal(keyTarget("End", 0, 3), 3);
  assert.equal(keyTarget("End", 0, 0), 0);
  assert.equal(keyTarget("a", 0, 3), null);
});

test("Splitter: clampSize, sizeFromPointer, sizeFromKey", () => {
  assert.equal(clampSize(5, 10, 90), 10);
  assert.equal(clampSize(95, 10, 90), 90);
  assert.equal(clampSize(40, 10, 90), 40);
  assert.equal(clampSize(NaN, 10, 90), 50);
  assert.equal(clampSize("x", 10, 90), 50);
  assert.equal(clampSize(5, 90, 10), 10, "limits given the wrong way round");
  assert.equal(sizeFromPointer(300, 100, 400), 50);
  assert.equal(sizeFromPointer(100, 100, 400), 0);
  assert.equal(sizeFromPointer(10, 0, 0), 50, "no length");
  const o = { min: 10, max: 90 };
  assert.equal(sizeFromKey("ArrowRight", 50, o), 55);
  assert.equal(sizeFromKey("ArrowRight", 50, { ...o, shift: true }), 60);
  assert.equal(sizeFromKey("ArrowLeft", 12, o), 10);
  assert.equal(sizeFromKey("ArrowDown", 50, o), null, "wrong axis");
  assert.equal(sizeFromKey("ArrowDown", 50, { ...o, vertical: true }), 55);
  assert.equal(sizeFromKey("ArrowUp", 50, { ...o, vertical: true }), 45);
  assert.equal(sizeFromKey("Home", 50, o), 10);
  assert.equal(sizeFromKey("End", 50, o), 90);
  assert.equal(sizeFromKey("x", 50, o), null);
});
