// Unit tests for the logic behind DataTable (no React, no DOM): sort, search,
// filters, state changes, CSV and the address bar. Run with `npm test`.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyPatch,
  buildSearchIndex,
  clampWidth,
  createDefaultState,
  isView,
  moveKey,
  orderColumns,
  pinLayout,
  stepKey,
  viewOf,
  viewPatch,
  widthRem,
  cardCap,
  cardLayout,
  filterRows,
  groupKeyOf,
  groupRows,
  makeCollator,
  runsOf,
  pageSlice,
  resolveColumns,
  selectionState,
  setAllVisibility,
  sortRows,
  toggleIds,
  toggleSort,
} from "../src/components/DataTable/core.js";
// The CSV helpers are a file of the docs for people to copy, not the library.
import { parseCsv, toCsv } from "../docs/src/examples/datatable/csv.js";
import {
  columnName,
  excelDate,
  toXlsx,
  zip,
} from "../src/components/DataTable/xlsx.js";
import {
  dateRangeCore,
  multiSelectCore,
  resolveFilter,
} from "../src/components/DataTable/filterDefs.js";
import {
  normalizeUrlOptions,
  parseState,
  serializeState,
  writeSearch,
} from "../src/components/DataTable/urlState.js";

const collator = makeCollator("en");
const cols = (list) => resolveColumns(list, resolveFilter);

const rows = [
  { id: 1, name: "Bob", age: 30, paid: true, status: "open", on: "2026-01-10" },
  {
    id: 2,
    name: "anna",
    age: 25,
    paid: false,
    status: "paid",
    on: "2026-02-01",
  },
  {
    id: 3,
    name: "Cara",
    age: null,
    paid: true,
    status: "open",
    on: "2026-03-05",
  },
  {
    id: 4,
    name: "José",
    age: 41,
    paid: false,
    status: "void",
    on: "2026-01-31",
  },
];
const columns = cols([
  { key: "name", header: "Name", filter: "text" },
  { key: "age", header: "Age", filter: "number" },
  { key: "paid", header: "Paid", filter: "boolean" },
  {
    key: "status",
    header: "Status",
    filter: "select",
    filterOptions: [{ value: "open", label: "Open" }],
  },
  { key: "on", header: "Date", filter: dateRangeCore },
]);
const ids = (list) => list.map((r) => r.id);
const sorted = (sort, list = rows) =>
  ids(sortRows(list, sort, columns, collator));

// ---- sorting ----
test("sortRows: text ignores case, numbers are numbers, empty goes last", () => {
  assert.deepEqual(sorted([{ key: "name", dir: "asc" }]), [2, 1, 3, 4]);
  assert.deepEqual(sorted([{ key: "name", dir: "desc" }]), [4, 3, 1, 2]);
  assert.deepEqual(sorted([{ key: "age", dir: "asc" }]), [2, 1, 4, 3]);
  // empty stays last when descending too
  assert.deepEqual(sorted([{ key: "age", dir: "desc" }]), [4, 1, 2, 3]);
});

test("sortRows: numbers inside text sort naturally", () => {
  const list = [
    { id: 1, n: "INV-10" },
    { id: 2, n: "INV-9" },
    { id: 3, n: "INV-100" },
  ];
  const c = cols([{ key: "n" }]);
  assert.deepEqual(
    ids(sortRows(list, [{ key: "n", dir: "asc" }], c, collator)),
    [2, 1, 3],
  );
});

test("sortRows: stable, with a second key, and the input is not changed", () => {
  const list = [
    { id: 1, g: "a", v: 2 },
    { id: 2, g: "b", v: 1 },
    { id: 3, g: "a", v: 1 },
    { id: 4, g: "b", v: 1 },
  ];
  const c = cols([{ key: "g" }, { key: "v" }]);
  const copy = [...list];
  const out = sortRows(
    list,
    [
      { key: "g", dir: "asc" },
      { key: "v", dir: "asc" },
    ],
    c,
    collator,
  );
  assert.deepEqual(ids(out), [3, 1, 2, 4]);
  assert.deepEqual(list, copy);
  // same value everywhere: the order stays as it was
  assert.deepEqual(
    ids(sortRows(list, [{ key: "v", dir: "desc" }], c, collator)),
    [1, 2, 3, 4],
  );
});

