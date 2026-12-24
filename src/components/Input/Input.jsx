import { forwardRef, useLayoutEffect, useRef } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useMergedRef } from "../../lib/hooks";
import {
  bareInputClass,
  controlHeight,
  frameClass,
  padL,
  padR,
} from "../../lib/styles";
import { applyMask, caretPosition, isNumericMask } from "./mask";

/**
 * Text input with label, hint, error and optional prefix / suffix.
 * Works with React Hook Form's `register()` (ref is forwarded to <input>).
 *
 * `mask` shapes what is typed: `9` takes a digit, `a` a letter, `*` either, any
 * other character is a fixed separator ("99.999.999.9-999.999"). The value is
 * the masked text, separators included. Nothing changes without `mask`.
 *
 * State attributes: data-invalid and
 * data-disabled on root and frame.
 */
const Input = /* @__PURE__ */ forwardRef(function Input(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    prefix,
    suffix,
    id,
    className = "",
    wrapperClassName,
    mask,

    disabled,
    color,
    value,
    defaultValue,
    onChange,
    ...props
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const masked = typeof mask === "string" && mask.length > 0;
  const show = (v) => (masked && v != null ? applyMask(v, mask) : v);

  // A value set from outside (register() defaults, setValue, reset) is masked too.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!masked || !el) return;
    const next = applyMask(el.value, mask);
    if (next !== el.value) el.value = next;
  });

  function handleChange(e) {
    const el = e.target;
    if (masked) {
      const next = applyMask(el.value, mask);
      if (next !== el.value) {
        const at = caretPosition(el.value, el.selectionStart ?? Infinity, mask);
        el.value = next;
        try {
          el.setSelectionRange(at, at);
        } catch {
          /* a type that has no caret, such as number */
        }
      }
    }
    onChange?.(e);
  }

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
          className,
        )}
        onMouseDown={(e) => {
          // Clicking the frame or a text prefix / suffix focuses the input
          // (buttons and other controls inside keep their own behavior).
          if (
            e.target.closest("button, a, input, select, textarea, [tabindex]")
          )
            return;
          e.preventDefault();
          e.currentTarget.querySelector("input")?.focus();
        }}
      >
        {prefix && (
          <span
            className={cn(
              "flex shrink-0 items-center gap-1 text-(--ui-fg-muted) select-none",
              padL,
            )}
          >
            {prefix}
          </span>
        )}
        <input
          ref={mergedRef}
          id={fieldId}
          disabled={disabled}
          value={show(value)}
          defaultValue={show(defaultValue)}
          onChange={onChange || masked ? handleChange : undefined}
          inputMode={masked && isNumericMask(mask) ? "numeric" : undefined}
          {...controlA11y({ descId, error, required })}
          className={cn(
            bareInputClass,
            prefix ? "pl-2" : padL,
            suffix ? "pr-2" : padR,
          )}
          {...props}
        />
        {suffix && (
          <span
            className={cn(
              "flex shrink-0 items-center gap-1 text-(--ui-fg-muted)",
              padR,
            )}
          >
            {suffix}
          </span>
        )}
      </div>
    </Field>
  );
});

export default Input;
