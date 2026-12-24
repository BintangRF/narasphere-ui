import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { toRem, useMergedRef, useSyncFromDom } from "../../lib/hooks";

const sizing = "px-3 py-2 max-sm:text-xs sm:text-sm";

/**
 * Multi-line text input with optional auto-resize and character counter.
 * Works with `register()`.
 *
 * State attributes:
 * data-invalid and data-disabled on root and control.
 */
const Textarea = /* @__PURE__ */ forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    autoResize = false,
    showCount = false,
    maxLength,
    rows = 3,
    id,
    className = "",
    wrapperClassName,

    disabled,
    value,
    defaultValue,
    onChange,
    color,
    ...props
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const innerRef = useRef(null);
  const mergedRef = useMergedRef(ref, innerRef);
  const [length, setLength] = useState(
    () => String(value ?? defaultValue ?? "").length,
  );

  useEffect(() => {
    if (value !== undefined) setLength(String(value ?? "").length);
  }, [value]);

  const resize = useCallback(() => {
    const el = innerRef.current;
    if (!el || !autoResize) return;
    el.style.height = "auto";
    el.style.height = toRem(
      el.scrollHeight + el.offsetHeight - el.clientHeight,
    );
  }, [autoResize]);

  useLayoutEffect(resize, [resize, value, length]);
  useSyncFromDom(innerRef, (el) => el.value.length, length, setLength);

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

      aside={showCount ? (maxLength ? `${length}/${maxLength}` : length) : null}
    >
      <textarea
        ref={mergedRef}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        value={value}
        defaultValue={defaultValue}
        onChange={(e) => {
          setLength(e.target.value.length);
          resize();
          onChange?.(e);
        }}
        {...controlA11y({ descId, error, required })}
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "box-border m-0 block w-full rounded-[0.5rem] border border-solid bg-(--ui-bg) font-[inherit] text-(--ui-fg) outline-hidden transition-[border-color,box-shadow] placeholder:text-(--ui-fg-subtle)",
          "focus:ring-2 disabled:cursor-not-allowed disabled:bg-(--ui-bg-muted) disabled:opacity-60",
          error
            ? "border-(--ui-danger) focus:ring-(--ui-danger)/25"
            : "border-(--ui-border) focus:border-(--ui-primary) focus:ring-(--ui-primary)/20",
          autoResize ? "resize-none overflow-hidden" : "ui-scroll resize-y",
          sizing,
          className,
        )}
        {...props}
      />
    </Field>
  );
});

export default Textarea;