test("sortRows: dates, booleans and a custom sortFn", () => {
  const list = [
    { id: 1, d: new Date(2026, 5, 1), b: true },
    { id: 2, d: new Date(2025, 5, 1), b: false },
  ];
  const c = cols([{ key: "d" }, { key: "b" }]);
  assert.deepEqual(
    ids(sortRows(list, [{ key: "d", dir: "asc" }], c, collator)),
    [2, 1],
  );
  assert.deepEqual(
    ids(sortRows(list, [{ key: "b", dir: "desc" }], c, collator)),
    [1, 2],
  );
  const custom = cols([
    { key: "id", sortFn: (a, b) => (a % 2) - (b % 2) || a - b },
  ]);
  const nums = [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
  assert.deepEqual(
    ids(sortRows(nums, [{ key: "id", dir: "asc" }], custom, collator)),
    [2, 4, 1, 3],
  );
});

test("sortRows: an unknown or not sortable column is ignored", () => {
  assert.equal(
    sortRows(rows, [{ key: "nope", dir: "asc" }], columns, collator),
    rows,
  );
  const c = cols([{ key: "name", sortable: false }]);
  assert.equal(
    sortRows(rows, [{ key: "name", dir: "asc" }], c, collator),
    rows,
  );
});

test("toggleSort: none, asc, desc, none; Shift adds a column", () => {
  let s = toggleSort([], "a");
  assert.deepEqual(s, [{ key: "a", dir: "asc" }]);
  s = toggleSort(s, "a");
  assert.deepEqual(s, [{ key: "a", dir: "desc" }]);
  assert.deepEqual(toggleSort(s, "a"), []);
  assert.deepEqual(toggleSort(s, "b"), [{ key: "b", dir: "asc" }]);
  assert.deepEqual(toggleSort(s, "b", true), [
    { key: "a", dir: "desc" },
    { key: "b", dir: "asc" },
  ]);
  assert.deepEqual(
    toggleSort(
      [
        { key: "a", dir: "desc" },
        { key: "b", dir: "asc" },
      ],
      "a",
      true,
    ),
    [{ key: "b", dir: "asc" }],
  );
});

// ---- search and filters ----
const filtered = (opts) =>
  ids(
    filterRows(rows, columns, {
      index: buildSearchIndex(rows, columns),
      ...opts,
    }),
  );

test("search: every word, any column, no accents, no case", () => {
  assert.deepEqual(filtered({ search: "jose" }), [4]);
  assert.deepEqual(filtered({ search: "ANNA" }), [2]);
  assert.deepEqual(filtered({ search: "open bob" }), [1]);
  assert.deepEqual(filtered({ search: "  " }), [1, 2, 3, 4]);
  assert.deepEqual(filtered({ search: "zzz" }), []);
  assert.deepEqual(filtered({ search: "2026-03" }), [3]);
});

test("search: a column can opt out or bring its own text", () => {
  const c = cols([
    { key: "name", searchable: false },
    { key: "status", searchText: (r) => r.status.toUpperCase() },
  ]);
  const index = buildSearchIndex(rows, c);
  assert.deepEqual(ids(filterRows(rows, c, { search: "bob", index })), []);
  assert.deepEqual(ids(filterRows(rows, c, { search: "void", index })), [4]);
});

test("filters: text, select, boolean, number, date range", () => {
  assert.deepEqual(filtered({ filters: { name: "o" } }), [1, 4]);
  assert.deepEqual(filtered({ filters: { status: "open" } }), [1, 3]);
  assert.deepEqual(filtered({ filters: { paid: false } }), [2, 4]);
  assert.deepEqual(filtered({ filters: { age: { min: 26 } } }), [1, 4]);
  assert.deepEqual(
    filtered({ filters: { age: { min: 25, max: 30 } } }),
    [1, 2],
  );
  assert.deepEqual(
    filtered({ filters: { on: { from: "2026-01-15", to: "2026-02-28" } } }),
    [2, 4],
  );
  assert.deepEqual(filtered({ filters: { on: { to: "2026-01-10" } } }), [1]);
});

test("filters: combined with search, and an empty one filters nothing", () => {
  assert.deepEqual(filtered({ search: "o", filters: { paid: true } }), [1, 3]);
  assert.deepEqual(
    filtered({ filters: { name: "  ", age: {}, status: "" } }),
    [1, 2, 3, 4],
  );
});

test("multiSelect filter matches any of the values", () => {
  const c = cols([{ key: "status", filter: multiSelectCore }]);
  const index = buildSearchIndex(rows, c);
  const out = filterRows(rows, c, {
    filters: { status: ["open", "void"] },
    index,
  });
  assert.deepEqual(ids(out), [1, 3, 4]);
});

test("an unknown filter is ignored, not a crash", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    const c = cols([{ key: "name", filter: "fancy" }]);
    assert.equal(c[0].filterDef, null);
    assert.deepEqual(
      ids(filterRows(rows, c, { filters: { name: "x" }, index: [] })),
      [1, 2, 3, 4],
    );
  } finally {
    console.warn = warn;
  }
});

// ---- pages ----
test("pageSlice: a page, the short last page, a page out of range", () => {
  const list = Array.from({ length: 25 }, (_, i) => i + 1);
  assert.deepEqual(pageSlice(list, 1, 10), list.slice(0, 10));
  assert.deepEqual(pageSlice(list, 3, 10), [21, 22, 23, 24, 25]);
  assert.deepEqual(pageSlice(list, 9, 10), [21, 22, 23, 24, 25]);
  assert.deepEqual(pageSlice(list, "x", 10), list.slice(0, 10));
  assert.deepEqual(pageSlice([], 1, 10), []);
});

