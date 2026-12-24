import { forwardRef } from "react";
import Checkbox from "../Checkbox/Checkbox";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";

/**
 * A list of checkboxes whose value is an array of the checked option values.
 * Custom value → use with React Hook Form's <Controller>.
 *
 * options: [{ value, label, description?, disabled? }]
 *
 * State attributes: data-invalid and data-disabled on root; on option and
 * optionControl: data-checked, data-disabled, data-invalid.
 */
const CheckboxGroup = /* @__PURE__ */ forwardRef(function CheckboxGroup(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    options = [],
    value,
    defaultValue = [],
    onChange,
    onBlur,
    name,
    orientation = "vertical",
    disabled,
    id,
    className,
    wrapperClassName,
    color,
  },
  ref,
) {
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const current = selected ?? [];

  function toggle(optionValue) {
    const next = current.includes(optionValue)
      ? current.filter((v) => v !== optionValue)
      : [...current, optionValue];
    // Keep the order of `options`; values without an option (e.g. options
    // still loading) are kept at the end instead of being dropped.
    const known = options.map((o) => o.value);
    setSelected([
      ...known.filter((v) => next.includes(v)),
      ...next.filter((v) => !known.includes(v)),
    ]);
  }

  return (
    <Field
      color={color}
      role="group"
      label={label}
      labelAside={labelAside}
      labelId={labelId}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div
        className={cn(
          orientation === "horizontal"
            ? "flex flex-wrap gap-x-6 gap-y-3"
            : "grid gap-3",
          label && "pt-0.5",
          className,
        )}
      >
        {options.map((o, i) => (
          <Checkbox
            key={String(o.value)}
            ref={i === 0 ? ref : undefined}
            id={`${fieldId}-${i}`}
            name={name}
            value={o.value}
            label={o.label}
            description={o.description}

            checked={current.includes(o.value)}
            onChange={() => toggle(o.value)}
            onBlur={onBlur}
            disabled={disabled || o.disabled}
            aria-invalid={error ? true : undefined}
          />
        ))}
      </div>
    </Field>
  );
});

export default CheckboxGroup;
