// What Popover and DropdownMenu share: the open state, closing on an outside
// click, the placement next to the trigger, and the trigger element itself.
import {
  cloneElement,
  createElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import { useClickOutside, useControllableState, usePlacement } from "./hooks";

/**
 * Open state and refs of a panel that opens from a trigger.
 *
 * Controlled with `open` + `onOpenChange`, or uncontrolled with `defaultOpen`.
 * `disabled` keeps it closed (and closes it when it becomes disabled).
 * `close(true)` also gives the focus back to the trigger (the first element of
 * the root), which is what Escape and choosing something should do; closing by
 * an outside click or by tabbing away must not steal the focus.
 */
export function usePopup({
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
}) {
  const [state, setState] = useControllableState({
    value: open,
    defaultValue: Boolean(defaultOpen),
    onChange: onOpenChange,
  });
  const rootRef = useRef(null);
  const panelRef = useRef(null);
  const triggerId = useId();
  const panelId = useId();
  const isOpen = Boolean(state) && !disabled;

  const setOpen = useCallback((next) => setState(Boolean(next)), [setState]);
  const close = useCallback(
    (restoreFocus = false) => {
      setState(false);
      if (restoreFocus)
        rootRef.current?.firstElementChild?.focus?.({ preventScroll: true });
    },
    [setState],
  );

  useEffect(() => {
    if (disabled && state) setState(false);
  }, [disabled, state, setState]);

  useClickOutside(rootRef, () => close(false), isOpen);
  const placement = usePlacement(rootRef, panelRef, isOpen);

  return {
    isOpen,
    setOpen,
    close,
    rootRef,
    panelRef,
    triggerId,
    panelId,
    placement,
  };
}

/** The id a trigger will have: its own when it has one. */
export function triggerIdFor(children, fallback) {
  return isValidElement(children) && children.props.id
    ? children.props.id
    : fallback;
}

/**
 * The trigger: your element with the aria attributes and a click handler added
 * (your own handlers still run first, and `preventDefault()` in one of them
 * stops ours). Anything that is not an element (text) is put in a plain button.
 */
export function renderTrigger(
  children,
  { id, isOpen, haspopup, controls, onClick, onKeyDown },
) {
  const aria = {
    id,
    "aria-haspopup": haspopup,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? controls : undefined,
  };
  const chain = (own, ours) => (e) => {
    own?.(e);
    if (!e.defaultPrevented) ours?.(e);
  };
  if (isValidElement(children)) {
    return cloneElement(children, {
      ...aria,
      onClick: chain(children.props.onClick, onClick),
      onKeyDown: chain(children.props.onKeyDown, onKeyDown),
    });
  }
  return createElement(
    "button",
    {
      type: "button",
      ...aria,
      onClick,
      onKeyDown,
      className:
        "m-0 cursor-pointer border-0 bg-transparent p-0 font-[inherit] text-inherit",
    },
    children,
  );
}