// ---- state ----
test("applyPatch: filter, search, sort and size go back to page 1", () => {
  const base = { ...createDefaultState(columns), page: 4 };
  assert.equal(applyPatch(base, { search: "x" }).page, 1);
  assert.equal(applyPatch(base, { filters: { name: "x" } }).page, 1);
  assert.equal(applyPatch(base, { pageSize: 25 }).page, 1);
  assert.equal(
    applyPatch(base, { sort: [{ key: "name", dir: "asc" }] }).page,
    1,
  );
  assert.equal(applyPatch(base, { pageSize: 25, page: 2 }).page, 2);
  assert.equal(applyPatch(base, { columnVisibility: { name: false } }).page, 4);
  assert.equal(applyPatch(base, { page: 5 }).page, 5);
});

test("applyPatch: a change that changes nothing keeps the same object", () => {
  const base = createDefaultState(columns);
  assert.equal(applyPatch(base, { page: 1 }), base);
  assert.equal(applyPatch(base, { filters: {}, sort: [] }), base);
  assert.notEqual(applyPatch(base, { search: "a" }), base);
});

test("selection helpers", () => {
  assert.deepEqual(toggleIds(["a"], ["b", "c"], true), ["a", "b", "c"]);
  assert.deepEqual(toggleIds(["a", "b"], ["a"], false), ["b"]);
  const set = new Set(["1", "2"]);
  assert.equal(selectionState(set, []), "none");
  assert.equal(selectionState(set, ["3"]), "none");
  assert.equal(selectionState(set, ["1", "3"]), "some");
  assert.equal(selectionState(set, ["1", "2"]), "all");
});

// ---- CSV ----
test("toCsv: quotes, line breaks, empty cells, and a formula is neutralised", () => {
  const c = cols([
    { key: "a", header: "Name" },
    { key: "b", header: "B" },
  ]);
  const out = toCsv(
    [
      { a: 'say "hi", ok', b: null },
      { a: "=SUM(A1)", b: 5 },
      { a: "line\nbreak", b: -3 },
    ],
    c,
  );
  assert.equal(
    out,
    ["Name,B", '"say ""hi"", ok",', "'=SUM(A1),5", '"line\nbreak",-3'].join(
      "\r\n",
    ),
  );
});

// ---- the address bar ----
const ctxFor = (list, extra = {}) => {
  const c = cols(list);
  const defaults = createDefaultState(c, { pageSize: extra.pageSize ?? 10 });
  return {
    columns: c,
    defaults,
    prefix: "",
    include: [],
    pageSizes: [10, 25, 50],
    ...extra,
  };
};
const urlCols = [
  { key: "name", filter: "text" },
  { key: "age", filter: "number" },
  { key: "paid", filter: "boolean" },
  { key: "status", filter: "select" },
  { key: "on", filter: dateRangeCore },
  { key: "tags", filter: multiSelectCore },
  { key: "email" },
  { key: "phone" },
];

test("url: group is written and read back, and only a groupable column can be named", () => {
  const list = [{ key: "status", groupable: true }, { key: "name" }];
  const ctx = ctxFor(list);
  const state = { ...ctx.defaults, groupBy: "status" };
  const text = writeSearch("", serializeState(state, ctx), "");
  assert.equal(text, "group=status");
  assert.equal(parseState(text, ctx).groupBy, "status");
  // a column that does not offer grouping, or one that is not there
  assert.equal(parseState("group=name", ctx).groupBy, "");
  assert.equal(parseState("group=nope", ctx).groupBy, "");
  // leaving the grouping when the default is grouped
  const grouped = { ...ctx, defaults: { ...ctx.defaults, groupBy: "status" } };
  assert.deepEqual(serializeState(grouped.defaults, grouped), []);
  const off = { ...grouped.defaults, groupBy: "" };
  assert.equal(writeSearch("", serializeState(off, grouped), ""), "group=");
  assert.equal(parseState("group=", grouped).groupBy, "");
});

test("parseCsv: quotes, commas and line breaks inside quotes, any line ending, a BOM", () => {
  const text =
    '\uFEFFName,Note\r\n"Lee, Ann","say ""hi"""\n"two\nlines",x\r\n\r\nlast,';
  assert.deepEqual(parseCsv(text), {
    header: ["Name", "Note"],
    rows: [
      ["Lee, Ann", 'say "hi"'],
      ["two\nlines", "x"],
      ["last", ""],
    ],
  });
  assert.deepEqual(parseCsv(""), { header: [], rows: [] });
  assert.deepEqual(parseCsv("a;b\n1;2", { delimiter: ";" }), {
    header: ["a", "b"],
    rows: [["1", "2"]],
  });
  // an empty quoted value is a line, not a blank one
  assert.deepEqual(parseCsv('a\n""\nb').rows, [[""], ["b"]]);
  // a line that is only a line ending is skipped; a last line without one is kept
  assert.deepEqual(parseCsv("a,b\n\n1,2").rows, [["1", "2"]]);
});

