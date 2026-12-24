/** The open values as an array, whatever shape the value has. */
export function toList(value) {
  if (Array.isArray(value)) return value;
  return value == null ? [] : [value];
}

/**
 * The next value after the user toggles `key`, in the same shape the
 * component takes: an array of keys when `multiple`, otherwise one key or
 * null. Opening a panel in single mode closes the one that was open.
 */
export function toggleValue(current, key, multiple) {
  const open = toList(current);
  const isOpen = open.includes(key);
  if (multiple) return isOpen ? open.filter((k) => k !== key) : [...open, key];
  return isOpen ? null : key;
}
