import { forwardRef, useLayoutEffect, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState, useMergedRef } from "../../lib/hooks";
import { MinusIcon, PlusIcon } from "../../lib/icons";
import {
  caretFromCount,
  countSignificant,
  formatNumber,
  parseCurrencyText,
  partsToDisplay,
  partsToNumber,
} from "../../lib/currency";
import {
  bareInputClass,
  controlHeight,
  frameClass,
  padL,
  padR,
} from "../../lib/styles";
import { useLabels } from "../../lib/labels";

const toNumber = (v) => {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const decimalsOf = (n) => (String(n).split(".")[1] ?? "").length;

const stepperClass =
  "m-0 flex shrink-0 cursor-pointer items-center justify-center self-stretch border-0 bg-transparent px-3 text-(--ui-fg-muted) transition-colors hover:bg-(--ui-bg-muted) hover:text-(--ui-fg) disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/**
 * Numeric input with optional − / + buttons. It formats while you type:
 * "." for decimals and "," for thousands (1234.5 → "1,234.5"), the same in
 * every browser and language. Set decimalSeparator="," to swap them
 * (1234.5 → "1.234,5"): the thousands symbol is always the other one.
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
const NumberInput = /* @__PURE__ */ forwardRef(function NumberInput(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    min,
    max,
    step = 1,
    decimals,
    decimalSeparator = ".",
    showControls = true,
    decreaseLabel,
    increaseLabel,
    disabled,
    readOnly,
    value,
    defaultValue,
    onChange,
    onBlur,
    onKeyDown,
    id,
    name,
    className = "",
    wrapperClassName,

    color,
    ...props
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);

  // "," or "."; the thousands symbol is always the other one.
  const separators =
    decimalSeparator === ","
      ? { decimalSeparator: ",", thousandSeparator: "." }
      : { decimalSeparator: ".", thousandSeparator: "," };
  const stepSize = step === "any" ? 1 : Number(step) || 1;
  // Most fraction digits you can type: what the step needs (0.5 → 1), or set `decimals`.
  const maxDecimals =
    decimals ?? (step === "any" ? 8 : Math.min(decimalsOf(stepSize), 10));
  const allowNegative = min == null || Number(min) < 0;
  const opts = { decimals: maxDecimals, allowNegative, ...separators };
  // A value that was set from outside may have more digits than you could type: show them all.
  const show = (n) =>
    formatNumber(n, {
      ...separators,
      decimals: Math.max(maxDecimals, Math.min(decimalsOf(n), 10)),
    });

  const [num, setNum] = useControllableState({
    value: value === undefined ? undefined : toNumber(value),
    defaultValue: toNumber(defaultValue),
    onChange,
  });
  const [text, setText] = useState(() => show(num));
  const lastEmitted = useRef(num ?? null);
  const pendingCaret = useRef(null);

  // Value changed from outside (reset(), setValue(), parent state), or the
  // decimal symbol was switched → reformat before paint, so the old text never
  // flashes.
  const shownSeparator = useRef(separators.decimalSeparator);
  useLayoutEffect(() => {
    const v = num ?? null;
    const switched = shownSeparator.current !== separators.decimalSeparator;
    shownSeparator.current = separators.decimalSeparator;
    if (v !== lastEmitted.current || switched) {
      lastEmitted.current = v;
      setText(show(v));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num, maxDecimals, separators.decimalSeparator]);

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
    const count = countSignificant(
      el.value,
      caret,
      separators.decimalSeparator,
    );
    const parts = parseCurrencyText(el.value, opts);
    const display = partsToDisplay(parts, opts);

    const caretPos = caretFromCount(
      display,
      count,
      separators.decimalSeparator,
    );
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

  const t = useLabels(
    "NumberInput",
    { decreaseLabel: "Decrease", increaseLabel: "Increase" },
    { decreaseLabel, increaseLabel },
  );

  function bump(direction) {
    if (disabled || readOnly) return;
    let next = (num ?? 0) + direction * stepSize;
    if (min != null) next = Math.max(next, Number(min));
    if (max != null) next = Math.min(next, Number(max));
    // 0.1 + 0.2 → 0.3, not 0.30000000000000004
    next = Number(next.toFixed(Math.max(maxDecimals, decimalsOf(stepSize))));
    lastEmitted.current = next;
    setText(show(next));
    if (next !== (num ?? null)) setNum(next);
  }

  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;

    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      bump(e.key === "ArrowUp" ? 1 : -1);
      return;
    }

    // Backspace right after a thousands separator (or Delete right before one)
    // would only remove the separator, which formatting puts straight back.
    // Step over it so the digit next to it is deleted instead.
    if (e.key !== "Backspace" && e.key !== "Delete") return;
    const el = e.currentTarget;
    const pos = el.selectionStart;
    if (pos == null || pos !== el.selectionEnd) return;
    const sep = separators.thousandSeparator;
    if (e.key === "Backspace" && pos > 0 && el.value[pos - 1] === sep) {
      el.setSelectionRange(pos - 1, pos - 1);
    } else if (e.key === "Delete" && el.value[pos] === sep) {
      el.setSelectionRange(pos + 1, pos + 1);
    }
  }

  // Tidy up leftovers like "4." or a lone "-".
  function handleBlur(e) {
    setText(show(num));
    onBlur?.(e);
  }

  const canDecrease = num == null || min == null || num > Number(min);
  const canIncrease = num == null || max == null || num < Number(max);
  const locked = disabled || readOnly;

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          frameClass({ error, disabled }),
          controlHeight,
          "tabular-nums",
          showControls && "text-center",
          className,
        )}
      >
        {showControls && (
          <>
            <button
              type="button"
              tabIndex={-1}
              aria-label={t.decreaseLabel}
              onClick={() => bump(-1)}
              disabled={locked || !canDecrease}
              className={cn(stepperClass, "rounded-l-[0.5rem]")}
            >
              <MinusIcon />
            </button>
            <span
              aria-hidden="true"
              className="w-[0.0625rem] self-stretch bg-(--ui-bg-strong)"
            />
          </>
        )}
        <input
          ref={mergedRef}
          id={fieldId}
          type="text"
          inputMode={maxDecimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          role="spinbutton"
          aria-valuenow={num ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          {...controlA11y({ descId, error, required })}
          className={cn(bareInputClass, padL, padR)}
          {...props}
        />
        {showControls && (
          <>
            <span
              aria-hidden="true"
              className="w-[0.0625rem] self-stretch bg-(--ui-bg-strong)"
            />
            <button
              type="button"
              tabIndex={-1}
              aria-label={t.increaseLabel}
              onClick={() => bump(1)}
              disabled={locked || !canIncrease}
              className={cn(stepperClass, "rounded-r-[0.5rem]")}
            >
              <PlusIcon />
            </button>
          </>
        )}
      </div>
      {name && <input type="hidden" name={name} value={num ?? ""} />}
    </Field>
  );
});

export default NumberInput;
