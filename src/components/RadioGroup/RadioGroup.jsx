import { forwardRef, useId } from "react";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";

// The dot is a share of the box (0.375rem on a phone and from 40rem up), drawn
// as a gradient, so a radio resized from `className` keeps it.
const dotSize =
  "max-sm:size-3.5 sm:size-4 checked:[background-origin:border-box] max-sm:checked:bg-[radial-gradient(circle_closest-side,var(--ui-bg)_36%,var(--ui-primary)_49%)] sm:checked:bg-[radial-gradient(circle_closest-side,var(--ui-bg)_31%,var(--ui-primary)_44%)]";
const textSize = "max-sm:text-xs sm:text-sm";

/**
 * Single choice from a list. Native radios (arrow keys work out of the box).
 * Custom value → use with React Hook Form's <Controller>.
 *
 * options: [{ value, label, description?, disabled? }]
 * variant: "default" | "card"
 *
 * State attributes: data-invalid and data-disabled on root; on option and
 * optionControl: data-checked, data-disabled, data-invalid.
 */
const RadioGroup = /* @__PURE__ */ forwardRef(function RadioGroup(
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
    orientation = "vertical",
    variant = "default",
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
  const isCard = variant === "card";
  // Focus target for RHF: the checked radio, or the first enabled one.
  const focusIndex = Math.max(
    0,
    options.findIndex((o) => o.value === selected) >= 0
      ? options.findIndex((o) => o.value === selected)
      : options.findIndex((o) => !o.disabled),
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
          orientation === "horizontal"
            ? isCard
              ? "grid gap-3 sm:auto-cols-fr sm:grid-flow-col"
              : "flex flex-wrap gap-x-6 gap-y-3"
            : "grid gap-3",
          label && "pt-0.5",
          className,
        )}
      >
        {options.map((o, i) => {
          const optionId = `${fieldId}-${i}`;
          const optionDisabled = disabled || o.disabled;
          const checked = selected === o.value;
          // The same state attributes go on the row and on the radio.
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
                "flex items-start gap-2.5",
                textSize,
                optionDisabled
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer",
                isCard &&
                  "box-border rounded-[0.5rem] border border-solid bg-(--ui-bg) p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ui-primary)/30",
                isCard &&
                  (checked
                    ? "border-(--ui-primary) bg-(--ui-primary)/5"
                    : error
                      ? "border-(--ui-danger)/50"
                      : "border-(--ui-border-subtle) hover:border-(--ui-border)"),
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
                className={cn(
                  "box-border m-0 mt-0.5 shrink-0 cursor-pointer appearance-none rounded-full border border-solid bg-(--ui-bg) transition-[border] checked:border-(--ui-primary)",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed",
                  isCard && "focus-visible:outline-0",
                  error ? "border-(--ui-danger)" : "border-(--ui-border)",
                  dotSize,
                )}
              />
              <span className="grid min-w-0 gap-0.5 wrap-anywhere">
                <span className="font-medium text-(--ui-fg)">{o.label}</span>
                {o.description && (
                  <span className="text-(--ui-fg-muted)">{o.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </Field>
  );
});

export default RadioGroup;
