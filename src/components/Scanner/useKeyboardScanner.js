import { useEffect, useRef } from "react";
import { createKeyReader } from "./reader";

const isEditable = (el) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * useKeyboardScanner: gets the codes of a USB or Bluetooth barcode scanner,
 * which "types" the code and presses Enter. `onScan(value)` is called with the
 * code. A person typing is not mistaken for a scanner: the keys must come
 * faster than `maxGap` ms apart (50 by default) and make at least `minLength`
 * characters (4).
 *
 * By default it ignores keys typed in a field, so a scanner pointed at a search
 * box types in the box as usual; `inFields: true` listens there too (the code
 * is still typed into the field: clear it in `onScan`). The Enter that ends a
 * code does not submit a form. Nothing listens while `enabled` is false.
 */
export function useKeyboardScanner(
  onScan,
  { minLength = 4, maxGap = 50, enabled = true, inFields = false } = {},
) {
  const handler = useRef(onScan);
  handler.current = onScan;

  useEffect(() => {
    if (!enabled) return undefined;
    const reader = createKeyReader({ minLength, maxGap });
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.isComposing) return;
      if (!inFields && isEditable(e.target)) {
        reader.reset();
        return;
      }
      const hit = reader.feed({ key: e.key, time: e.timeStamp });
      if (hit) {
        if (hit.consumed) e.preventDefault();
        handler.current?.(hit.value);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, minLength, maxGap, inFields]);
}
