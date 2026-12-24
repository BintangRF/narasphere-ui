// Pure helpers of DropdownMenu: no React, no DOM (unit-tested in plain Node).

/** An entry is a real menu item unless it is a separator or a group label. */
export function isItem(entry) {
  return (
    entry != null &&
    typeof entry === "object" &&
    entry.type !== "separator" &&
    entry.type !== "label"
  );
}

/** Whether the keyboard can land on this entry. */
export function isFocusable(entry) {
  return isItem(entry) && !entry.disabled;
}

/** The text typeahead compares with: `textValue`, else the label when it is text. */
function textOf(entry) {
  if (typeof entry.textValue === "string") return entry.textValue.trim();
  return typeof entry.label === "string" ? entry.label.trim() : "";
}

/**
 * Index of the item a typed text jumps to, or -1.
 *
 * One letter goes to the next item that starts with it (so pressing it again
 * moves on), the same letter typed again and again cycles through them, and a
 * longer text stays on the current item while it still matches. Separators,
 * group labels and disabled items are skipped, and the search wraps around.
 */
export function typeaheadIndex(entries, text, from = -1) {
  const typed = String(text ?? "").toLowerCase();
  if (!typed || !Array.isArray(entries) || entries.length === 0) return -1;
  const cycle = typed.length > 1 && [...typed].every((c) => c === typed[0]);
  const query = cycle ? typed[0] : typed;
  const start = query.length === 1 ? from + 1 : Math.max(from, 0);
  for (let k = 0; k < entries.length; k++) {
    const i =
      (((start + k) % entries.length) + entries.length) % entries.length;
    const entry = entries[i];
    if (isFocusable(entry) && textOf(entry).toLowerCase().startsWith(query))
      return i;
  }
  return -1;
}
