/**
 * Up to two capital letters from a name: the first letter of the first and
 * of the last word ("Ada Lovelace" is "AL", "Ada" is "A"). Works with any
 * script and with emoji (it takes whole characters, not UTF-16 halves).
 * Anything that is not a non-empty string gives "".
 */
export function initials(name) {
  if (typeof name !== "string") return "";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = (word) => [...word][0] ?? "";
  const letters =
    words.length === 1
      ? first(words[0])
      : first(words[0]) + first(words[words.length - 1]);
  return letters.toLocaleUpperCase();
}
