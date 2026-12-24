/** Pure helpers behind Sortable and Kanban (no React, tested in Node). */

/** An item needs an `id` (a string or a number). */
export const isItem = (item) =>
  item !== null &&
  typeof item === "object" &&
  (typeof item.id === "string" || typeof item.id === "number");

/** A copy of `list` with the item at `from` moved to `to` (both clamped). */
export function moveItem(list, from, to) {
  if (from < 0 || from >= list.length) return list;
  const target = Math.min(list.length - 1, Math.max(0, to));
  if (target === from) return list;
  const copy = list.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(target, 0, item);
  return copy;
}

/**
 * Where a dragged item goes, from the pointer position along the axis and the
 * middle of every OTHER item (top to bottom): the number of those middles the
 * pointer has passed.
 */
export function insertIndex(middles, pointer) {
  let n = 0;
  for (const m of middles) if (pointer > m) n++;
  return n;
}

/** Same ids, same order? */
export function sameOrder(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** Where a card is: { column, index } (positions in `columns`), or null. */
export function findCard(columns, id) {
  for (let c = 0; c < columns.length; c++) {
    const index = columns[c].items.findIndex((card) => card.id === id);
    if (index >= 0) return { column: c, index };
  }
  return null;
}

/**
 * `columns` with a card moved to a column and a position in it (the position
 * counts the column without the card, and is clamped). Returns the same array
 * when nothing changes, and never touches the cards themselves.
 */
export function moveCard(columns, id, toColumn, toIndex) {
  const from = findCard(columns, id);
  if (!from || toColumn < 0 || toColumn >= columns.length) return columns;
  const card = columns[from.column].items[from.index];
  const without = columns.map((col, c) =>
    c === from.column
      ? { ...col, items: col.items.filter((x) => x.id !== id) }
      : col,
  );
  const target = without[toColumn].items;
  const at = Math.min(target.length, Math.max(0, toIndex));
  if (toColumn === from.column && at === from.index) return columns;
  return without.map((col, c) =>
    c === toColumn
      ? { ...col, items: [...target.slice(0, at), card, ...target.slice(at)] }
      : col,
  );
}

/**
 * The column a pointer at `x` is over, from the left and right edge of each:
 * the one it is inside, else the nearest.
 */
export function nearestColumn(rects, x) {
  let best = -1;
  let bestGap = Infinity;
  rects.forEach((r, i) => {
    const gap = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}

/** The default texts read out by the live region (all can be replaced). */
export const defaultAnnouncements = {
  pickUp: (label, position, total) =>
    `Picked up ${label}. Position ${position} of ${total}. Use the arrow keys to move it, Space to drop it, Escape to cancel.`,
  move: (label, position, total) =>
    `${label} moved to position ${position} of ${total}.`,
  moveTo: (label, column, position, total) =>
    `${label} moved to ${column}, position ${position} of ${total}.`,
  drop: (label, position, total) =>
    `Dropped ${label} at position ${position} of ${total}.`,
  cancel: (label) => `Cancelled. ${label} is back where it was.`,
};
