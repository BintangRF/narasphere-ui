// The logic behind DataTable, with no React: reading a cell, sorting,
// searching, filtering and slicing a page. Tested in scripts/datatable.test.mjs.

/** A value that sorts last and matches no filter: nothing to show. */
export const isNil = (v) =>
  v === null ||
  v === undefined ||
  v === "" ||
  (typeof v === "number" && Number.isNaN(v)) ||
  (v instanceof Date && Number.isNaN(v.getTime()));

/** `a.b.c` read from an object; a missing step gives undefined. */
export function getByPath(obj, path) {
  if (obj == null) return undefined;
  if (typeof path !== "string" || !path.includes(".")) return obj[path];
  let value = obj;
  for (const step of path.split(".")) {
    if (value == null) return undefined;
    value = value[step];
  }
  return value;
}

/**
 * The columns as the table works with them: each gets `get(row)`, the way to
 * read its value (a function, a path, or the key), once, so the rest of the
 * code never has to ask again. Columns without a key are dropped.
 */
export function resolveColumns(
  columns,
  resolveFilter = () => null,
  { groupable = false } = {},
) {
  const out = [];
  const seen = new Set();
  for (const col of columns ?? []) {
    if (!col || col.key == null || col.key === "") continue;
    const key = String(col.key);
    if (seen.has(key)) continue;
    seen.add(key);
    const acc = col.accessor;
    const get =
      typeof acc === "function"
        ? acc
        : typeof acc === "string"
          ? (row) => getByPath(row, acc)
          : (row) => getByPath(row, key);
    out.push({
      ...col,
      key,
      get,
      // The table's `groupBy` makes every column groupable; a column says no
      // with `groupable: false` (or yes, on its own, with `groupable: true`).
      groupable: col.groupable ?? groupable,
      filterDef: col.filter ? resolveFilter(col.filter, col) : null,
    });
  }
  return out;
}

// ---- sorting ----

/** Cycle for one column: none, ascending, descending, none. */
export function nextDirection(current) {
  return current === "asc" ? "desc" : current === "desc" ? null : "asc";
}

/**
 * The sort after a click on a column header. A plain click sorts by that
 * column only; with `multi` (Shift) the column is added, or cycled in place.
 */
export function toggleSort(sort, key, multi = false) {
  const list = Array.isArray(sort) ? sort : [];
  const index = list.findIndex((s) => s.key === key);
  const next = nextDirection(index >= 0 ? list[index].dir : null);
  if (!multi) return next ? [{ key, dir: next }] : [];
  if (index < 0) return [...list, { key, dir: "asc" }];
  if (!next) return list.filter((_, i) => i !== index);
  return list.map((s, i) => (i === index ? { key, dir: next } : s));
}

/** `Intl.Collator`, made once: much faster than localeCompare for each pair. */
export const makeCollator = (locale) =>
  new Intl.Collator(locale, { numeric: true, sensitivity: "base" });

/** Compare two values that are not empty: numbers, dates, booleans, text. */
export function compareValues(a, b, collator) {
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (a instanceof Date && b instanceof Date) return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return a - b;
  return collator.compare(String(a), String(b));
}

/**
 * Sort rows by a list of `{ key, dir }`. Stable. Empty values go last in both
 * directions. A column's own `sortFn(a, b, rowA, rowB)` replaces the default
 * comparison. Columns that are unknown or not sortable are ignored. The
 * array that comes in is not changed.
 */
export function sortRows(rows, sort, columns, collator) {
  const by = new Map(columns.map((c) => [c.key, c]));
  const keys = (sort ?? [])
    .map((s) => ({ col: by.get(s.key), desc: s.dir === "desc" }))
    .filter((s) => s.col && s.col.sortable !== false);
  if (keys.length === 0 || rows.length < 2) return rows;

  // Read each value once, not once per comparison.
  const values = keys.map((k) => rows.map((r) => k.col.get(r)));
  const order = Array.from({ length: rows.length }, (_, i) => i);
  order.sort((i, j) => {
    for (let k = 0; k < keys.length; k++) {
      const a = values[k][i];
      const b = values[k][j];
      const aNil = isNil(a);
      const bNil = isNil(b);
      if (aNil || bNil) {
        if (aNil && bNil) continue;
        return aNil ? 1 : -1;
      }
      const { col, desc } = keys[k];
      const diff = col.sortFn
        ? col.sortFn(a, b, rows[i], rows[j])
        : compareValues(a, b, collator);
      if (diff) return desc ? -diff : diff;
    }
    return i - j;
  });
  return order.map((i) => rows[i]);
}

