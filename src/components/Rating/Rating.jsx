import { forwardRef, useId, useState } from "react";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { StarIcon } from "../../lib/icons";
import { fill, starCount } from "./fill";
import { useLabels } from "../../lib/labels";

// A star is 1em wide: the row sets the font size (1.25rem on a phone, 1.5rem
// from 40rem up), so a `text-*` class in `className` resizes every star.
const starSize = "size-[1em]";
const rowSize = "max-sm:text-xl sm:text-2xl";

const defaultLabel = (n, max) => `${n} of ${max}`;

/**
 * Star rating: the user picks 1 to `max` stars, or it shows a score.
 * Native radios under the hood: arrow keys change the rating, it posts with a
 * plain <form> and works with React Hook Form's <Controller>.
 *
 * The value is a number: 0 means no rating (`null` and `undefined` count as 0).
 * Pointing at a star previews it. `allowClear` (on by default) lets the user
 * click the chosen star again, or press Delete or Backspace, to go back to 0.
 *
 * `readOnly` shows the score without inputs, and may be fractional: 4.3 fills
 * four stars and 30% of the fifth. `max` is the number of stars (5 by default,
 * from 1 to 20). `getLabel(n, max)` returns the accessible name of a star
 * ("3 of 5" by default), so it can be translated. Without a visible `label`,
 * name the group with `aria-label`.
 *
 * `color` is the color of the filled stars (any CSS color). It sets
 * `--ui-rating`, which falls back to `--ui-warning`.
 *
 * State attributes: data-invalid and data-disabled on root; on star and
 * starControl: data-checked, data-disabled, data-invalid.
 */
const Rating = /* @__PURE__ */ forwardRef(function Rating(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    value,
    defaultValue = 0,
    onChange,
    onBlur,
    name,
    max = 5,
    readOnly = false,
    allowClear = true,
    getLabel: getLabelProp,
    disabled,
    id,
    className,
    wrapperClassName,

    "aria-label": ariaLabel,
    color,
  },
  ref,
) {
  const count = starCount(max);
  const { getLabel } = useLabels(
    "Rating",
    { getLabel: defaultLabel },
    { getLabel: getLabelProp },
  );
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const autoName = useId();
  const groupName = name ?? autoName;
  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const [hover, setHover] = useState(null);
  const current = Number.isFinite(selected) ? selected : 0;
  const shown = !readOnly && !disabled && hover != null ? hover : current;
  // Focus target for RHF: the chosen star, or the first one.
  const focusStar = current >= 1 && current <= count ? Math.round(current) : 1;
  const clear = () => allowClear && current > 0 && setSelected(0);

  const stars = Array.from({ length: count }, (_, i) => {
    const filled = fill(i, shown);
    const icon = (
      <span
        aria-hidden="true"
        className={cn("relative inline-flex shrink-0", starSize)}
      >
        <StarIcon className="absolute inset-0 size-full text-(--ui-fg-muted)" />
        {filled > 0 && (
          <StarIcon
            fill="currentColor"
            className="absolute inset-0 size-full text-(--ui-rating,var(--ui-warning))"
            style={
              filled < 1
                ? { clipPath: `inset(0 ${(1 - filled) * 100}% 0 0)` }
                : undefined
            }
          />
        )}
      </span>
    );
    if (readOnly)
      return (
        <span key={i} className="flex">
          {icon}
        </span>
      );

    const n = i + 1;
    const checked = current === n;
    const state = {
      "data-checked": checked ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      "data-invalid": error ? "" : undefined,
    };
    return (
      <label
        key={n}
        htmlFor={`${fieldId}-${n}`}
        onMouseEnter={() => setHover(n)}
        {...state}
        className={cn(
          "relative inline-flex rounded-[0.25rem] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--ui-primary)",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        <input
          ref={n === focusStar ? ref : undefined}
          id={`${fieldId}-${n}`}
          type="radio"
          name={groupName}
          value={n}
          checked={checked}
          disabled={disabled}
          aria-label={getLabel(n, count)}
          aria-invalid={error ? true : undefined}
          onChange={() => setSelected(n)}
          onClick={() => checked && clear()}
          onBlur={onBlur}
          {...state}
          className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
        />
        {icon}
      </label>
    );
  });

  // `color` is the color of the filled stars (--ui-rating), not the brand color.
  const starStyle =
    typeof color === "string" && color ? { "--ui-rating": color } : undefined;

  const row = cn(
    "flex w-fit max-w-full flex-wrap gap-0.5",
    rowSize,
    disabled && "opacity-60",
    error && "rounded-[0.25rem] ring-2 ring-(--ui-danger)/40",
    className,
  );

  return (
    <Field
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
      {readOnly ? (
        <div
          role="img"
          aria-label={getLabel(Math.round(current * 10) / 10, count)}
          className={row}
          style={starStyle}
        >
          {stars}
        </div>
      ) : (
        <div
          role="radiogroup"
          aria-label={label ? undefined : ariaLabel}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={descId}
          aria-required={required ? true : undefined}
          onMouseLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "Delete" || e.key === "Backspace") {
              e.preventDefault();
              clear();
            }
          }}
          className={row}
          style={starStyle}
        >
          {stars}
        </div>
      )}
    </Field>
  );
});

export default Rating;
