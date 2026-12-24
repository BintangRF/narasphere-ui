// Pure helpers behind Input's `mask`: no React, no DOM (unit-tested in Node).
//
// A mask is a string. `9` takes a digit, `a` a letter and `*` a letter or a
// digit. Any other character is shown as it is: "99.999.999.9-999.999".

const slots = { 9: /\d/, a: /[A-Za-z]/, "*": /[A-Za-z0-9]/ };

/** Is this mask character a place for the user to type in? */
export const isSlot = (ch) => Object.hasOwn(slots, ch);

/** Does this mask take only digits (so a phone keypad is the right keyboard)? */
export const isNumericMask = (mask) => {
  const types = [...String(mask ?? "")].filter(isSlot);
  return types.length > 0 && types.every((t) => t === "9");
};

/**
 * Pours `text` into `mask`. Characters that do not fit the next place are
 * skipped, so pasting "1234.5678" or typing a letter in a digit place is fine,
 * and typing the separator yourself changes nothing. A separator only appears
 * once there is something after it, so deleting back never gets stuck on one.
 */
export function applyMask(text, mask) {
  const pattern = [...String(mask ?? "")];
  if (pattern.length === 0) return String(text ?? "");
  const chars = [...String(text ?? "")];
  let out = "";
  let pending = "";
  let i = 0;
  for (const m of pattern) {
    if (!isSlot(m)) {
      pending += m;
      continue;
    }
    while (i < chars.length && !slots[m].test(chars[i])) i++;
    if (i >= chars.length) break;
    out += pending + chars[i++];
    pending = "";
  }
  return out;
}

/** Only the characters the user typed, without the separators. */
export function unmask(text, mask) {
  const pattern = [...String(mask ?? "")];
  const chars = [...applyMask(text, mask)];
  let out = "";
  let at = 0;
  for (const m of pattern) {
    if (at >= chars.length) break;
    if (isSlot(m)) out += chars[at++];
    else at++;
  }
  return out;
}

/**
 * Where the caret goes after the text was masked: after the same typed
 * characters it was after before. `typed` is the text the user left behind and
 * `caret` the position in it.
 */
export function caretPosition(typed, caret, mask) {
  return applyMask(String(typed ?? "").slice(0, Math.max(0, caret)), mask)
    .length;
}