// ---- search ----

/** Lowercase text without accents, so "jose" finds "José". */
export const fold = (text) =>
  String(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const asText = (v) =>
  isNil(v)
    ? ""
    : v instanceof Date
      ? v.toISOString().slice(0, 10)
      : typeof v === "object"
        ? ""
        : String(v);

/**
 * One folded string per row, for the columns that can be searched. Built once
 * per `data`, so typing in the search box does not read every cell again.
 * A column's `searchText(row)` replaces what is searched in it.
 */
export function buildSearchIndex(rows, columns) {
  const cols = columns.filter((c) => c.searchable !== false);
  return rows.map((row) => {
    let text = "";
    for (const col of cols) {
      const part = col.searchText ? col.searchText(row) : col.get(row);
      text += asText(part) + "\n";
    }
    return fold(text);
  });
}

/** The words of a search; every word has to be found (in any column). */
export const searchTerms = (query) => fold(query).split(/\s+/).filter(Boolean);

// ---- the whole pipeline ----

/**
 * The rows after search and column filters (the cheapest steps), so the sort
 * only sees what is left. `index` comes from buildSearchIndex(rows, columns).
 */
export function filterRows(rows, columns, { search, filters, index }) {
  const terms = searchTerms(search ?? "");
  const active = columns.filter((c) => {
    const value = filters?.[c.key];
    return c.filterDef && value !== undefined && !c.filterDef.isEmpty(value);
  });
  if (terms.length === 0 && active.length === 0) return rows;
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (terms.length) {
      const text = index[i];
      let ok = true;
      for (const t of terms) {
        if (!text.includes(t)) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
    }
    let pass = true;
    for (const col of active) {
      if (!col.filterDef.match(col.get(row), filters[col.key], row)) {
        pass = false;
        break;
      }
    }
    if (pass) out.push(row);
  }
  return out;
}

/** The rows of one page. Out of range gives the last page, never nothing. */
export function pageSlice(rows, page, pageSize) {
  const size = Math.max(1, Math.trunc(Number(pageSize)) || 1);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(Math.trunc(Number(page)) || 1, 1), pages);
  return rows.slice((p - 1) * size, p * size);
}

// ---- grouping ----

/** The text that tells two values apart as one group; empty values share "". */
export const groupKeyOf = (v) =>
  isNil(v)
    ? ""
    : v instanceof Date
      ? `d${v.getTime()}`
      : typeof v === "object"
        ? JSON.stringify(v)
        : String(v);

/**
 * The rows in groups by the value of a column: `[{ key, value, rows }]`, the
 * groups in the order their first row has in `rows`, and the rows of a group
 * in the order they have in `rows` (so a sort inside the groups is kept).
 */
export function groupRows(rows, col) {
  const groups = new Map();
  for (const row of rows) {
    const value = col.get(row);
    const key = groupKeyOf(value);
    let g = groups.get(key);
    if (!g) {
      g = { key, value, rows: [] };
      groups.set(key, g);
    }
    g.rows.push(row);
  }
  return [...groups.values()];
}

/**
 * The rows of a page cut into runs of the same group, in order. Rows that
 * come grouped (the output of groupRows) give one run per group on the page.
 * `start` is the place of the run's first row in `rows`.
 */
export function runsOf(rows, col) {
  const runs = [];
  rows.forEach((row, i) => {
    const value = col.get(row);
    const key = groupKeyOf(value);
    const last = runs[runs.length - 1];
    if (last && last.key === key) last.rows.push(row);
    else runs.push({ key, value, start: i, rows: [row] });
  });
  return runs;
}

// ---- cards (the phone layout) ----

/**
 * The fields of a card, in the order of the columns that are shown: each is
 * `{ col, kind }` with kind "title" (a heading), "stack" (label above value)
 * or "row" (label and value on one line). A column says it with `card`, and
 * `card: false` leaves it out. The first column is the title unless another
 * one is.
 */
