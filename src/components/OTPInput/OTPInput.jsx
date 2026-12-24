import { forwardRef, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState, useMergedRef } from "../../lib/hooks";
import { toAsciiDigits } from "../../lib/text";

const boxSize =
  "max-sm:h-10 max-sm:w-9 max-sm:text-base sm:h-11 sm:w-10 sm:text-lg";
const patterns = { numeric: /[0-9]/, alphanumeric: /[a-zA-Z0-9]/ };

/**
 * One-time code input. A single real <input> sits under the boxes, so
 * paste, SMS autofill and backspace all work natively.
 * Value is a string. Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: data-invalid
 * and data-disabled on root and cell; data-active (the box that receives the
 * next character, while focused) and data-filled on cell.
 */
const OTPInput = /* @__PURE__ */ forwardRef(function OTPInput(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    length = 6,
    type = "numeric",
    mask = false,
    value,
    defaultValue = "",
    onChange,
    onComplete,
    onBlur,
    name,
    disabled,
    autoFocus,
    id,
    className,
    wrapperClassName,

    onFocus,
    onPaste,
    onSelect,
    color,
    ...rest
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const [code, setCode] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [focused, setFocused] = useState(false);
  const current = code ?? "";
  const pattern = patterns[type] ?? patterns.numeric;

  const clean = (text) => {
    const next = Array.from(toAsciiDigits(text))
      .filter((ch) => pattern.test(ch))
      .join("")
      .slice(0, length);
    return type === "alphanumeric" ? next.toUpperCase() : next;
  };

  function commit(next) {
    setCode(next);
    if (next.length === length && next !== current) onComplete?.(next);
  }

  // No maxLength on the input: it would cut "123-456" to "123-45" before
  // the dash is filtered out. clean() limits the length instead.
  function handleChange(e) {
    commit(clean(e.target.value));
  }

  // A pasted full code replaces the current one, formatted or not ("123 456").
  function handlePaste(e) {
    onPaste?.(e);
    if (e.defaultPrevented) return;
    const pasted = clean(e.clipboardData.getData("text"));
    if (pasted.length === length) {
      e.preventDefault();
      commit(pasted);
    }
  }

  // Keep the caret at the end so typing always appends. Selecting everything
  // (Ctrl+A) is allowed, so the code can be replaced or deleted at once.
  const keepCaretAtEnd = (e) => {
    onSelect?.(e);
    const el = e.currentTarget;
    const end = el.value.length;
    const atEnd = el.selectionStart === end && el.selectionEnd === end;
    const all = el.selectionStart === 0 && el.selectionEnd === end;
    if (!atEnd && !all) el.setSelectionRange(end, end);
  };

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
      <div className="relative w-max max-w-full">
        <div className={cn("flex gap-2", className)} aria-hidden="true">
          {Array.from({ length }, (_, i) => {
            const ch = current[i];
            const isActive =
              focused &&
              (i === current.length ||
                (current.length === length && i === length - 1));
            return (
              <div
                key={i}
                data-invalid={error ? "" : undefined}
                data-disabled={disabled ? "" : undefined}
                data-active={isActive ? "" : undefined}
                data-filled={ch ? "" : undefined}
                className={cn(
                  "box-border flex min-w-0 shrink items-center justify-center rounded-[0.5rem] border border-solid bg-(--ui-bg) font-semibold text-(--ui-fg) tabular-nums transition-[border-color,box-shadow]",
                  boxSize,
                  error
                    ? "border-(--ui-danger)"
                    : isActive
                      ? "border-(--ui-primary) ring-2 ring-(--ui-primary)/20"
                      : "border-(--ui-border)",
                  disabled && "bg-(--ui-bg-muted) opacity-60",
                )}
              >
                {ch ? (
                  mask ? (
                    "•"
                  ) : (
                    ch
                  )
                ) : isActive ? (
                  <span className="h-5 w-[0.0625rem] animate-pulse bg-(--ui-fg)" />
                ) : null}
              </div>
            );
          })}
        </div>
        <input
          {...rest}
          ref={mergedRef}
          id={fieldId}
          name={name}
          type="text"
          inputMode={type === "numeric" ? "numeric" : "text"}
          autoComplete="one-time-code"
          disabled={disabled}
          autoFocus={autoFocus}
          value={current}
          onChange={handleChange}
          onPaste={handlePaste}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          onSelect={keepCaretAtEnd}
          {...controlA11y({ descId, error, required })}
          className="absolute inset-0 m-0 box-border size-full cursor-text border-0 bg-transparent p-0 text-transparent caret-transparent outline-hidden selection:bg-transparent disabled:cursor-not-allowed"
        />
      </div>
    </Field>
  );
});

export default OTPInput;