test("parseCsv reads back what toCsv writes, formula guard included", () => {
  const list = cols([
    { key: "name", header: "Name" },
    { key: "note", header: "Note, with comma" },
    { key: "n", header: "N" },
  ]);
  const data = [
    { name: 'Lee, "Ann"', note: "=SUM(A1)", n: 5 },
    { name: "two\nlines", note: "", n: -3 },
  ];
  const back = parseCsv(toCsv(data, list));
  assert.deepEqual(back.header, ["Name", "Note, with comma", "N"]);
  assert.deepEqual(back.rows, [
    ['Lee, "Ann"', "=SUM(A1)", "5"],
    ["two\nlines", "", "-3"],
  ]);
});

test("cardLayout: the first column is the title unless another says so; card: false leaves one out", () => {
  const list = cols([
    { key: "a" },
    { key: "b", card: "stack" },
    { key: "c", card: false },
    { key: "d" },
  ]);
  assert.deepEqual(
    cardLayout(list).map((f) => [f.col.key, f.kind]),
    [
      ["a", "title"],
      ["b", "stack"],
      ["d", "row"],
    ],
  );
  const named = cols([{ key: "a" }, { key: "b", card: "title" }]);
  assert.deepEqual(
    cardLayout(named).map((f) => [f.col.key, f.kind]),
    [
      ["a", "row"],
      ["b", "title"],
    ],
  );
  // the title column left out: the next one is the title
  const first = cols([{ key: "a", card: false }, { key: "b" }, { key: "c" }]);
  assert.equal(cardLayout(first)[0].kind, "title");
  assert.deepEqual(cardLayout([]), []);
});

test("cardCap: how many fields show before +N more", () => {
  assert.equal(cardCap(6, 10), 6);
  assert.equal(cardCap(6, 4), 4);
  assert.equal(cardCap(0, 10), 10);
  assert.equal(cardCap(undefined, 10), 10);
  assert.equal(cardCap("3", 10), 3);
  assert.equal(cardCap(Infinity, 7), 7);
});

test("resolveColumns: groupable follows the table's groupBy, and a column can say its own", () => {
  const list = [
    { key: "a" },
    { key: "b", groupable: false },
    { key: "c", groupable: true },
  ];
  const off = resolveColumns(list);
  assert.deepEqual(
    off.map((c) => c.groupable),
    [false, false, true],
  );
  const on = resolveColumns(list, undefined, { groupable: true });
  assert.deepEqual(
    on.map((c) => c.groupable),
    [true, false, true],
  );
});

test("groupRows: groups in the order of the first row, rows keep their order", () => {
  const status = columns.find((c) => c.key === "status");
  const groups = groupRows(rows, status);
  assert.deepEqual(
    groups.map((g) => [g.key, ids(g.rows)]),
    [
      ["open", [1, 3]],
      ["paid", [2]],
      ["void", [4]],
    ],
  );
  // empty values share one group, "", and dates tell apart by day
  const age = columns.find((c) => c.key === "age");
  assert.equal(groupRows(rows, age).find((g) => g.key === "").rows.length, 1);
  assert.equal(groupKeyOf(null), "");
  assert.equal(groupKeyOf(undefined), groupKeyOf(""));
  assert.equal(groupKeyOf(new Date(5)), groupKeyOf(new Date(5)));
  assert.notEqual(groupKeyOf(new Date(5)), groupKeyOf(new Date(6)));
  assert.equal(groupKeyOf(false), "false");
  assert.deepEqual(groupRows([], status), []);
});

test("runsOf: a page of grouped rows is cut at each change of group", () => {
  const status = columns.find((c) => c.key === "status");
  const flat = groupRows(rows, status).flatMap((g) => g.rows);
  const runs = runsOf(flat, status);
  assert.deepEqual(
    runs.map((r) => [r.key, r.start, ids(r.rows)]),
    [
      ["open", 0, [1, 3]],
      ["paid", 2, [2]],
      ["void", 3, [4]],
    ],
  );
  // a page cut in the middle of a group starts with the rest of it
  const page = runsOf(flat.slice(1, 3), status);
  assert.deepEqual(
    page.map((r) => [r.key, r.start, ids(r.rows)]),
    [
      ["open", 0, [3]],
      ["paid", 1, [2]],
    ],
  );
  assert.deepEqual(runsOf([], status), []);
});

