import { forwardRef, useRef, useState } from "react";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";

const trackHeight = "max-sm:h-1.5 sm:h-1.5";
const thumbSize = "max-sm:size-3.5 sm:size-4";

const decimalsOf = (n) => (String(n).split(".")[1] ?? "").length;

/**
 * Shared engine for Slider (one thumb) and RangeSlider (two thumbs).
 * Pointer + keyboard (arrows, PageUp/PageDown, Home/End), role="slider".
 * Internally always works with an array of values.
 *
 * State attributes: `data-invalid` /
 * `data-disabled` (root, control, range, thumb), `data-dragging` (control,
 * thumb) while a thumb is dragged.
 */
const SliderBase = /* @__PURE__ */ forwardRef(function SliderBase(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    min = 0,
    max = 100,
    step = 1,
    minStepsBetween = 0,
    values,
    defaultValues,
    onValuesChange,
    onValuesCommit,
    onBlur,
    showValue = true,
    formatValue = (v) => String(v),
    disabled,
    name,
    id,
    className,
    wrapperClassName,

    thumbLabels = [],
    color,
  },
  ref,
) {
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const [current, setCurrent] = useControllableState({
    value: values,
    defaultValue: defaultValues,
    onChange: onValuesChange,
  });
  const vals = current ?? defaultValues ?? [min];
  const trackRef = useRef(null);
  const dragging = useRef(-1);
  // Same as `dragging`, as state: the thumb being dragged shows data-dragging.
  const [dragIndex, setDragIndex] = useState(-1);
  // Latest values during a drag. With a controlled value the props only
  // catch up after the parent re-renders (or never, if the parent only
  // listens to onChangeEnd), so the commit must not read `vals`.
  const latest = useRef(vals);
  const precision = decimalsOf(step);

  const snap = (raw) => {
    const stepped = Math.round((raw - min) / step) * step + min;
    return Number(Math.min(max, Math.max(min, stepped)).toFixed(precision));
  };
  // Clamped, so a controlled value outside min / max still draws on the track.
  const pct = (v) =>
    max > min ? Math.min(100, Math.max(0, ((v - min) / (max - min)) * 100)) : 0;

  function update(index, raw, base = vals) {
    let v = snap(raw);
    const gap = minStepsBetween * step;
    if (base.length === 2) {
      if (index === 0) v = Math.min(v, base[1] - gap);
      else v = Math.max(v, base[0] + gap);
    }
    if (v === base[index]) return base;
    const next = base.map((x, i) => (i === index ? v : x));
    setCurrent(next);
    return next;
  }

  const valueFromPointer = (clientX) => {
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * (max - min);
  };

  function handlePointerDown(e) {
    if (disabled || e.button !== 0) return;
    e.preventDefault();
    const raw = valueFromPointer(e.clientX);
    let index = 0;
    if (vals.length === 2) {
      if (raw > vals[1]) index = 1;
      else if (raw < vals[0]) index = 0;
      else index = Math.abs(raw - vals[0]) <= Math.abs(raw - vals[1]) ? 0 : 1;
    }
    dragging.current = index;
    setDragIndex(index);
    trackRef.current.setPointerCapture(e.pointerId);
    latest.current = update(index, raw);
    focusThumb(index);
  }

  const focusThumb = (index) =>
    trackRef.current?.querySelectorAll('[role="slider"]')[index]?.focus();

  function handlePointerMove(e) {
    if (dragging.current < 0) return;
    const raw = valueFromPointer(e.clientX);
    const base = latest.current;
    // Both thumbs on the same value: move whichever one the pointer pulls,
    // otherwise [0, 0] could never be dragged apart.
    if (base.length === 2 && base[0] === base[1] && raw !== base[0]) {
      const index = raw > base[0] ? 1 : 0;
      if (index !== dragging.current) {
        dragging.current = index;
        setDragIndex(index);
        focusThumb(index);
      }
    }
    latest.current = update(dragging.current, raw, base);
  }

  function handlePointerUp() {
    if (dragging.current < 0) return;
    dragging.current = -1;
    setDragIndex(-1);
    onValuesCommit?.(latest.current);
  }

  function handleKeyDown(e, index) {
    if (disabled) return;
    const big = Math.max(step, (max - min) / 10);
    const delta = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: big,
      PageDown: -big,
    }[e.key];
    let next;
    if (delta !== undefined) next = update(index, vals[index] + delta);
    else if (e.key === "Home") next = update(index, min);
    else if (e.key === "End") next = update(index, max);
    else return;
    e.preventDefault();
    onValuesCommit?.(next);
  }

  const display =
    vals.length === 2
      ? `${formatValue(vals[0])} – ${formatValue(vals[1])}`
      : formatValue(vals[0]);
  const fillStart = vals.length === 2 ? pct(vals[0]) : 0;
  const fillEnd = pct(vals[vals.length - 1]);

  return (
    <Field
      color={color}
      role="group"
      label={label}
      labelId={labelId}
      // Your own labelAside replaces the value; null / false hides it.
      labelAside={
        labelAside === undefined ? (showValue ? display : null) : labelAside
      }
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-dragging={dragIndex >= 0 ? "" : undefined}
        className={cn(
          "relative flex h-6 touch-none items-center select-none",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        )}
      >
        <div
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            "relative w-full rounded-full bg-(--ui-bg-strong)",
            trackHeight,
            className,
          )}
        >
          <div
            style={{ left: `${fillStart}%`, right: `${100 - fillEnd}%` }}
            data-invalid={error ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            className={cn(
              "absolute inset-y-0 rounded-full",
              error ? "bg-(--ui-danger)" : "bg-(--ui-primary)",
            )}
          />
          {vals.map((v, i) => (
            <span
              key={i}
              ref={i === 0 ? ref : undefined}
              id={i === 0 ? fieldId : undefined}
              role="slider"
              tabIndex={disabled ? -1 : 0}
              aria-label={thumbLabels[i]}
              aria-labelledby={!thumbLabels[i] && label ? labelId : undefined}
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={v}
              aria-valuetext={formatValue(v)}
              aria-orientation="horizontal"
              aria-disabled={disabled || undefined}
              aria-invalid={error ? true : undefined}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onBlur={onBlur}
              style={{ left: `${pct(v)}%` }}
              data-invalid={error ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
              data-dragging={dragIndex === i ? "" : undefined}
              className={cn(
                "absolute top-1/2 box-border -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-solid bg-white shadow-sm transition-shadow",
                "focus-visible:ring-4 focus-visible:outline-hidden",
                error
                  ? "border-(--ui-danger) focus-visible:ring-(--ui-danger)/25"
                  : "border-(--ui-primary) focus-visible:ring-(--ui-primary)/20",
                thumbSize,
              )}
            />
          ))}
        </div>
      </div>
      {name &&
        vals.map((v, i) => (
          <input
            key={i}
            type="hidden"
            name={vals.length === 2 ? `${name}[${i}]` : name}
            value={v}
          />
        ))}
    </Field>
  );
});

export default SliderBase;
