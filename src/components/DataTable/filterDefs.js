// The column filters that come with DataTable, with no React.
//
// A filter is an object:
//   type       "text" | "select" | "boolean" | "number" (the panel has a control
//              for these), or any name when the filter brings its own `Control`
//   isEmpty(v) true when the value filters nothing (it is then dropped)
//   match(cell, v, row)
//   serialize(v) -> string   for the address bar
//   parse(text) -> value | undefined   undefined = not a usable value
//   summary(v, column, labels) -> string   shown in the removable chip
//   Control    optional React component { value, onChange, column, id, label }

import { fold, isNil } from "./core.js";

/** True while developing: bundlers replace process.env.NODE_ENV. */
export const isDev = () =>
  typeof process !== "undefined" && process.env?.NODE_ENV !== "production";

const blank = (v) => v === undefined || v === null || v === "";

/** A number from text, or undefined ("" and "abc" are not numbers). */
const num = (text) => {
  if (blank(text) || String(text).trim() === "") return undefined;
  const n = Number(text);
  return Number.isFinite(n) ? n : undefined;
};

/** "YYYY-MM-DD" for a Date (local day) or an ISO string (its date part). */
export function toDay(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    const p = (n) => String(n).padStart(2, "0");
    return `${value.getFullYear()}-${p(value.getMonth() + 1)}-${p(value.getDate())}`;
  }
  const text = String(value ?? "");
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : "";
}

const isDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

const allowed = (column, value) =>
  (column.filterOptions ?? []).some((o) => same(o.value, value));

/** Text a column filter shows for a cell, for `select` and `multiSelect`. */
const same = (cell, value) => String(cell) === String(value);

const textFilter = {
  type: "text",
  isEmpty: (v) => blank(v) || String(v).trim() === "",
  match: (cell, v) => !isNil(cell) && fold(cell).includes(fold(v).trim()),
  normalize: (v) => String(v ?? "").trim(),
  serialize: (v) => String(v),
  parse: (t) => (String(t).trim() === "" ? undefined : String(t)),
  summary: (v) => `"${v}"`,
};

const selectFilter = {
  type: "select",
  isEmpty: blank,
  match: (cell, v) => !isNil(cell) && same(cell, v),
  serialize: (v) => String(v),
  // A value that is not one of the options (an old link) is not a filter.
  parse: (t, column) =>
    t === "" || (column?.filterOptions && !allowed(column, t))
      ? undefined
      : String(t),
  summary: (v, column) => optionLabel(column, v),
};

const booleanFilter = {
  type: "boolean",
  isEmpty: (v) => v !== true && v !== false,
  match: (cell, v) => (typeof cell === "boolean" ? cell === v : false),
  serialize: (v) => String(v),
  parse: (t) => (t === "true" ? true : t === "false" ? false : undefined),
  summary: (v, column, labels) =>
    v
      ? (column.trueLabel ?? labels?.yes ?? "Yes")
      : (column.falseLabel ?? labels?.no ?? "No"),
};

const numberFilter = {
  type: "number",
  isEmpty: (v) => !v || (num(v.min) === undefined && num(v.max) === undefined),
  match: (cell, v) => {
    const n = typeof cell === "number" ? cell : num(cell);
    if (n === undefined) return false;
    const min = num(v.min);
    const max = num(v.max);
    return (min === undefined || n >= min) && (max === undefined || n <= max);
  },
  // The panel holds what was typed (text); the state holds numbers.
  normalize: (v) => {
    const min = num(v?.min);
    const max = num(v?.max);
    return {
      ...(min !== undefined && { min }),
      ...(max !== undefined && { max }),
    };
  },
  serialize: (v) => `${num(v.min) ?? ""}..${num(v.max) ?? ""}`,
  parse: (t) => {
    const parts = String(t).split("..");
    if (parts.length !== 2) return undefined;
    const min = num(parts[0]);
    const max = num(parts[1]);
    if (min === undefined && max === undefined) return undefined;
    // Only the ends that exist: no `undefined` keys to compare later.
    return {
      ...(min !== undefined && { min }),
      ...(max !== undefined && { max }),
    };
  },
  summary: (v) => {
    const min = num(v.min);
    const max = num(v.max);
    if (min !== undefined && max !== undefined) return `${min}–${max}`;
    return min !== undefined ? `≥ ${min}` : `≤ ${max}`;
  },
};