test("grouping state: groupBy goes back to page 1 and a view keeps it", () => {
  const s = { ...createDefaultState(columns), page: 3 };
  assert.equal(s.groupBy, "");
  const next = applyPatch(s, { groupBy: "status" });
  assert.equal(next.groupBy, "status");
  assert.equal(next.page, 1);
  assert.equal(applyPatch(next, { groupBy: "status" }), next);
  assert.equal(viewOf(next).groupBy, "status");
  assert.equal(viewPatch({ groupBy: "status" }, columns).groupBy, "status");
  assert.equal("groupBy" in viewPatch({ sort: [] }, columns), false);
  assert.equal(isView(next, { groupBy: "status" }, columns), true);
  assert.equal(isView(s, { groupBy: "status" }, columns), false);
});

test("setAllVisibility: shows or hides every column that can be hidden, never all of them", () => {
  const list = cols([
    { key: "a" },
    { key: "b", hideable: false },
    { key: "c" },
  ]);
  // hide all: the one that cannot be hidden stays
  assert.deepEqual(setAllVisibility(list, {}, false), { a: false, c: false });
  // show all: the hidden ones come back, a stranger key is left alone
  assert.deepEqual(setAllVisibility(list, { a: false, c: false }, true), {});
  assert.deepEqual(setAllVisibility(list, { x: false }, true), { x: false });
  // only hideable columns: the first one stays
  const all = cols([{ key: "a" }, { key: "c" }]);
  assert.deepEqual(setAllVisibility(all, {}, false), { c: false });
  assert.deepEqual(setAllVisibility([], {}, false), {});
  // the object that came in is not changed
  const before = { a: false };
  setAllVisibility(list, before, true);
  assert.deepEqual(before, { a: false });
});

test("url: the default state writes nothing", () => {
  const ctx = ctxFor(urlCols);
  assert.deepEqual(serializeState(ctx.defaults, ctx), []);
});

test("url: every feature writes and reads back the same", () => {
  const ctx = ctxFor(urlCols);
  const state = {
    ...ctx.defaults,
    page: 3,
    pageSize: 25,
    sort: [
      { key: "on", dir: "desc" },
      { key: "name", dir: "asc" },
    ],
    search: "anna lee",
    columnVisibility: { email: false, phone: false },
    filters: {
      status: "open",
      age: { min: 100, max: 500 },
      paid: true,
      on: { from: "2026-01-01", to: "2026-01-31" },
      tags: ["a,b", "c"],
      name: "x y",
    },
  };
  const entries = serializeState(state, ctx);
  const text = writeSearch("", entries, "");
  const back = parseState(text, ctx);
  assert.deepEqual(back, state);
  const params = new URLSearchParams(text);
  assert.equal(params.get("f.amount"), null);
  assert.equal(params.get("f.age"), "100..500");
  assert.equal(params.get("f.paid"), "true");
  assert.equal(params.get("f.on"), "2026-01-01..2026-01-31");
  assert.equal(params.get("sort"), "on.desc,name.asc");
  assert.equal(params.get("hide"), "email,phone");
  assert.equal(params.get("size"), "25");
});

test("url: open ended ranges and a column key with dots and commas", () => {
  const ctx = ctxFor([{ key: "a.b,c", filter: "number" }, { key: "x" }]);
  const state = {
    ...ctx.defaults,
    sort: [{ key: "a.b,c", dir: "asc" }],
    filters: { "a.b,c": { min: 5 } },
    columnVisibility: { x: false },
  };
  const text = writeSearch("", serializeState(state, ctx), "");
  assert.deepEqual(parseState(text, ctx), state);
  assert.deepEqual(parseState("f.a.b,c=..9", ctx).filters, {
    "a.b,c": { max: 9 },
  });
});

test("url: bad values fall back to the defaults", () => {
  const ctx = ctxFor(urlCols);
  const bad = parseState(
    "page=abc&size=7&sort=nope.asc,name.up,.asc&hide=ghost&f.age=x..y&f.paid=maybe&f.on=2026..&f.status=",
    ctx,
  );
  assert.deepEqual(bad, ctx.defaults);
  assert.equal(parseState("page=0", ctx).page, 1);
  assert.equal(parseState("page=-2", ctx).page, 1);
  assert.equal(parseState("page=2.5", ctx).page, 1);
  assert.equal(parseState("size=25", ctx).pageSize, 25);
  assert.equal(parseState("page=7", ctx).page, 7);
});

test("url: without pageSizes any size up to 1000 is allowed", () => {
  const ctx = ctxFor(urlCols, { pageSizes: undefined });
  assert.equal(parseState("size=37", ctx).pageSize, 37);
  assert.equal(parseState("size=5000", ctx).pageSize, 10);
});

test("url: maxPageSize is the most a size can be", () => {
  const ctx = ctxFor(urlCols, { pageSizes: undefined, maxPageSize: 200 });
  assert.equal(parseState("size=200", ctx).pageSize, 200);
  assert.equal(parseState("size=201", ctx).pageSize, 10);
  assert.equal(parseState("size=1000", ctx).pageSize, 10);
});

