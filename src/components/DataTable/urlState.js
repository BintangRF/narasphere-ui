// DataTable state <-> the address bar, with no React. One pair of functions
// covers every feature: each part of the state has a default and a codec here,
// and the columns bring the filters. Defaults are left out of the address, and
// anything unusable falls back to the default. Tested in
// scripts/datatable.test.mjs.
//
//   ?page=3&size=25&sort=date.desc,name.asc&q=anna&group=status&hide=email,phone
//   &f.status=open,paid&f.amount=100..500&f.paid=true&f.date=2026-01-01..2026-01-31
//
// With a prefix ("orders") every name starts with it: `orders.page`.

import { canSerialize } from "./filterDefs.js";
import { cleanFilters } from "./core.js";

const SIMPLE = ["page", "size", "sort", "q", "group", "hide", "sel"];

/** A key inside a list: "," and "." are written as %2C and %2E. */
const enc = (s) => encodeURIComponent(String(s)).replace(/\./g, "%2E");
const dec = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

/**
 * What `urlState` means. `true` is no prefix; a string is the prefix (a dot is
 * added); an object can also bring `adapter`, `include` ("selection") and
 * `searchParams` (the address on the server). Anything else is off (null).
 */
export function normalizeUrlOptions(urlState) {
  if (!urlState) return null;
  const o =
    urlState === true
      ? {}
      : typeof urlState === "string"
        ? { prefix: urlState }
        : typeof urlState === "object"
          ? urlState
          : null;
  if (!o) return null;
  const prefix = o.prefix ? String(o.prefix).replace(/\.+$/, "") + "." : "";
  return {
    prefix,
    adapter: o.adapter ?? null,
    include: Array.isArray(o.include) ? o.include : [],
    searchParams: o.searchParams,
  };
}

/** A URLSearchParams from a string, an object or another URLSearchParams. */
export function toParams(input) {
  if (input instanceof URLSearchParams) return new URLSearchParams(input);
  if (typeof input === "string") return new URLSearchParams(input);
  const params = new URLSearchParams();
  if (input && typeof input === "object") {
    for (const [k, v] of Object.entries(input)) {
      if (Array.isArray(v)) {
        if (v.length) params.set(k, String(v[0]));
      } else if (v !== undefined && v !== null) params.set(k, String(v));
    }
  }
  return params;
}

const sameList = (a, b) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

const sortText = (sort) => sort.map((s) => `${enc(s.key)}.${s.dir}`).join(",");

/** Keys of the hidden columns, in column order. */
const hiddenKeys = (visibility, columns) =>
  columns.filter((c) => visibility?.[c.key] === false).map((c) => c.key);

/**
 * The address parts of a state: `[[name, value], ...]`, only what is not the
 * default. A value can be "" (the default is something and it was cleared).
 *
 * ctx: { columns (resolved), defaults (the default state), prefix, include }
 */
export function serializeState(state, ctx) {
  const { columns, defaults, prefix, include = [] } = ctx;
  const out = [];
  const add = (name, value) => out.push([prefix + name, value]);

  if (state.page !== defaults.page) add("page", String(state.page));
  if (state.pageSize !== defaults.pageSize) add("size", String(state.pageSize));
  if (sortText(state.sort) !== sortText(defaults.sort))
    add("sort", sortText(state.sort));
  if (state.search !== defaults.search) add("q", state.search);
  if ((state.groupBy ?? "") !== (defaults.groupBy ?? ""))
    add("group", state.groupBy ?? "");

  const hide = hiddenKeys(state.columnVisibility, columns);
  const hideDefault = hiddenKeys(defaults.columnVisibility, columns);
  if (!sameList(hide, hideDefault)) add("hide", hide.map(enc).join(","));

  const now = cleanFilters(state.filters, columns);
  const before = cleanFilters(defaults.filters, columns);
  for (const col of columns) {
    if (!col.filterDef) continue;
    if (!canSerialize(col.filterDef)) continue;
    const a = now[col.key];
    const b = before[col.key];
    const textA = a === undefined ? "" : col.filterDef.serialize(a);
    const textB = b === undefined ? "" : col.filterDef.serialize(b);
    if (textA !== textB) add(`f.${col.key}`, textA);
  }

  if (include.includes("selection") && state.selection.length)
    add("sel", state.selection.map(enc).join(","));
  return out;
}

