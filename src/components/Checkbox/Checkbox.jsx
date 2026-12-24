import { forwardRef, useEffect, useId, useRef } from "react";
import { cn } from "../../lib/cn";
import { useMergedRef } from "../../lib/hooks";
import { CheckIcon, MinusIcon } from "../../lib/icons";
import { accent } from "../../lib/accent";

const boxSize = "max-sm:size-3.5 sm:size-4";
// The tick is a share of the box, so a box resized from `className` keeps it
// (0.625rem of 0.875rem on a phone, 0.75rem of 1rem from 40rem up).
const iconSize = "max-sm:size-[71.43%] sm:size-3/4";
const textSize = "max-sm:text-xs sm:text-sm";
const offset = "mt-0.5";

/**
 * Checkbox with label, description and indeterminate state.
 * Native <input type="checkbox"> → works with `register()` (boolean value).
 * `className` lands on the box (the native input), `wrapperClassName` on the
 * row that holds the box and the text.
 *
 * State attributes (on root and control): data-disabled, data-invalid,
 * data-indeterminate, and data-checked while the `checked` prop is true.
 * data-checked only exists for a controlled checkbox: React does not know the
 * state of an uncontrolled native input, so style that one with `:checked` on
 * the control or `has-checked:` on the root.
 */
const Checkbox = /* @__PURE__ */ forwardRef(function Checkbox(
  {
    label,
    description,
    error,
    indeterminate = false,
    id,
    className = "",
    wrapperClassName,
    disabled,
    onChange,
    color,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  // error={true} marks it invalid without replacing the description.
  const errorText = error === true ? null : error;
  const descId = description || errorText ? `${inputId}-desc` : undefined;
  const innerRef = useRef(null);
  const mergedRef = useMergedRef(ref, innerRef);
  // The same state attributes go on the row and on the input.
  const state = {
    "data-checked": props.checked ? "" : undefined,
    "data-indeterminate": indeterminate ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-invalid": error || props["aria-invalid"] === true ? "" : undefined,
  };

  // A click clears the DOM flag. The prop stays the source of truth: re-apply
  // it after the click and after every render.
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  });

  return (
    <div
      {...accent(color)}
      {...state}
      className={cn("flex items-start gap-2.5", wrapperClassName)}
    >
      <span className={cn("relative inline-flex shrink-0", offset)}>
        <input
          ref={mergedRef}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          {...state}
          className={cn(
            "peer box-border m-0 cursor-pointer appearance-none rounded-[0.25rem] border border-solid bg-(--ui-bg) transition-colors",
            "checked:border-(--ui-primary) checked:bg-(--ui-primary) indeterminate:border-(--ui-primary) indeterminate:bg-(--ui-primary)",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-(--ui-danger)" : "border-(--ui-border)",
            boxSize,
            className,
          )}
          {...props}
          onChange={(e) => {
            onChange?.(e);
            e.target.indeterminate = indeterminate;
          }}
        />
        <CheckIcon
          strokeWidth={3}
          className={cn(
            "pointer-events-none absolute inset-0 m-auto text-(--ui-primary-fg) opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-0",
            iconSize,
          )}
        />
        <MinusIcon
          strokeWidth={3}
          className={cn(
            "pointer-events-none absolute inset-0 m-auto text-(--ui-primary-fg) opacity-0 peer-indeterminate:opacity-100",
            iconSize,
          )}
        />
      </span>
      {(label || description || errorText) && (
        <div className={cn("grid min-w-0 gap-0.5 wrap-anywhere", textSize)}>
          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                "font-medium text-(--ui-fg)",
                disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
              )}
            >
              {label}
            </label>
          )}
          {(description || errorText) && (
            <p
              id={descId}
              className={cn(
                "m-0",
                errorText
                  ? "text-xs text-(--ui-danger)"
                  : "text-(--ui-fg-muted)",
              )}
            >
              {errorText || description}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default Checkbox;
