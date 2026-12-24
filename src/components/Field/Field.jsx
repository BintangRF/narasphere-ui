import { useId } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";

/** Stable ids for a field: the control, its label, and its hint/error text. */
export function useFieldIds(id, hint, error) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return {
    fieldId,
    labelId: `${fieldId}-label`,
    descId: (error && error !== true) || hint ? `${fieldId}-desc` : undefined,
  };
}

/** aria-* props every control should spread. */
export function controlA11y({ descId, error, required }) {
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": descId,
    "aria-required": required ? true : undefined,
  };
}

/** Something worth rendering: not null, false or "" (a 0 still counts). */
const hasText = (value) => value != null && value !== false && value !== "";

/**
 * Shared wrapper for every form control: label (+ required mark),
 * the control itself, and hint / error text below.
 *
 * `labelAside` is the mini label at the right of the label row, for a short
 * note such as a format or a unit. Every component that uses Field takes it as
 * a prop of the same name.
 *
 */
export default function Field({
  label,
  labelId,
  htmlFor,
  onLabelClick,
  labelAside,
  hint,
  error,
  descId,
  aside,
  required,
  disabled,
  role,
  className,
  color,
  children,
}) {
  const LabelTag = htmlFor || onLabelClick ? "label" : "span";
  // error={true} marks the field invalid without a message.
  const message = (error === true ? null : error) || hint;

  return (
    <div
      role={role}
      aria-labelledby={role && label ? labelId : undefined}
      aria-describedby={role && message ? descId : undefined}
      aria-required={role === "radiogroup" && required ? true : undefined}
      data-invalid={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
      {...accent(color)}
    >
      {(label || hasText(labelAside)) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <LabelTag
              id={labelId}
              htmlFor={htmlFor}
              onClick={onLabelClick}
              className="min-w-0 max-sm:text-xs font-medium wrap-anywhere text-(--ui-fg-label) sm:text-sm"
            >
              {label}
              {required && (
                <span aria-hidden="true" className="ml-0.5 text-(--ui-danger)">
                  *
                </span>
              )}
            </LabelTag>
          )}
          {hasText(labelAside) && (
            <span className="text-right max-sm:text-xs wrap-anywhere text-(--ui-fg-muted) tabular-nums sm:text-sm">
              {labelAside}
            </span>
          )}
        </div>
      )}

      {children}

      {(message || aside) && (
        <div className="flex items-start justify-between gap-3">
          {message ? (
            <p
              id={descId}
              className={cn(
                "m-0 min-w-0 text-xs wrap-anywhere",
                error ? "text-(--ui-danger)" : "text-(--ui-fg-muted)",
              )}
            >
              {message}
            </p>
          ) : (
            <span />
          )}
          {aside && (
            <span className="shrink-0 text-xs text-(--ui-fg-muted) tabular-nums">
              {aside}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