export function cardLayout(columns) {
  const shown = columns.filter((c) => c.card !== false);
  const named = shown.some((c) => c.card === "title");
  return shown.map((col, i) => ({
    col,
    kind:
      col.card === "title" || col.card === "stack" || col.card === "row"
        ? col.card
        : !named && i === 0
          ? "title"
          : "row",
  }));
}

/** How many fields a card shows before "+N more" (all when it is no number >= 1). */
export function cardCap(value, total) {
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, total) : total;
}

// ---- the state ----

/** Same filters? (Used to skip a state change that changes nothing.) */
export function sameState(a, b) {
  if (a === b) return true;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (a[k] === b[k]) continue;
    if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) return false;
  }
  return true;
}

/**
 * Apply a change to the state. Changing the search, a filter or the page size
 * goes back to page 1 (unless the change says which page), because the page
 * you were on may not exist any more. A change that changes nothing returns
 * the same object.
 */
export function applyPatch(state, patch) {
  const next = { ...state, ...patch };
  const resets =
    patch.search !== undefined ||
    patch.filters !== undefined ||
    patch.pageSize !== undefined ||
    patch.groupBy !== undefined ||
    patch.sort !== undefined;
  if (resets && patch.page === undefined) next.page = 1;
  return sameState(state, next) ? state : next;
}

/**
 * The column visibility after "select all" (`show`) or "deselect all": every
 * column that can be hidden is shown, or hidden. The table never ends up with
 * no column: if nothing else is left, the first column that can be hidden
 * stays. `columns` come in the order they are shown.
 */
export function setAllVisibility(columns, visibility, show) {
  const next = { ...visibility };
  const hideable = columns.filter((c) => c.hideable !== false);
  for (const c of hideable) {
    if (show) delete next[c.key];
    else next[c.key] = false;
  }
  if (!show && hideable.length && columns.every((c) => next[c.key] === false))
    delete next[hideable[0].key];
  return next;
}

/** Hidden columns of the columns' own `defaultHidden`. */
export function defaultVisibility(columns) {
  const out = {};
  for (const c of columns) if (c.defaultHidden) out[c.key] = false;
  return out;
}

export function createDefaultState(columns, { pageSize = 10 } = {}) {
  return {
    page: 1,
    pageSize,
    sort: [],
    search: "",
    filters: {},
    groupBy: "",
    columnVisibility: defaultVisibility(columns),
    columnOrder: [],
    columnWidths: {},
    selection: [],
  };
}

/** The filters without the empty ones. */
export function cleanFilters(filters, columns) {
  const out = {};
  for (const c of columns) {
    const v = filters?.[c.key];
    if (c.filterDef && v !== undefined && !c.filterDef.isEmpty(v))
      out[c.key] = v;
  }
  return out;
}

// ---- selection ----

/** Add or remove ids from a selection list; the order of the list is kept. */
export function toggleIds(selection, ids, on) {
  const set = new Set(selection);
  if (on) for (const id of ids) set.add(id);
  else for (const id of ids) set.delete(id);
  return [...set];
}

/** none, some or all of `ids` are in the Set. */
export function selectionState(selected, ids) {
  if (ids.length === 0) return "none";
  let n = 0;
  for (const id of ids) if (selected.has(id)) n++;
  return n === 0 ? "none" : n === ids.length ? "all" : "some";
}

// ---- column order, width and pins ----

/**
 * The columns in the order of `order` (a list of keys). A key that is not in
 * the list keeps its place after the named ones; a key that is no longer a
 * column is ignored. Columns pinned to the start always come first and the
 * ones pinned to the end last, so a pin stays at its edge whatever the order.
 */
export function orderColumns(columns, order) {
  let list = columns;
  if (Array.isArray(order) && order.length > 0) {
    const left = new Map(columns.map((c) => [c.key, c]));
    list = [];
    for (const key of order) {
      const col = left.get(key);
      if (col) {
        list.push(col);
        left.delete(key);
      }
    }
    for (const col of columns) if (left.has(col.key)) list.push(col);
  }
  if (!list.some((c) => c.pin === "start" || c.pin === "end")) return list;
  return [
    ...list.filter((c) => c.pin === "start"),
    ...list.filter((c) => c.pin !== "start" && c.pin !== "end"),
    ...list.filter((c) => c.pin === "end"),
  ];
}