/** Is this a name of ours (under this prefix)? */
const isOurs = (name, prefix) =>
  name.startsWith(prefix) &&
  (SIMPLE.includes(name.slice(prefix.length)) ||
    name.slice(prefix.length).startsWith("f."));

/**
 * The address (as text, without "?") after the table wrote its parts: every
 * other parameter of the page is kept, and so is its order.
 */
export function writeSearch(currentSearch, entries, prefix) {
  const params = toParams(currentSearch);
  for (const name of [...new Set(params.keys())])
    if (isOurs(name, prefix)) params.delete(name);
  for (const [name, value] of entries) params.set(name, value);
  return params.toString();
}

/**
 * The state an address holds: the defaults with every usable part of the
 * address on top. A part that is missing or not valid keeps the default.
 *
 * ctx: { columns (resolved), defaults, prefix, include, pageSizes }
 */
export function parseState(search, ctx) {
  const {
    columns,
    defaults,
    prefix,
    include = [],
    pageSizes,
    maxPageSize = 1000,
  } = ctx;
  const params = toParams(search);
  const get = (name) => params.get(prefix + name);
  const state = { ...defaults };

  const page = get("page");
  if (page !== null && /^\d+$/.test(page) && Number(page) >= 1)
    state.page = Number(page);

  const size = get("size");
  if (size !== null && /^\d+$/.test(size)) {
    const n = Number(size);
    const allowed =
      Array.isArray(pageSizes) && pageSizes.length
        ? pageSizes.includes(n)
        : n >= 1 && n <= maxPageSize;
    if (allowed) state.pageSize = n;
  }

  const sort = get("sort");
  if (sort !== null) {
    const known = new Map(columns.map((c) => [c.key, c]));
    const seen = new Set();
    const list = [];
    for (const token of sort.split(",")) {
      const dot = token.lastIndexOf(".");
      if (dot < 1) continue;
      const key = dec(token.slice(0, dot));
      const dir = token.slice(dot + 1);
      const col = known.get(key);
      if ((dir !== "asc" && dir !== "desc") || !col || col.sortable === false)
        continue;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({ key, dir });
    }
    if (list.length || sort === "") state.sort = list;
  }

  const q = get("q");
  if (q !== null) state.search = q;

  // Only a column that offers grouping can be named in the address.
  const group = get("group");
  if (group !== null) {
    if (group === "") state.groupBy = "";
    else if (columns.some((c) => c.key === group && c.groupable))
      state.groupBy = group;
  }

  const hide = get("hide");
  if (hide !== null) {
    const known = new Set(
      columns.filter((c) => c.hideable !== false).map((c) => c.key),
    );
    const visibility = {};
    for (const token of hide.split(",")) {
      const key = dec(token);
      if (token && known.has(key)) visibility[key] = false;
    }
    state.columnVisibility = visibility;
  }

  const filters = { ...defaults.filters };
  for (const col of columns) {
    if (!col.filterDef || !canSerialize(col.filterDef)) continue;
    const text = get(`f.${col.key}`);
    if (text === null) continue;
    if (text === "") {
      delete filters[col.key];
      continue;
    }
    const value = col.filterDef.parse(text, col);
    if (value !== undefined && !col.filterDef.isEmpty(value))
      filters[col.key] = value;
  }
  state.filters = filters;

  if (include.includes("selection")) {
    const sel = get("sel");
    if (sel !== null) state.selection = sel.split(",").filter(Boolean).map(dec);
  }
  return state;
}