test("url: a prefix keeps two tables apart", () => {
  const ctx = ctxFor(urlCols, { prefix: "orders." });
  const state = { ...ctx.defaults, page: 2, filters: { status: "paid" } };
  const text = writeSearch(
    "page=9&tab=x",
    serializeState(state, ctx),
    "orders.",
  );
  assert.equal(new URLSearchParams(text).get("page"), "9");
  assert.equal(new URLSearchParams(text).get("tab"), "x");
  assert.equal(new URLSearchParams(text).get("orders.page"), "2");
  assert.equal(new URLSearchParams(text).get("orders.f.status"), "paid");
  assert.deepEqual(parseState(text, ctx), state);
  // The other table's parameters are not read, and not removed.
  const other = ctxFor(urlCols, { prefix: "invoices." });
  assert.deepEqual(parseState(text, other), other.defaults);
  const cleared = writeSearch(
    text,
    serializeState(ctx.defaults, ctx),
    "orders.",
  );
  assert.equal(cleared, "page=9&tab=x");
});

test("url: clearing something that has a default is written as empty", () => {
  const c = cols([
    { key: "name", defaultHidden: true },
    { key: "status", filter: "select" },
  ]);
  const defaults = {
    ...createDefaultState(c),
    sort: [{ key: "name", dir: "asc" }],
    filters: { status: "open" },
  };
  const ctx = {
    columns: c,
    defaults,
    prefix: "",
    include: [],
    pageSizes: [10],
  };
  assert.deepEqual(serializeState(defaults, ctx), []);
  const cleared = { ...defaults, sort: [], filters: {}, columnVisibility: {} };
  const text = writeSearch("", serializeState(cleared, ctx), "");
  assert.deepEqual(parseState(text, ctx), cleared);
});

test("url: selection stays out unless it is included", () => {
  const ctx = ctxFor(urlCols);
  const state = { ...ctx.defaults, selection: ["1", "2"] };
  assert.deepEqual(serializeState(state, ctx), []);
  const inc = { ...ctx, include: ["selection"] };
  const text = writeSearch("", serializeState(state, inc), "");
  assert.deepEqual(parseState(text, inc).selection, ["1", "2"]);
  assert.deepEqual(parseState(text, ctx).selection, []);
});

test("url: a custom filter without serialize or parse is skipped", () => {
  const custom = { type: "x", isEmpty: (v) => !v, match: () => true };
  const ctx = ctxFor([{ key: "a", filter: custom }]);
  const state = { ...ctx.defaults, filters: { a: "on" } };
  assert.deepEqual(serializeState(state, ctx), []);
  assert.deepEqual(parseState("f.a=on", ctx).filters, {});
});

test("url: options are read from true, a prefix or an object", () => {
  assert.equal(normalizeUrlOptions(false), null);
  assert.equal(normalizeUrlOptions(undefined), null);
  assert.equal(normalizeUrlOptions(true).prefix, "");
  assert.equal(normalizeUrlOptions("orders").prefix, "orders.");
  assert.equal(normalizeUrlOptions("orders.").prefix, "orders.");
  const o = normalizeUrlOptions({ prefix: "a", include: ["selection"] });
  assert.equal(o.prefix, "a.");
  assert.deepEqual(o.include, ["selection"]);
});

// ---- speed: a regression here is felt by every user ----
test("20,000 rows: search, filter, sort and a page in a fraction of a second", () => {
  const big = Array.from({ length: 20000 }, (_, i) => ({
    id: i,
    name: `Customer ${(i * 7919) % 20000}`,
    amount: (i * 31) % 997,
    status: ["open", "paid", "void"][i % 3],
    on: `2026-0${(i % 9) + 1}-1${i % 9}`,
  }));
  const c = cols([
    { key: "name" },
    { key: "amount", filter: "number" },
    { key: "status", filter: "select" },
    { key: "on", filter: dateRangeCore },
  ]);
  const t0 = performance.now();
  const index = buildSearchIndex(big, c);
  const found = filterRows(big, c, {
    search: "customer 1",
    filters: { status: "open", amount: { min: 100 } },
    index,
  });
  const out = sortRows(found, [{ key: "name", dir: "asc" }], c, collator);
  const page = pageSlice(out, 2, 25);
  const ms = performance.now() - t0;
  assert.equal(page.length, 25);
  assert.ok(ms < 1500, `took ${ms.toFixed(0)} ms`);
});

test("url: a select or multi-select value that is not an option is dropped", () => {
  const options = [{ value: "open" }, { value: "paid" }];
  const ctx = ctxFor([
    { key: "status", filter: "select", filterOptions: options },
    { key: "tags", filter: multiSelectCore, filterOptions: options },
  ]);
  assert.deepEqual(parseState("f.status=bad", ctx).filters, {});
  assert.deepEqual(parseState("f.status=paid", ctx).filters, {
    status: "paid",
  });
  assert.deepEqual(parseState("f.tags=open,bad,paid", ctx).filters, {
    tags: ["open", "paid"],
  });
  assert.deepEqual(parseState("f.tags=bad", ctx).filters, {});
});

