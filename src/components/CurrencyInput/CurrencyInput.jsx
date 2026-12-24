import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import Input from "../Input/Input";
import { cn } from "../../lib/cn";
import { useControllableState, useMergedRef } from "../../lib/hooks";
import {
  caretFromCount,
  countSignificant,
  formatCurrency,
  parseCurrencyText,
  partsToDisplay,
  partsToNumber,
} from "../../lib/currency";

/**
 * Money input that formats while typing: 1500000.5 → "1,500,000.50".
 * The value is a number (or null when empty).
 *
 * Optional: `labelAside` adds a mini label next to the label, for example
 * `labelAside='"." for decimals, "," for thousands'`. Nothing is shown unless
 * you set it.
 *
 * Custom value (not an event) → use with React Hook Form's <Controller>.
 *
 * State attributes: data-invalid and data-disabled on root and frame.
 */
const CurrencyInput = /* @__PURE__ */ forwardRef(function CurrencyInput(
  {
    value,
    defaultValue,
    onChange,
    onBlur,
    decimals = 0,
    fixedDecimals = true,
    decimalSeparator = ".",
    thousandSeparator = decimalSeparator === "," ? "." : ",",
    allowNegative = false,
    prefix = "Rp",
    name,
    onKeyDown,
    labelAside,
    className,
    ...props
  },
  ref,
) {
  const opts = { decimals, thousandSeparator, decimalSeparator, allowNegative };
  const [num, setNum] = useControllableState({
    value,
    defaultValue: defaultValue ?? null,
    onChange,
  });
  const [text, setText] = useState(() =>
    formatCurrency(value ?? defaultValue, opts),
  );
  const lastEmitted = useRef(value ?? defaultValue ?? null);
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const pendingCaret = useRef(null);

  // Value changed from outside (reset(), setValue(), parent state) → reformat
  // before paint, so the old text never flashes.
  useLayoutEffect(() => {
    const v = num ?? null;
    if (v !== lastEmitted.current) {
      lastEmitted.current = v;
      setText(formatCurrency(v, opts));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num, decimals, thousandSeparator, decimalSeparator]);

  // Keep the caret next to the digit the user just typed.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (pendingCaret.current != null && el && document.activeElement === el) {
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
    }
    pendingCaret.current = null;
  });

  function handleChange(e) {
    const el = e.target;
    const caret = el.selectionStart ?? el.value.length;
    const count = countSignificant(el.value, caret, decimalSeparator);
    const parts = parseCurrencyText(el.value, opts);
    const display = partsToDisplay(parts, opts);

    const caretPos = caretFromCount(display, count, decimalSeparator);
    pendingCaret.current = caretPos;
    setText(display);
    // Same text as before (e.g. a letter was typed): React won't re-render, and
    // restoring the controlled value moves the caret to the end. Put it back.
    if (display === text)
      queueMicrotask(
        () =>
          document.activeElement === el &&
          el.setSelectionRange(caretPos, caretPos),
      );

    const n = partsToNumber(parts);
    lastEmitted.current = n;
    if (n !== (num ?? null)) setNum(n);
  }

  // Backspace right after a thousands separator (or Delete right before one)
  // would only remove the separator, which formatting puts straight back.
  // Step over it so the digit next to it is deleted instead.
  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (e.defaultPrevented || (e.key !== "Backspace" && e.key !== "Delete"))
      return;
    const el = e.currentTarget;
    const pos = el.selectionStart;
    if (pos == null || pos !== el.selectionEnd || !thousandSeparator) return;
    if (
      e.key === "Backspace" &&
      pos > 0 &&
      el.value[pos - 1] === thousandSeparator
    ) {
      el.setSelectionRange(pos - 1, pos - 1);
    } else if (e.key === "Delete" && el.value[pos] === thousandSeparator) {
      el.setSelectionRange(pos + 1, pos + 1);
    }
  }

  function handleBlur(e) {
    if (fixedDecimals && decimals > 0 && num != null)
      setText(formatCurrency(num, opts));
    onBlur?.(e);
  }

  return (
    <>
      <Input
        ref={mergedRef}
        inputMode="decimal"
        autoComplete="off"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        prefix={prefix}
        labelAside={labelAside}

        className={cn("tabular-nums", className)}
        {...props}
      />
      {name && <input type="hidden" name={name} value={num ?? ""} />}
    </>
  );
});

export default CurrencyInput;
