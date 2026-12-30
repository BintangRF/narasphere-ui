import { forwardRef } from "react";
import SliderBase from "../Slider/SliderBase";
import { useLabels } from "../../lib/labels";

/**
 * Pick a range with two thumbs. Value is [min, max].
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: `data-invalid` / `data-disabled` (root,
 * control, range, thumb), `data-dragging` (control, thumb) while a thumb is
 * dragged. See SliderBase.
 */
const RangeSlider = /* @__PURE__ */ forwardRef(function RangeSlider(
  {
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    min = 0,
    max = 100,
    thumbLabels,
    ...props
  },
  ref,
) {
  const t = useLabels(
    "RangeSlider",
    { thumbLabels: ["Minimum", "Maximum"] },
    { thumbLabels },
  );
  return (
    <SliderBase
      ref={ref}
      min={min}
      max={max}
      values={value}
      defaultValues={defaultValue ?? [min, max]}
      onValuesChange={onChange}
      onValuesCommit={onChangeEnd}
      thumbLabels={t.thumbLabels}
      {...props}
    />
  );
});

export default RangeSlider;
