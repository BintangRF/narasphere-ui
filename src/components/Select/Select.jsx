import { forwardRef } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { ChevronDownIcon } from "../../lib/icons";
import {
  bareInputClass,
  controlHeight,
  frameClass,
  nativeOptionClass,
  padL,
} from "../../lib/styles";

const renderOption = (o) => (
  <option
    key={String(o.value)}
    value={o.value}
    disabled={o.disabled}
    data-disabled={o.disabled ? "" : undefined}
  >
    {o.label}
  </option>
);

/**
 * Styled native <select>. Lightweight, and uses the OS picker on mobile.
 * Works with `register()`.
 *
 * options: [{ value, label, disabled? }] or groups [{ label, options: [...] }]
 *
 */
const Select = /* @__PURE__ */ forwardRef(function Select(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    options = [],
    placeholder,
    children,
    id,
    className = "",
    wrapperClassName,

    disabled,
    color,
    ...props
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);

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
      >
        <select
          ref={ref}
          id={fieldId}
          disabled={disabled}
          {...controlA11y({ descId, error, required })}
          className={cn(
            bareInputClass,
            padL,
            "cursor-pointer appearance-none pr-9 has-[.ns-placeholder:checked]:text-(--ui-fg-subtle)",
            nativeOptionClass,
          )}
          {...props}
        >
          {placeholder != null && (
            <option value="" className="ns-placeholder">
              {placeholder}
            </option>
          )}
          {children ??
            options.map((o) =>
              o.options ? (
                <optgroup key={o.label} label={o.label}>
                  {o.options.map((x) => renderOption(x))}
                </optgroup>
              ) : (
                renderOption(o)
              ),
            )}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-3 max-sm:size-3.5 text-(--ui-fg-subtle) sm:size-4" />
      </div>
    </Field>
  );
});

export default Select;
