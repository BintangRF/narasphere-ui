/** Pure helpers behind CommandPalette (no React, tested in Node). */

const isObject = (v) => v !== null && typeof v === "object";

/** Text used for matching: a string label as is, else `textValue`. */
export const commandText = (item) =>
  typeof item.label === "string"
    ? item.label
    : typeof item.textValue === "string"
      ? item.textValue
      : "";

/**
 * How well a command matches what was typed. Every word typed has to be found
 * in the label (best), the group or the keywords; otherwise -1 (hidden). An
 * empty query matches everything with 0. A word at the start of the label
 * scores more than one that starts a later word, and that more than one found
 * inside a word.
 */
export function scoreCommand(item, query) {
  const words = String(query ?? "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 0;
  const label = commandText(item).toLowerCase();
  const extra = [
    typeof item.group === "string" ? item.group : "",
    ...(Array.isArray(item.keywords) ? item.keywords : []),
  ]
    .filter((k) => typeof k === "string")
    .join(" ")
    .toLowerCase();
  let total = 0;
  for (const word of words) {
    if (label.startsWith(word)) total += 4;
    else if (label.split(/[\s\-_/]+/).some((w) => w.startsWith(word)))
      total += 3;
    else if (label.includes(word)) total += 2;
    else if (extra.includes(word)) total += 1;
    else return -1;
  }
  return total;
}

/**
 * The commands to show for a query, as rows: { item, index } where `index` is
 * the position in the list that is shown (what the arrow keys move through).
 * Entries that are not objects are dropped. Disabled ones are shown (dimmed)
 * but are not part of the keyboard list: their `index` is -1.
 * Commands keep their groups together, in the order the groups first appear;
 * inside a group the better match comes first, then the original order.
 */
export function filterCommands(items, query) {
  const list = (Array.isArray(items) ? items : []).filter(isObject);
  const scored = list
    .map((item, order) => ({ item, order, score: scoreCommand(item, query) }))
    .filter((e) => e.score >= 0);
  const groups = [];
  for (const entry of scored) {
    const name = typeof entry.item.group === "string" ? entry.item.group : "";
    let g = groups.find((x) => x.name === name);
    if (!g) groups.push((g = { name, entries: [] }));
    g.entries.push(entry);
  }
  let index = 0;
  const rows = [];
  for (const g of groups) {
    g.entries.sort((a, b) => b.score - a.score || a.order - b.order);
    for (const e of g.entries)
      rows.push({
        item: e.item,
        group: g.name,
        index: e.item.disabled ? -1 : index++,
      });
  }
  return rows;
}

/**
 * Does a keyboard event match a shortcut such as "mod+k", "ctrl+shift+p" or
 * "/"? `mod` is Cmd on a Mac and Ctrl elsewhere; it accepts either so the
 * shortcut works on both without detecting the platform. The modifiers must
 * match exactly (Shift and Alt included).
 */
export function matchShortcut(event, spec) {
  if (typeof spec !== "string" || !spec || !isObject(event)) return false;
  const parts = spec
    .toLowerCase()
    .split("+")
    .map((p) => p.trim());
  const key = parts.pop();
  if (!key || typeof event.key !== "string") return false;
  const has = (m) => parts.includes(m);
  const wantMod = has("mod");
  const wantCtrl = has("ctrl");
  const wantMeta = has("meta") || has("cmd");
  const ctrlOrMeta = Boolean(event.ctrlKey || event.metaKey);
  if (wantMod && !ctrlOrMeta) return false;
  if (!wantMod && Boolean(event.ctrlKey) !== wantCtrl) return false;
  if (!wantMod && Boolean(event.metaKey) !== wantMeta) return false;
  if (Boolean(event.shiftKey) !== has("shift")) return false;
  if (Boolean(event.altKey) !== has("alt")) return false;
  return event.key.toLowerCase() === key;
}

/** The next index in a list of `count` selectable rows, wrapping around. */
export function stepIndex(current, count, delta) {
  if (!(count > 0)) return -1;
  if (current < 0 || current >= count) return delta > 0 ? 0 : count - 1;
  return (current + delta + count) % count;
}
