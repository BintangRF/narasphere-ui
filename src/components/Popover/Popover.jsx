import { forwardRef, useEffect, useRef } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useMergedRef } from "../../lib/hooks";
import { renderTrigger, triggerIdFor, usePopup } from "../../lib/popup";
import { popoverClass } from "../../lib/styles";

/**
 * Popover: a panel that opens next to a button when it is pressed, for a few
 * controls or some text that do not deserve a whole dialog (a filter, a short
 * form, details). Put your trigger (one element, usually a Button) as the
 * child, and the panel as `content`.
 *
 * `className` lands on the panel. `wrapperClassName` lands on the wrapper around
 * the trigger (an inline element that shrinks to it). Controlled with `open` +
 * `onOpenChange`, or uncontrolled with `defaultOpen`. `content` can be a
 * function: it gets `{ close }`, to close the panel from a button inside it.
 *
 * It opens below the trigger (above when there is no room) and aligns to the
 * start of it (`align="end"` aligns to the end); it moves to stay on screen and
 * scrolls inside when it is taller than the room. Focus moves into the panel
 * when it opens. Escape closes it and gives the focus back to the trigger; a
 * click outside, or tabbing out of it, closes it. It is not modal: the page
 * stays usable. For something that needs an answer, use Dialog.
 *
 * `trigger="hover"` also opens it when a mouse rests on the trigger (after a
 * short delay) and closes it when the mouse leaves it and the panel; the focus
 * stays where it is. A click or the keyboard still opens it and then it stays
 * until Escape or a click outside. Touch has no hover: it just taps.
 *
 * Name the panel with `label`, or it is named by the trigger.
 *
 * State attributes: data-open on the wrapper, data-side on the panel.
 */
const Popover = /* @__PURE__ */ forwardRef(function Popover(
  {
    children,
    content,
    open,
    defaultOpen = false,
    onOpenChange,
    align = "start",
    trigger = "click",
    label,
    disabled = false,
    className = "",
    wrapperClassName,
    color,
    style,
    onKeyDown,
    onBlur,
    ...props
  },
  ref,
) {
  const popup = usePopup({ open, defaultOpen, onOpenChange, disabled });
  const { isOpen, rootRef, panelRef, panelId, placement } = popup;
  const mergedRef = useMergedRef(ref, rootRef);
  const triggerId = triggerIdFor(children, popup.triggerId);

  const hover = trigger === "hover";
  const hoverTimer = useRef(0);
  const byHover = useRef(false);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);
  useEffect(() => {
    if (!isOpen) byHover.current = false;
  }, [isOpen]);

  function handleEnter(e) {
    if (!hover || disabled || e.pointerType === "touch") return;
    clearTimeout(hoverTimer.current);
    if (isOpen) return;
    hoverTimer.current = setTimeout(() => {
      byHover.current = true;
      popup.setOpen(true);
    }, 100);
  }

  function handleLeave(e) {
    if (!hover || e.pointerType === "touch") return;
    clearTimeout(hoverTimer.current);
    if (isOpen && byHover.current)
      hoverTimer.current = setTimeout(() => popup.close(false), 150);
  }

  // Focus moves into the panel, unless something in it already took it
  // (an autoFocus field), or the mouse opened it and nobody asked for the focus.
  useEffect(() => {
    const panel = panelRef.current;
    if (
      isOpen &&
      panel &&
      !byHover.current &&
      !panel.contains(document.activeElement)
    )
      panel.focus({ preventScroll: true });
  }, [isOpen, panelRef]);

  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (isOpen && e.key === "Escape" && !e.defaultPrevented) {
      // Only this popover, not a dialog or another popover around it.
      e.preventDefault();
      e.stopPropagation();
      popup.close(true);
    }
  }

  function handleBlur(e) {
    onBlur?.(e);
    // Focus left for something outside (not just for the window).
    if (
      isOpen &&
      e.relatedTarget &&
      !rootRef.current?.contains(e.relatedTarget)
    )
      popup.close(false);
  }

  const effectiveAlign = align === "end" ? "end" : placement.align;

  return (
    <span
      ref={mergedRef}
      data-open={isOpen ? "" : undefined}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      className={cn("relative inline-flex", wrapperClassName)}
      {...accent(color, style)}
      {...props}
    >
      {renderTrigger(children, {
        id: triggerId,
        isOpen,
        haspopup: "dialog",
        controls: panelId,
        onClick: () => {
          clearTimeout(hoverTimer.current);
          // A click on a panel the mouse opened keeps it open, it does not toggle.
          if (hover && isOpen && byHover.current) byHover.current = false;
          else popup.setOpen(!isOpen);
        },
      })}
      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          tabIndex={-1}
          aria-label={label}
          aria-labelledby={label ? undefined : triggerId}
          data-side={placement.side}
          data-align={align}
          style={{ maxHeight: placement.maxHeight ?? undefined }}
          className={cn(
            popoverClass({ side: placement.side, align: effectiveAlign }),
            "ui-scroll w-max min-w-[8rem] overflow-y-auto p-3 text-(--ui-fg) outline-hidden max-sm:text-xs sm:text-sm",
            className,
          )}
        >
          {typeof content === "function"
            ? content({ close: () => popup.close(true) })
            : content}
        </div>
      )}
    </span>
  );
});

export default Popover;