/** `key` moved to the place of `target` (the rest shift by one). */
export function moveKey(keys, key, target) {
  const from = keys.indexOf(key);
  const to = keys.indexOf(target);
  if (from < 0 || to < 0 || from === to) return keys;
  const out = keys.slice();
  out.splice(from, 1);
  out.splice(to, 0, key);
  return out;
}

/** `key` moved one step (-1 or +1) among the keys that can be seen. */
export function stepKey(keys, shown, key, delta) {
  const target = shown[shown.indexOf(key) + delta];
  return target === undefined || shown.indexOf(key) < 0
    ? keys
    : moveKey(keys, key, target);
}

export const MIN_WIDTH = 3;
export const MAX_WIDTH = 80;

/** A width in rem, kept between the least and the most, in steps of 0.25. */
export const clampWidth = (rem) =>
  Math.min(
    MAX_WIDTH,
    Math.max(MIN_WIDTH, Math.round((Number(rem) || MIN_WIDTH) * 4) / 4),
  );

/** The width of a column in rem: the one it was given, else its `width` if that is in rem. */
export function widthRem(col, widths) {
  const w = widths?.[col.key];
  if (typeof w === "number" && Number.isFinite(w) && w > 0) return w;
  const m = /^\s*(\d*\.?\d+)\s*rem\s*$/.exec(col.width ?? "");
  return m ? Number(m[1]) : null;
}

/**
 * Where each pinned column sticks, in rem from its edge, and the width in rem
 * it must have (null when it was not given one). `lead` cells of 3rem
 * come before the columns and `actions` after them. A pinned column needs a
 * width in rem to place the next pinned column of the same side; `missing`
 * lists the ones that lack it.
 */
export function pinLayout(columns, widths, { lead = 0, actions = false } = {}) {
  const map = {};
  const missing = [];
  let at = lead * 3;
  const starts = columns.filter((c) => c.pin === "start");
  starts.forEach((col, i) => {
    const w = widthRem(col, widths);
    map[col.key] = { side: "start", offset: at, width: w };
    if (w === null && i < starts.length - 1) missing.push(col.key);
    at += w ?? 0;
  });
  at = actions ? 3 : 0;
  const ends = columns.filter((c) => c.pin === "end").reverse();
  ends.forEach((col, i) => {
    const w = widthRem(col, widths);
    map[col.key] = { side: "end", offset: at, width: w };
    if (w === null && i < ends.length - 1) missing.push(col.key);
    at += w ?? 0;
  });
  return { map, missing };
}

// ---- saved views ----

/** What a saved view keeps: how the table looks, not where you are in it. */
export const VIEW_KEYS = [
  "sort",
  "search",
  "filters",
  "columnVisibility",
  "columnOrder",
  "columnWidths",
  "groupBy",
  "pageSize",
];

const VIEW_EMPTY = {
  sort: [],
  search: "",
  filters: {},
  columnVisibility: {},
  columnOrder: [],
  columnWidths: {},
  groupBy: "",
};

/** The part of a state that a view keeps. */
export function viewOf(state) {
  const out = {};
  for (const k of VIEW_KEYS) out[k] = state?.[k] ?? VIEW_EMPTY[k];
  return out;
}

/** The change that shows a view: only the parts the view has; page 1. */
export function viewPatch(view, columns) {
  const patch = { page: 1 };
  for (const k of VIEW_KEYS) {
    if (view?.[k] === undefined) continue;
    patch[k] = k === "filters" ? cleanFilters(view[k], columns) : view[k];
  }
  return patch;
}

/** Is the state showing this view? */
export function isView(state, view, columns) {
  const mine = viewOf(state);
  for (const k of VIEW_KEYS) {
    if (view?.[k] === undefined) continue;
    const same = (v) =>
      JSON.stringify(k === "filters" ? cleanFilters(v, columns) : v);
    if (same(mine[k]) !== same(view[k])) return false;
  }
  return true;
}

// ---- CSV ----

/** A value for a file: a number, a boolean, a date or text; null when empty. */
export function fileValue(value) {
  if (isNil(value)) return null;
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (value instanceof Date) return value;
  return asText(value) || JSON.stringify(value) || null;
}
