/** Pure helpers behind NavMenu (kept apart so they can be tested in Node). */

const isObject = (entry) => entry !== null && typeof entry === "object";

/** A heading ({ type: "label" }) or a line ({ type: "separator" }). */
export const isDecoration = (entry) =>
  isObject(entry) && (entry.type === "label" || entry.type === "separator");

/** An entry that can be navigated to, toggled or clicked. */
export const isEntry = (entry) => isObject(entry) && !isDecoration(entry);

/** An entry with a non-empty `children` array is a group that opens and closes. */
export const isGroup = (entry) =>
  isEntry(entry) && Array.isArray(entry.children) && entry.children.length > 0;

/**
 * Is this the page the user is on? An explicit `active` wins; otherwise the
 * `href` has to be the same as `current` (exact match, so "/orders" is not
 * active on "/orders/12"; pass `active` for that).
 */
export function isActive(entry, current) {
  if (!isEntry(entry)) return false;
  if (typeof entry.active === "boolean") return entry.active;
  return current != null && entry.href != null && entry.href === current;
}

/** Does this entry, or anything below it, hold the current page? */
export function hasActive(entry, current) {
  if (!isEntry(entry)) return false;
  if (isActive(entry, current)) return true;
  return isGroup(entry) && entry.children.some((c) => hasActive(c, current));
}

/**
 * The keys of the groups that should be open: every group that holds the
 * current page and, with `withDefaults`, every group with `defaultOpen: true`.
 * A key is the position of the group: "2" for the third entry, "2.0" for the
 * first entry inside it. Groups only ever open by themselves, they never close
 * by themselves, so what the user opened stays open.
 */
export function openKeys(items, current, withDefaults = false, path = "") {
  const keys = [];
  (Array.isArray(items) ? items : []).forEach((entry, i) => {
    if (!isGroup(entry)) return;
    const key = `${path}${i}`;
    if (
      hasActive(entry, current) ||
      (withDefaults && entry.defaultOpen === true)
    )
      keys.push(key);
    keys.push(...openKeys(entry.children, current, withDefaults, `${key}.`));
  });
  return keys;
}
