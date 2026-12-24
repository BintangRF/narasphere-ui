// The parts of scanning that need no browser, with no React. Tested in
// scripts/scanner.test.mjs.

/** The formats read by default: the ones on labels, invoices and products. */
export const DEFAULT_FORMATS = [
  "qr_code",
  "code_128",
  "code_39",
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "itf",
  "data_matrix",
];

// Keys that come with a typed character and say nothing by themselves.
const MODIFIERS = new Set([
  "Shift",
  "CapsLock",
  "AltGraph",
  "Alt",
  "Meta",
  "Control",
]);

/**
 * Reads the keys a USB or Bluetooth scanner "types": a code is a burst of
 * characters, each a few milliseconds after the last, ended by Enter. A person
 * types slower, so a gap over `maxGap` milliseconds starts the text again.
 * `feed({ key, time })` gives `{ value }` when a code is complete, and null
 * otherwise; `consumed` is true for the key that ended a code (so a form is
 * not submitted by it).
 */
export function createKeyReader({
  minLength = 4,
  maxGap = 50,
  terminator = "Enter",
} = {}) {
  let text = "";
  let last = 0;
  return {
    feed({ key, time }) {
      if (MODIFIERS.has(key)) return null;
      if (key === terminator) {
        const value = text;
        const fast = value.length >= minLength;
        text = "";
        return fast ? { value, consumed: true } : null;
      }
      if (typeof key === "string" && key.length === 1) {
        if (text && time - last > maxGap) text = "";
        text += key;
        last = time;
        return null;
      }
      // Tab, arrows, Backspace... a person is typing.
      text = "";
      return null;
    },
    reset() {
      text = "";
    },
  };
}

/**
 * True when `value` should be reported now: it is not the code that was read
 * `delay` milliseconds ago or less. `last` is `{ value, time }` or null.
 */
export function isNewRead(last, value, time, delay = 1500) {
  return !last || last.value !== value || time - last.time >= delay;
}

/** The formats to ask the browser for: the ones it can read, in the order asked. */
export function pickFormats(wanted, supported) {
  const list =
    Array.isArray(wanted) && wanted.length ? wanted : DEFAULT_FORMATS;
  if (!Array.isArray(supported)) return list;
  return list.filter((f) => supported.includes(f));
}

/** `{ value, format }` from what a detector gives (BarcodeDetector's or your own). */
export function toRead(item) {
  if (!item) return null;
  const value = item.rawValue ?? item.value;
  if (typeof value !== "string" || value === "") return null;
  return { value, format: item.format ?? "unknown" };
}
