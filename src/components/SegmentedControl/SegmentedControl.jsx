import { forwardRef, useId } from "react";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";

// The text size is on the row, so a `text-*` class in `className` changes it.
const rowSize = "max-sm:text-xs sm:text-sm";
const optionSize = "max-sm:min-h-7 px-3 sm:min-h-8";

/**
 * Pick one option from a short row, as joined buttons. Native radios under the
 * hood: arrow keys work, it posts with a plain <form> and works with
 * `register()` like RadioGroup does.
 * Custom value → use with React Hook Form's <Controller>.
 *
 * options: [{ value, label, icon?, disabled? }]
 *
 * State attributes: data-invalid and data-disabled on root; on option and
 * optionControl: data-checked, data-disabled, data-invalid.
 */
const SegmentedControl = /* @__PURE__ */ forwardRef(function SegmentedControl(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    options = [],
    value,
    defaultValue = null,
    onChange,
    onBlur,
    name,
    disabled,
    id,
    className,
    wrapperClassName,
    color,
  },
  ref,
) {
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const autoName = useId();
  const groupName = name ?? autoName;
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const checkedIndex = options.findIndex((o) => o.value === selected);
  // Focus target for RHF: the checked radio, or the first enabled one.
  const focusIndex = Math.max(
    0,
    checkedIndex >= 0 ? checkedIndex : options.findIndex((o) => !o.disabled),
  );

  return (
    <Field
      color={color}
      role="radiogroup"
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
          "box-border flex w-fit max-w-full gap-1 self-start rounded-[0.5rem] bg-(--ui-bg-subtle) p-1",
          rowSize,
          error && "ring-2 ring-(--ui-danger)/40",
          className,
        )}
      >
        {options.map((o, i) => {
          const optionId = `${fieldId}-${i}`;
          const optionDisabled = disabled || o.disabled;
          const checked = i === checkedIndex;
          const state = {
            "data-checked": checked ? "" : undefined,
            "data-disabled": optionDisabled ? "" : undefined,
            "data-invalid": error ? "" : undefined,
          };
          return (
            <label
              key={String(o.value)}
              htmlFor={optionId}
              {...state}
              className={cn(
                "relative box-border inline-flex min-w-0 items-center justify-center gap-2 rounded-[0.25rem] font-medium wrap-anywhere transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--ui-primary)",
                optionSize,
                "flex-auto",
                checked
                  ? "bg-(--ui-bg) text-(--ui-fg) shadow-sm"
                  : "text-(--ui-fg-label) hover:text-(--ui-fg)",
                optionDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer",
              )}
            >
              <input
                ref={i === focusIndex ? ref : undefined}
                id={optionId}
                type="radio"
                name={groupName}
                value={String(o.value)}
                checked={checked}
                onChange={() => setSelected(o.value)}
                onBlur={onBlur}
                disabled={optionDisabled}
                aria-invalid={error ? true : undefined}
                {...state}
                className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
              />
              {o.icon && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 [&>svg]:size-4"
                >
                  {o.icon}
                </span>
              )}
              {o.label}
            </label>
          );
        })}
      </div>
    </Field>
  );
});

export default SegmentedControl;
