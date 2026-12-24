/** Pure helpers behind TransferList (no React, tested in Node). */

const isOption = (o) =>
  o !== null &&
  typeof o === "object" &&
  (typeof o.value === "string" || typeof o.value === "number");

/**
 * Split the options in the two lists. The right list follows the order of
 * `value` (what was added last is last); the left one keeps the order of the
 * options. A value that matches no option is ignored, and so is a repeated one.
 */
export function splitOptions(options, value) {
  const list = (Array.isArray(options) ? options : []).filter(isOption);
  const byValue = new Map(list.map((o) => [o.value, o]));
  const chosen = [];
  const seen = new Set();
  for (const v of Array.isArray(value) ? value : []) {
    if (byValue.has(v) && !seen.has(v)) {
      seen.add(v);
      chosen.push(byValue.get(v));
    }
  }
  return { left: list.filter((o) => !seen.has(o.value)), right: chosen };
}

/** `value` with `picked` added at the end (those already in it stay put). */
export function addValues(value, picked) {
  const have = new Set(value);
  return [
    ...value,
    ...picked.filter((v, i) => !have.has(v) && picked.indexOf(v) === i),
  ];
}

/** `value` without the `picked` ones. */
export function removeValues(value, picked) {
  const drop = new Set(picked);
  return value.filter((v) => !drop.has(v));
}

/** The checked values that can still be moved (not disabled, still listed). */
export function movable(list, checked) {
  const ok = new Set(list.filter((o) => !o.disabled).map((o) => o.value));
  return checked.filter((v) => ok.has(v));
}

/** Check all of the movable options, or none when they are all checked. */
export function toggleAll(list, checked) {
  const all = list.filter((o) => !o.disabled).map((o) => o.value);
  const every = all.length > 0 && all.every((v) => checked.includes(v));
  return every ? [] : all;
}
