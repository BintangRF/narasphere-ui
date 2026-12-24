// Unit tests for the pure helpers behind Sortable and Kanban.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  findCard,
  insertIndex,
  isItem,
  moveCard,
  moveItem,
  nearestColumn,
  sameOrder,
} from "../src/components/Sortable/order.js";

test("isItem needs an id", () => {
  assert.equal(isItem({ id: 0 }), true);
  assert.equal(isItem({ id: "a" }), true);
  assert.equal(isItem({ id: null }), false);
  assert.equal(isItem({ label: "x" }), false);
  assert.equal(isItem(null), false);
  assert.equal(isItem("a"), false);
});

test("moveItem moves, clamps and never mutates", () => {
  const list = ["a", "b", "c", "d"];
  assert.deepEqual(moveItem(list, 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(moveItem(list, 3, 0), ["d", "a", "b", "c"]);
  assert.deepEqual(moveItem(list, 1, 99), ["a", "c", "d", "b"]);
  assert.deepEqual(moveItem(list, 1, -5), ["b", "a", "c", "d"]);
  assert.equal(moveItem(list, 2, 2), list, "same place: same array");
  assert.equal(moveItem(list, 9, 0), list, "from out of range");
  assert.deepEqual(list, ["a", "b", "c", "d"]);
  assert.deepEqual(moveItem([], 0, 1), []);
});

test("insertIndex counts the middles the pointer has passed", () => {
  const mids = [10, 30, 50];
  assert.equal(insertIndex(mids, 0), 0);
  assert.equal(insertIndex(mids, 10), 0, "exactly on a middle: not passed");
  assert.equal(insertIndex(mids, 11), 1);
  assert.equal(insertIndex(mids, 40), 2);
  assert.equal(insertIndex(mids, 999), 3);
  assert.equal(insertIndex([], 5), 0);
  assert.equal(
    insertIndex([Infinity], 5),
    0,
    "an item with no box is never passed",
  );
});

test("sameOrder", () => {
  assert.equal(sameOrder([1, 2], [1, 2]), true);
  assert.equal(sameOrder([1, 2], [2, 1]), false);
  assert.equal(sameOrder([1], [1, 2]), false);
  assert.equal(sameOrder([], []), true);
});

const board = [
  { id: "todo", items: [{ id: 1 }, { id: 2 }, { id: 3 }] },
  { id: "doing", items: [{ id: 4 }] },
  { id: "done", items: [] },
];

test("findCard", () => {
  assert.deepEqual(findCard(board, 3), { column: 0, index: 2 });
  assert.deepEqual(findCard(board, 4), { column: 1, index: 0 });
  assert.equal(findCard(board, 99), null);
  assert.equal(findCard([], 1), null);
});

test("moveCard: within a column, across columns, into an empty one", () => {
  const within = moveCard(board, 1, 0, 2);
  assert.deepEqual(
    within[0].items.map((c) => c.id),
    [2, 3, 1],
  );
  const across = moveCard(board, 2, 1, 0);
  assert.deepEqual(
    across[0].items.map((c) => c.id),
    [1, 3],
  );
  assert.deepEqual(
    across[1].items.map((c) => c.id),
    [2, 4],
  );
  const empty = moveCard(board, 4, 2, 0);
  assert.deepEqual(
    empty[2].items.map((c) => c.id),
    [4],
  );
  assert.deepEqual(empty[1].items, []);
  // The position is clamped to the column.
  assert.deepEqual(
    moveCard(board, 1, 1, 99)[1].items.map((c) => c.id),
    [4, 1],
  );
  assert.deepEqual(
    moveCard(board, 1, 1, -4)[1].items.map((c) => c.id),
    [1, 4],
  );
});

test("moveCard: nothing to do returns the same board, and nothing is mutated", () => {
  assert.equal(moveCard(board, 1, 0, 0), board, "same place");
  assert.equal(moveCard(board, 99, 1, 0), board, "unknown card");
  assert.equal(moveCard(board, 1, 7, 0), board, "unknown column");
  assert.equal(moveCard(board, 1, -1, 0), board);
  moveCard(board, 1, 2, 0);
  assert.deepEqual(
    board[0].items.map((c) => c.id),
    [1, 2, 3],
  );
  // The cards are the same objects.
  assert.equal(moveCard(board, 4, 0, 0)[0].items[0], board[1].items[0]);
});

test("nearestColumn: inside, else the closest", () => {
  const rects = [
    { left: 0, right: 100 },
    { left: 110, right: 210 },
    { left: 220, right: 320 },
  ];
  assert.equal(nearestColumn(rects, 50), 0);
  assert.equal(nearestColumn(rects, 150), 1);
  assert.equal(nearestColumn(rects, 104), 0, "in the gap, closer to 0");
  assert.equal(nearestColumn(rects, 108), 1, "in the gap, closer to 1");
  assert.equal(nearestColumn(rects, -50), 0);
  assert.equal(nearestColumn(rects, 900), 2);
  assert.equal(nearestColumn([], 5), -1);
});
