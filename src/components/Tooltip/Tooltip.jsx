import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { toRem, useMergedRef } from "../../lib/hooks";
import { placeTooltip } from "./placement";

// Where the tooltip box sits around the trigger. The padding on the box is the
// gap, and it is part of the box, so the pointer can move onto the tooltip
// without it closing.
const sides = {
  top: "bottom-full left-1/2 -translate-x-1/2 pb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 pt-2",
  left: "right-full top-1/2 -translate-y-1/2 pr-2",
  right: "left-full top-1/2 -translate-y-1/2 pl-2",
};

// The arrow sits on the bubble edge that faces the element and points at it. It
// starts one hairline inside the bubble, so no seam shows between the two.
const arrows = {
  top: "top-[calc(100%-0.0625rem)] h-1.5 w-2.5 -translate-x-1/2 [clip-path:polygon(0_0,100%_0,50%_100%)]",
  bottom:
    "bottom-[calc(100%-0.0625rem)] h-1.5 w-2.5 -translate-x-1/2 [clip-path:polygon(50%_0,0_100%,100%_100%)]",
  left: "left-[calc(100%-0.0625rem)] h-2.5 w-1.5 -translate-y-1/2 [clip-path:polygon(0_0,100%_50%,0_100%)]",
  right:
    "right-[calc(100%-0.0625rem)] h-2.5 w-1.5 -translate-y-1/2 [clip-path:polygon(100%_0,0_50%,100%_100%)]",
};

const has = (node) => node != null && node !== false && node !== "";

// A click focuses a button too: only a keyboard focus opens the tooltip.
function focusVisible(el) {
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

/**
 * Tooltip: a short text that appears when the pointer rests on an element or
 * the keyboard focuses it. Put it around one element (a button, an icon, a
 * link). A tooltip is a hint: never the only place for something important,
 * as a touch screen has no hover.
 * `className` lands on the bubble (`max-w-xs`, `text-sm`, `px-4`).
 * `wrapperClassName` lands on the wrapper around the child. `color` is the
 * color of the bubble.
 *
 * `content` is the text (nothing is shown when it is empty). `side` is where
 * it opens: "top" (default), "bottom", "left" or "right". It moves to the other
 * side when there is no room, and slides along the edge to stay on screen.
 * `delay` is the wait in milliseconds before a hover opens it (100 by
 * default); a keyboard focus opens it right away. Escape, a click and leaving
 * the element close it. `disabled` turns it off.
 *
 * The wrapper is an inline element that shrinks to its child; give it a
 * `wrapperClassName` such as `block` or `w-full` when the child must fill a row.
 * When the child is an element, it gets `aria-describedby` while the tooltip
 * is open.
 *
 * State attributes (on tooltip): data-side.
 */
const Tooltip = /* @__PURE__ */ forwardRef(function Tooltip(
  {
    content,
    children,
    side = "top",
    delay = 100,
    disabled = false,
    className = "",
    wrapperClassName,
    color,
    ...props
  },
  ref,
) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState({ side: null, shift: 0 });
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const timer = useRef();
  const mergedRef = useMergedRef(ref, rootRef);
  const enabled = !disabled && has(content);
  const visible = open && enabled;
  const wanted = sides[side] ? side : "top";
  const placed = placement.side ?? wanted;

  const show = (wait) => {
    clearTimeout(timer.current);
    if (!enabled) return;
    if (wait > 0) timer.current = setTimeout(() => setOpen(true), wait);
    else setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape closes it, from anywhere on the page.
  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible]);

  // Measure and place it before it is painted, and again on resize and scroll.
  useLayoutEffect(() => {
    if (!visible) {
      setPlacement((p) => (p.side === null ? p : { side: null, shift: 0 }));
      return;
    }
    const update = () => {
      const root = rootRef.current;
      const panel = panelRef.current;
      if (!root || !panel) return;
      const a = root.getBoundingClientRect();
      // Measure at the wanted side with no shift, as the box is built for it.
      const result = placeTooltip({
        side: wanted,
        anchor: { top: a.top, left: a.left, width: a.width, height: a.height },
        panel: { width: panel.offsetWidth, height: panel.offsetHeight },
        viewport: {
          width: document.documentElement.clientWidth,
          height: window.innerHeight,
        },
      });
      setPlacement((p) =>
        p.side === result.side && p.shift === result.shift ? p : result,
      );
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [visible, wanted]);

  const vertical = placed === "top" || placed === "bottom";
  const shiftStyle = placement.shift
    ? { [vertical ? "marginLeft" : "marginTop"]: toRem(placement.shift) }
    : undefined;

  // The tooltip slides along the edge to stay on screen; the arrow slides back
  // by the same amount so it keeps pointing at the middle of the element, and
  // stays clear of the rounded corners.
  const arrowStyle = {
    [vertical ? "left" : "top"]: placement.shift
      ? `clamp(0.875rem, calc(50% + ${toRem(-placement.shift)}), calc(100% - 0.875rem))`
      : "50%",
  };

  const trigger =
    visible && isValidElement(children)
      ? cloneElement(children, {
          "aria-describedby": [children.props["aria-describedby"], id]
            .filter(Boolean)
            .join(" "),
        })
      : children;

  return (
    <span
      ref={mergedRef}
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onFocus={(e) => focusVisible(e.target) && show(0)}
      onBlur={hide}
      onPointerDown={hide}
      className={cn("relative inline-flex", wrapperClassName)}
      {...props}
    >
      {trigger}
      {visible && (
        <span
          ref={panelRef}
          id={id}
          role="tooltip"
          data-side={placed}
          {...accent(color, shiftStyle)}
          className={cn(
            "absolute z-50 w-max max-w-[min(20rem,calc(100vw-1rem))]",
            sides[placed],
          )}
        >
          <span
            className={cn(
              "relative block rounded-[0.5rem] px-2 py-1 leading-4 wrap-anywhere shadow-md max-sm:text-xs sm:text-xs motion-safe:animate-[ui-fade-in_0.12s_ease-out]",
              color
                ? "bg-(--ui-primary) text-(--ui-primary-fg)"
                : "bg-(--ui-fg) text-(--ui-bg)",
              className,
            )}
          >
            {content}
            <span
              aria-hidden="true"
              style={arrowStyle}
              className={cn(
                "absolute",
                color ? "bg-(--ui-primary)" : "bg-(--ui-fg)",
                arrows[placed],
              )}
            />
          </span>
        </span>
      )}
    </span>
  );
});

export default Tooltip;
