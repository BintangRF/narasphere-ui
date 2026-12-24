/** Stands for the pages that are not shown, between two numbers. */
export const DOTS = "dots";

const range = (from, to) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** A whole number of pages, 0 when the value is not a usable number. */
const count = (total) => {
  const n = Math.trunc(Number(total));
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

/** A small whole number (siblings, boundaries): never negative, else `fallback`. */
const small = (value, fallback) => {
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
};

/** The page as a whole number between 1 and the last page (1 when unusable). */
export function clampPage(page, total) {
  const p = Math.trunc(Number(page));
  if (!Number.isFinite(p)) return 1;
  return Math.min(Math.max(p, 1), Math.max(count(total), 1));
}

/**
 * The items of a pagination bar: page numbers and `DOTS`, in order.
 *
 * `siblings` pages stay on each side of the current one, `boundaries` pages
 * stay at each end. A long list always has the same number of items
 * (2 * siblings + 2 * boundaries + 3), so the bar does not change width while
 * you click through it. The dots always stand for at least two pages: a single
 * hidden page is shown as itself. No pages (or a bad count) gives an empty list.
 *
 *   pageRange(10, 20)  ->  [1, DOTS, 9, 10, 11, DOTS, 20]
 */
export function pageRange(page, total, siblings = 1, boundaries = 1) {
  const n = count(total);
  if (n < 1) return [];
  const current = clampPage(page, n);
  const s = small(siblings, 1);
  const b = small(boundaries, 1);

  const slots = 2 * s + 2 * b + 3;
  if (n <= slots) return range(1, n);

  const left = Math.max(current - s, b + 1);
  const right = Math.min(current + s, n - b);
  const dotsLeft = left > b + 2;
  const dotsRight = right < n - b - 1;
  const edge = 2 * s + b + 2; // pages shown next to the only dots

  if (!dotsLeft) return [...range(1, edge), DOTS, ...range(n - b + 1, n)];
  if (!dotsRight) return [...range(1, b), DOTS, ...range(n - edge + 1, n)];
  return [
    ...range(1, b),
    DOTS,
    ...range(left, right),
    DOTS,
    ...range(n - b + 1, n),
  ];
}

/** How many pages `total` rows make at `pageSize` rows a page (0 for no rows). */
export function pagesFor(total, pageSize) {
  const rows = count(total);
  const size = Math.max(1, count(pageSize));
  return Math.ceil(rows / size);
}

/**
 * The rows a page shows, counted from 1: `{ from, to, total }`. The last page
 * can be short, and with no rows `from` and `to` are 0.
 */
export function rowRange(page, pageSize, total) {
  const rows = count(total);
  if (rows === 0) return { from: 0, to: 0, total: 0 };
  const size = Math.max(1, count(pageSize));
  const now = clampPage(page, pagesFor(rows, size));
  const from = (now - 1) * size + 1;
  return { from, to: Math.min(now * size, rows), total: rows };
}

/**
 * The page to show after the page size changes, so the first row on screen
 * stays on screen: row 21 is on page 3 at 10 a page and on page 2 at 25.
 */
export function pageAfterResize(page, oldSize, newSize) {
  const before = Math.max(1, count(oldSize));
  const after = Math.max(1, count(newSize));
  const firstRow = (Math.max(1, count(page)) - 1) * before;
  return Math.floor(firstRow / after) + 1;
}