export const builtInFilters = {
  text: textFilter,
  select: selectFilter,
  boolean: booleanFilter,
  number: numberFilter,
};

/** The label of an option of a `select` column, or the value itself. */
export function optionLabel(column, value) {
  const found = (column.filterOptions ?? []).find((o) => same(o.value, value));
  return found ? String(found.label ?? found.value) : String(value);
}

/**
 * A date range filter: `{ from, to }` as "YYYY-MM-DD", either may be empty.
 * The cell can be a Date or an ISO string (compared by its date). The control
 * comes with it (DateRangePicker), so apps that do not use it do not pay for
 * it; see dateRangeFilter in its own file.
 */
export const dateRangeCore = {
  type: "dateRange",
  isEmpty: (v) => !v || (!isDay(v.from ?? "") && !isDay(v.to ?? "")),
  match: (cell, v) => {
    const day = toDay(cell);
    if (!day) return false;
    return (
      (!isDay(v.from ?? "") || day >= v.from) &&
      (!isDay(v.to ?? "") || day <= v.to)
    );
  },
  normalize: (v) => ({
    ...(isDay(v?.from ?? "") && { from: v.from }),
    ...(isDay(v?.to ?? "") && { to: v.to }),
  }),
  serialize: (v) => `${v.from ?? ""}..${v.to ?? ""}`,
  parse: (t) => {
    const parts = String(t).split("..");
    if (parts.length !== 2) return undefined;
    const [from, to] = parts.map((p) => (isDay(p) ? p : ""));
    if (!from && !to) return undefined;
    return { ...(from && { from }), ...(to && { to }) };
  },
  summary: (v) =>
    v.from && v.to
      ? `${v.from} – ${v.to}`
      : v.from
        ? `≥ ${v.from}`
        : `≤ ${v.to}`,
};

/** Several values allowed: `["open", "paid"]`; the cell must be one of them. */
export const multiSelectCore = {
  type: "multiSelect",
  isEmpty: (v) => !Array.isArray(v) || v.length === 0,
  match: (cell, v) => !isNil(cell) && v.some((x) => same(cell, x)),
  // A comma in a value is written as %2C, so a list never splits a value.
  serialize: (v) => v.map((x) => encodeURIComponent(String(x))).join(","),
  parse: (t, column) => {
    let list = String(t)
      .split(",")
      .filter(Boolean)
      .map((x) => decodeURIComponent(x));
    if (column?.filterOptions) list = list.filter((x) => allowed(column, x));
    return list.length ? list : undefined;
  },
  summary: (v, column) => v.map((x) => optionLabel(column, x)).join(", "),
};

/**
 * What `filter` on a column means: a name of a built-in filter ("text",
 * "select", "boolean", "number"), or a filter object. An unknown name gives
 * null (and the column is not filterable); a filter object missing the
 * methods the table needs is also null, with a warning while developing.
 */
export function resolveFilter(filter, column) {
  const def = typeof filter === "string" ? builtInFilters[filter] : filter;
  const ok =
    def && typeof def.isEmpty === "function" && typeof def.match === "function";
  if (!ok) {
    if (isDev())
      console.warn(
        `DataTable: column "${column.key}" has an unknown filter (${String(typeof filter === "string" ? filter : filter?.type)}); it is ignored.`,
      );
    return null;
  }
  return def;
}

/**
 * A filter with a control of its own. A function (not an object spread at the
 * top of a module) so the bundler can drop the filter when nobody imports it.
 */
export const withControl = (core, Control) => ({ ...core, Control });

/** Can this filter be written in the address bar? */
export const canSerialize = (def) =>
  !!def &&
  typeof def.serialize === "function" &&
  typeof def.parse === "function";
