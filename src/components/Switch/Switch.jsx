import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";

const track = "max-sm:h-4.5 max-sm:w-8 sm:h-5 sm:w-9";
// The thumb is the track height minus 0.25rem of padding, and it moves to the
// right edge by its own width, so a track resized from `className` keeps it.
const thumb =
  "h-[calc(100%-0.25rem)] aspect-square peer-checked:left-[calc(100%-0.125rem)] peer-checked:-translate-x-full";
const textSize = "max-sm:text-xs sm:text-sm";

/**
 * On / off toggle. A native checkbox with role="switch",
 * so it works with `register()` (boolean value).
 * `className` lands on the track (the native input), `wrapperClassName` on the
 * row that holds the switch and the text.
 *
 * State attributes (on root and control): data-disabled, data-invalid, and
 * data-checked while the `checked` prop is true. data-checked only exists for
 * a controlled switch: React does not know the state of an uncontrolled native
 * input, so style that one with `:checked` on the control or `has-checked:` on
 * the root.
 */
const Switch = /* @__PURE__ */ forwardRef(function Switch(
  {
    label,
    description,
    error,
    id,
    className = "",
    wrapperClassName,
    disabled,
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
  // The same state attributes go on the row and on the input.
  const state = {
    "data-checked": props.checked ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-invalid": error ? "" : undefined,
  };

  return (
    <div
      {...accent(color)}
      {...state}
      className={cn("flex items-start gap-3", wrapperClassName)}
    >
      <span className="relative inline-flex shrink-0">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          {...state}
          className={cn(
            "peer box-border m-0 cursor-pointer appearance-none rounded-full border-0 bg-(--ui-border) transition-colors checked:bg-(--ui-primary)",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "ring-2 ring-(--ui-danger)/40",
            track,
            className,
          )}
          {...props}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-0.5 left-0.5 rounded-full bg-white shadow-sm transition-[left,translate] peer-disabled:opacity-50",
            thumb,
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

export default Switch;