// ---- column order, widths and pins ----
const keysOf = (list) => list.map((c) => c.key);
const abc = cols([{ key: "a" }, { key: "b" }, { key: "c" }, { key: "d" }]);

test("orderColumns: named keys first, the rest after, stale keys ignored", () => {
  assert.deepEqual(keysOf(orderColumns(abc, [])), ["a", "b", "c", "d"]);
  assert.deepEqual(keysOf(orderColumns(abc, ["c", "a"])), ["c", "a", "b", "d"]);
  assert.deepEqual(keysOf(orderColumns(abc, ["gone", "d", "d", "b"])), [
    "d",
    "b",
    "a",
    "c",
  ]);
});

test("orderColumns: pinned columns stay at their edge", () => {
  const pinned = cols([
    { key: "a" },
    { key: "b", pin: "end" },
    { key: "c", pin: "start" },
    { key: "d" },
  ]);
  assert.deepEqual(keysOf(orderColumns(pinned, [])), ["c", "a", "d", "b"]);
  assert.deepEqual(keysOf(orderColumns(pinned, ["b", "d", "a", "c"])), [
    "c",
    "d",
    "a",
    "b",
  ]);
});

test("moveKey and stepKey move one column and do not change the input", () => {
  const keys = ["a", "b", "c", "d"];
  assert.deepEqual(moveKey(keys, "a", "c"), ["b", "c", "a", "d"]);
  assert.deepEqual(moveKey(keys, "d", "b"), ["a", "d", "b", "c"]);
  assert.equal(moveKey(keys, "a", "a"), keys);
  assert.equal(moveKey(keys, "a", "nope"), keys);
  assert.deepEqual(keys, ["a", "b", "c", "d"]);
  // A hidden column between two shown ones is stepped over.
  assert.deepEqual(stepKey(keys, ["a", "c", "d"], "a", 1), [
    "b",
    "c",
    "a",
    "d",
  ]);
  assert.equal(stepKey(keys, ["a", "c"], "a", -1), keys);
  assert.equal(stepKey(keys, ["a", "c"], "c", 1), keys);
});

test("clampWidth keeps a width between the limits, in quarters", () => {
  assert.equal(clampWidth(1), 3);
  assert.equal(clampWidth(500), 80);
  assert.equal(clampWidth(10.1), 10);
  assert.equal(clampWidth(10.2), 10.25);
  assert.equal(clampWidth("x"), 3);
});

test("widthRem reads the chosen width, else a width in rem", () => {
  assert.equal(widthRem({ key: "a", width: "8rem" }, { a: 12 }), 12);
  assert.equal(widthRem({ key: "a", width: "8rem" }, {}), 8);
  assert.equal(widthRem({ key: "a", width: " 7.5 rem " }, undefined), 7.5);
  assert.equal(widthRem({ key: "a", width: "20%" }, {}), null);
  assert.equal(widthRem({ key: "a" }, { a: 0 }), null);
});

test("pinLayout places pinned columns from each edge", () => {
  const list = [
    { key: "a", pin: "start", width: "6rem" },
    { key: "b", pin: "start", width: "5rem" },
    { key: "c" },
    { key: "d", pin: "end", width: "7rem" },
    { key: "e", pin: "end" },
  ];
  const { map, missing } = pinLayout(list, {}, { lead: 2, actions: true });
  assert.deepEqual(map.a, { side: "start", offset: 6, width: 6 });
  assert.deepEqual(map.b, { side: "start", offset: 12, width: 5 });
  assert.deepEqual(map.e, { side: "end", offset: 3, width: null });
  assert.deepEqual(map.d, { side: "end", offset: 3, width: 7 });
  assert.equal(map.c, undefined);
  assert.deepEqual(missing, ["e"]);
});

test("pinLayout asks for a width only when another pin follows", () => {
  const one = pinLayout([{ key: "a", pin: "start" }, { key: "b" }], {});
  assert.deepEqual(one.missing, []);
  const two = pinLayout(
    [
      { key: "a", pin: "start" },
      { key: "b", pin: "start" },
    ],
    { a: 5 },
  );
  assert.deepEqual(two.missing, []);
  assert.equal(two.map.b.offset, 5);
});

test("a new state has an empty column order and no chosen widths", () => {
  const s = createDefaultState(abc);
  assert.deepEqual(s.columnOrder, []);
  assert.deepEqual(s.columnWidths, {});
  assert.equal(applyPatch(s, { columnOrder: [] }), s);
  assert.notEqual(applyPatch(s, { columnOrder: ["b"] }), s);
});

// ---- saved views ----
test("viewOf keeps how the table looks, not where you are", () => {
  const s = {
    ...createDefaultState(columns),
    page: 4,
    selection: ["1"],
    search: "x",
  };
  const v = viewOf(s);
  assert.equal("page" in v, false);
  assert.equal("selection" in v, false);
  assert.equal(v.search, "x");
  assert.deepEqual(v.columnOrder, []);
  assert.deepEqual(viewOf({}).sort, []);
});

