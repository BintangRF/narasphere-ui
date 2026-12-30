import { Children, forwardRef, useRef } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState, useMergedRef } from "../../lib/hooks";
import { clampSize, sizeFromKey, sizeFromPointer } from "./size";
import { useLabels } from "../../lib/labels";

/**
 * Splitter: two panels with a bar between them that you drag to give one more
 * room (a list and its details). Pass exactly two children. `className` lands
 * on the root.
 *
 * `direction` is "horizontal" (panels side by side, default) or "vertical"
 * (one above the other; give the root a height, `h-96`). The position is the
 * share of the first panel, in percent: `defaultPosition` (50), or control it
 * with `position` + `onPositionChange(position)`. It stays between `min` and `max` (10 and 90).
 * Each panel scrolls inside itself.
 *
 * The bar is a focusable separator: the arrow keys along the splitter move it
 * by 5 (10 with Shift), Home and End go to the limits. Mouse, touch and pen all
 * drag it. `label` names the bar.
 *
 * State attributes: data-direction on the root, data-dragging on the bar
 * while it is being dragged.
 */
const Splitter = /* @__PURE__ */ forwardRef(function Splitter(
  {
    children,
    direction = "horizontal",
    defaultPosition = 50,
    position,
    onPositionChange,
    min = 10,
    max = 90,
    label,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels("Splitter", { label: "Resize panels" }, { label });
  const vertical = direction === "vertical";
  const [value, setValue] = useControllableState({
    value: position,
    defaultValue: defaultPosition,
    onChange: onPositionChange,
  });
  const share = clampSize(value, min, max);
  const rootRef = useRef(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const dragging = useRef(false);
  const [first, second] = Children.toArray(children);

  function move(e) {
    if (!dragging.current || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    const next = vertical
      ? sizeFromPointer(e.clientY, rect.top, rect.height)
      : sizeFromPointer(e.clientX, rect.left, rect.width);
    setValue(clampSize(next, min, max));
  }

  function stop(e) {
    dragging.current = false;
    delete e.currentTarget.dataset.dragging;
  }

  function onKeyDown(e) {
    const next = sizeFromKey(e.key, share, {
      vertical,
      shift: e.shiftKey,
      min,
      max,
    });
    if (next === null) return;
    e.preventDefault();
    setValue(next);
  }

  return (
    <div
      ref={mergedRef}
      data-direction={vertical ? "vertical" : "horizontal"}
      className={cn(
        "flex min-w-0 overflow-hidden",
        vertical ? "flex-col" : "flex-row",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      <div
        className="min-h-0 min-w-0 shrink-0 grow-0 overflow-auto"
        style={{ flexBasis: `${share}%` }}
      >
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={t.label}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={Math.round(share)}
        aria-valuemin={Math.round(Math.min(min, max))}
        aria-valuemax={Math.round(Math.max(min, max))}
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          e.currentTarget.dataset.dragging = "";
          e.preventDefault();
          e.currentTarget.focus();
        }}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        className={cn(
          "relative z-10 shrink-0 touch-none bg-(--ui-border-subtle) outline-hidden transition-colors hover:bg-(--ui-primary) focus-visible:bg-(--ui-primary) data-dragging:bg-(--ui-primary)",
          vertical ? "h-1.5 cursor-row-resize" : "w-1.5 cursor-col-resize",
        )}
      />
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
    </div>
  );
});

export default Splitter;
