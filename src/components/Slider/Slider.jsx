import { forwardRef } from "react";
import SliderBase from "./SliderBase";

/**
 * Pick a single number by dragging. Value is a number.
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes:
 * `data-invalid` / `data-disabled` (root, control, range, thumb),
 * `data-dragging` (control, thumb) while a thumb is dragged. See SliderBase.
 */
const Slider = /* @__PURE__ */ forwardRef(function Slider(
  { value, defaultValue, onChange, onChangeEnd, min = 0, ...props },
  ref,
) {
  return (
    <SliderBase
      ref={ref}
      min={min}
      values={value === undefined ? undefined : [value ?? min]}
      defaultValues={[defaultValue ?? min]}
      onValuesChange={(v) => onChange?.(v[0])}
      onValuesCommit={(v) => onChangeEnd?.(v[0])}
      {...props}
    />
  );
});

export default Slider;