test("viewPatch goes to page 1 and sets only what the view has", () => {
  const patch = viewPatch(
    { sort: [{ key: "age", dir: "desc" }], filters: { name: "a", gone: "z" } },
    columns,
  );
  assert.equal(patch.page, 1);
  assert.deepEqual(patch.sort, [{ key: "age", dir: "desc" }]);
  assert.deepEqual(patch.filters, { name: "a" });
  assert.equal("search" in patch, false);
  assert.equal("columnOrder" in patch, false);
});

test("isView is true when the state shows the view", () => {
  const base = createDefaultState(columns);
  const view = { sort: [{ key: "age", dir: "asc" }], search: "" };
  assert.equal(isView(base, view, columns), false);
  const shown = applyPatch(base, viewPatch(view, columns));
  assert.equal(isView(shown, view, columns), true);
  // Where you are does not matter.
  assert.equal(isView({ ...shown, page: 3 }, view, columns), true);
  assert.equal(
    isView({ ...shown, search: "a" }, { search: "" }, columns),
    false,
  );
});

// ---- xlsx ----
const readZip = (bytes) => {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const files = {};
  const dec = new TextDecoder();
  let at = 0;
  while (v.getUint32(at, true) === 0x04034b50) {
    const size = v.getUint32(at + 18, true);
    const nameLen = v.getUint16(at + 26, true);
    const name = dec.decode(bytes.subarray(at + 30, at + 30 + nameLen));
    files[name] = dec.decode(
      bytes.subarray(at + 30 + nameLen, at + 30 + nameLen + size),
    );
    at += 30 + nameLen + size;
  }
  return files;
};

test("columnName counts like a spreadsheet", () => {
  assert.equal(columnName(0), "A");
  assert.equal(columnName(25), "Z");
  assert.equal(columnName(26), "AA");
  assert.equal(columnName(701), "ZZ");
  assert.equal(columnName(702), "AAA");
});

test("excelDate is the number of days since 1899-12-30", () => {
  assert.equal(excelDate(new Date("2026-01-01T00:00:00Z")), 46023);
  assert.equal(excelDate(new Date("2026-01-01T12:00:00Z")), 46023.5);
});

test("zip stores every file under its name, with the right sizes", () => {
  const data = (t) => new TextEncoder().encode(t);
  const out = zip([
    { name: "a.txt", data: data("hello") },
    { name: "dir/b.txt", data: data("") },
  ]);
  const files = readZip(out);
  assert.deepEqual(files, { "a.txt": "hello", "dir/b.txt": "" });
  const v = new DataView(out.buffer, out.byteOffset, out.byteLength);
  assert.equal(v.getUint32(out.length - 22, true), 0x06054b50);
  assert.equal(v.getUint16(out.length - 22 + 10, true), 2);
});

test("toXlsx writes text as text, numbers as numbers, and escapes XML", () => {
  const cols2 = resolveColumns([
    { key: "name", header: "Name" },
    { key: "amount", header: "Amount" },
    { key: "on", header: "Date" },
    { key: "ok", header: "Paid", exportValue: (r) => r.ok },
  ]);
  const data = [
    {
      name: '=SUM(A1) & <b> "q"',
      amount: 12.5,
      on: new Date("2026-03-05T00:00:00Z"),
      ok: true,
    },
    { name: "x\u0001y", amount: null, on: null, ok: false },
  ];
  const files = readZip(toXlsx(data, cols2, { sheet: "Or:ders/1" }));
  assert.deepEqual(Object.keys(files).sort(), [
    "[Content_Types].xml",
    "_rels/.rels",
    "xl/_rels/workbook.xml.rels",
    "xl/styles.xml",
    "xl/workbook.xml",
    "xl/worksheets/sheet1.xml",
  ]);
  const sheet = files["xl/worksheets/sheet1.xml"];
  assert.match(sheet, /<c r="A1" s="1" t="inlineStr">/);
  assert.match(sheet, /=SUM\(A1\) &amp; &lt;b&gt; &quot;q&quot;/);
  assert.match(sheet, /<c r="B2"><v>12.5<\/v><\/c>/);
  assert.match(sheet, /<c r="C2" s="2"><v>46086<\/v><\/c>/);
  assert.match(sheet, /<c r="D2" t="b"><v>1<\/v><\/c>/);
  assert.match(sheet, /<t xml:space="preserve">xy<\/t>/);
  assert.equal(/r="B3"/.test(sheet), false);
  assert.match(files["xl/workbook.xml"], /name="Or ders 1"/);
  assert.match(sheet, /state="frozen"/);
});

test("toXlsx with no rows still has a header row", () => {
  const files = readZip(toXlsx([], cols([{ key: "a", header: "A" }])));
  assert.match(files["xl/worksheets/sheet1.xml"], /<dimension ref="A1:A1"\/>/);
});
