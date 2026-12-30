import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { XIcon } from "../../lib/icons";
import { closeButtonClass } from "../../lib/styles";
import {
  closeDialog,
  getDialog,
  getServerDialog,
  openDialog,
  subscribe,
} from "./dialogStore";
import {
  toRem,
  useControllableState,
  useIsClient,
  useMergedRef,
  usePresence,
} from "../../lib/hooks";
import { useLabels } from "../../lib/labels";

const width = "max-w-lg";

// Where the box sits. "center" (default) is a window, "top" a window near the
// top (a command palette), "left" and "right" a panel along an edge (a drawer).
// Each entry says how the overlay is laid out, how the box is placed and sized,
// and which animation it uses to come in and go out.
const placements = {
  center: {
    overlay: "p-4",
    box: "m-auto rounded-[0.5rem] border",
    size: width,
    enter: "motion-safe:animate-[ui-pop-in_150ms_ease-out]",
    exit: "motion-safe:animate-[ui-pop-out_150ms_ease-in_forwards]",
  },
  top: {
    overlay: "p-4",
    box: "mx-auto mt-[10vh] mb-auto rounded-[0.5rem] border",
    size: width,
    enter: "motion-safe:animate-[ui-pop-in_150ms_ease-out]",
    exit: "motion-safe:animate-[ui-pop-out_150ms_ease-in_forwards]",
  },
  right: {
    overlay: "p-0",
    box: "mr-0 ml-auto min-h-full rounded-none border-l",
    size: "max-w-xs",
    enter: "motion-safe:animate-[ui-slide-in-right_200ms_ease-out]",
    exit: "motion-safe:animate-[ui-slide-out-right_150ms_ease-in_forwards]",
  },
  left: {
    overlay: "p-0",
    box: "mr-auto ml-0 min-h-full rounded-none border-r",
    size: "max-w-xs",
    enter: "motion-safe:animate-[ui-slide-in-left_200ms_ease-out]",
    exit: "motion-safe:animate-[ui-slide-out-left_150ms_ease-in_forwards]",
  },
};

// ---------------------------------------------------------------------------
// Shared state of all open dialogs (a dialog can open another one).
// Only the last one in `stack` reacts to the keyboard and keeps the focus.
// ---------------------------------------------------------------------------
const stack = [];
let scrollLocks = 0;
let restoreScroll = null;

/**
 * Stop the page behind the dialog from scrolling, without shifting it sideways.
 *
 * The scrollbar disappears with overflow hidden and the page gets wider, so the
 * body is padded by the width of the scrollbar. The width is also set as
 * `--ui-scroll-gap` on <html>: an element that is fixed against the right edge
 * (the Toaster, your own header) can use it to stay where it
 * is. (`scrollbar-gutter: stable` would keep the room as well, but the backdrop
 * then stops short of it and a strip of the page stays bright.)
 */
function lockScroll() {
  if (scrollLocks++ > 0) return;
  const { body, documentElement } = document;
  const before = {
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
    gap: documentElement.style.getPropertyValue("--ui-scroll-gap"),
  };
  const gap = window.innerWidth - documentElement.clientWidth;
  if (gap > 0) {
    const padding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.paddingRight = toRem(padding + gap);
    documentElement.style.setProperty("--ui-scroll-gap", toRem(gap));
  }
  body.style.overflow = "hidden";
  restoreScroll = () => {
    body.style.overflow = before.overflow;
    body.style.paddingRight = before.paddingRight;
    if (before.gap)
      documentElement.style.setProperty("--ui-scroll-gap", before.gap);
    else documentElement.style.removeProperty("--ui-scroll-gap");
  };
}

function unlockScroll() {
  if (--scrollLocks > 0) return;
  restoreScroll?.();
  restoreScroll = null;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable]:not([contenteditable="false"])';

const tabbables = (root) =>
  [...root.querySelectorAll(FOCUSABLE)].filter(
    (el) => el.getClientRects().length > 0,
  );

/**
 * Dialog (modal): a window on top of the page. The page behind cannot be
 * scrolled or reached with the keyboard until it closes.
 *
 * Open it without any state of your own, in one of two ways:
 *   - give it an `id` and call `dialog.open("id")` / `dialog.close("id")` from
 *     anywhere (the state is global, see dialogStore.js and `useDialog`);
 *   - give it a `trigger`, an element that opens it when clicked.
 * Or control it yourself with `open` + `onOpenChange` (this wins over `id`).
 * It is drawn in `document.body` (or in
 * `container`), so it is not cut off by a parent with overflow or transform.
 * It scrolls as a whole, so a dropdown or a date picker inside it is never
 * clipped by the dialog.
 *
 * Keyboard: Escape closes (`closeOnEscape`), Tab stays inside. Focus goes to
 * the first focusable element of the body or footer (or to an element with
 * `autoFocus`), and returns to what had it when the dialog closes.
 *
 * `role="alertdialog"` is for a question that needs an answer (confirm a
 * delete): a click on the backdrop does not close it unless you ask for it
 * with `closeOnOverlayClick`.
 *
 * Without a `title`, give the dialog a name with `aria-label`.
 * `className` lands on the dialog box (the width is `max-w-*`, see Customizing).
 *
 * `placement` is "center" (default), "top" (a window near the top, for a
 * search or command palette), or "left" and "right" (a drawer: a panel along
 * the edge that slides in and takes the full height). An unknown one falls
 * back to "center".
 *
 * State attributes: data-closing (on overlay and root while the exit animation plays).
 */
const Dialog = /* @__PURE__ */ forwardRef(function Dialog(
  {
    id,
    open,
    defaultOpen = false,
    onOpenChange,
    trigger,
    title,
    description,
    footer,
    children,
    role = "dialog",
    placement = "center",
    showClose = true,
    closeLabel,
    closeOnOverlayClick,
    closeOnEscape = true,
    container,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  // With an `id` (and no `open` prop) the state is the global one.
  const shared = id !== undefined && open === undefined;
  const entry = useSyncExternalStore(
    subscribe,
    () => getDialog(id),
    getServerDialog,
  );
  const [isOpen, setOpen] = useControllableState({
    value: open !== undefined ? open : shared ? entry.open : undefined,
    defaultValue: defaultOpen,
    onChange: (next) => {
      if (shared) (next ? openDialog : closeDialog)(id);
      onOpenChange?.(next);
    },
  });
  const isClient = useIsClient();
  const t = useLabels("Dialog", { closeLabel: "Close" }, { closeLabel });
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const mergedRef = useMergedRef(panelRef, ref);
  const triggerEl = useRef(null);
  const downOnOverlay = useRef(false);
  const titleId = useId();
  const descId = useId();
  const mounted = usePresence(isOpen, overlayRef);
  const dismissOnOverlay = closeOnOverlayClick ?? role !== "alertdialog";
  const place = placements[placement] ?? placements.center;

  // The effect below must not restart when these change (it would restore
  // the focus), so it reads the latest values from a ref.
  const latest = useRef({});
  latest.current = { setOpen, closeOnEscape };

  useEffect(() => {
    if (!isOpen) return;
    const panel = panelRef.current;
    if (!panel) return;

    const entry = {};
    stack.push(entry);
    const isTop = () => stack[stack.length - 1] === entry;
    const returnTo = triggerEl.current ?? document.activeElement;
    lockScroll();

    if (!panel.contains(document.activeElement)) {
      const first = tabbables(panel).find((el) => el !== closeRef.current);
      (first ?? panel).focus({ preventScroll: true });
    }

    const onKeyDown = (e) => {
      if (!isTop()) return;
      if (e.key === "Escape") {
        if (e.defaultPrevented || !latest.current.closeOnEscape) return;
        e.preventDefault();
        latest.current.setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = tabbables(panel);
      if (items.length === 0) {
        e.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = panel.contains(active) && active !== panel;
      if (e.shiftKey && (!inside || active === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || active === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    // Focus that lands outside (a script, a click on something above the
    // backdrop) is brought back.
    const onFocusIn = (e) => {
      if (isTop() && !panel.contains(e.target)) {
        (tabbables(panel)[0] ?? panel).focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
      stack.splice(stack.indexOf(entry), 1);
      unlockScroll();
      if (returnTo instanceof HTMLElement && returnTo.isConnected)
        returnTo.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const triggerNode = isValidElement(trigger)
    ? cloneElement(trigger, {
        "aria-haspopup": "dialog",
        "aria-expanded": isOpen,
        onClick: (e) => {
          trigger.props.onClick?.(e);
          if (e.defaultPrevented) return;
          triggerEl.current = e.currentTarget;
          setOpen(true);
        },
      })
    : null;

  const closing = !isOpen;
  const hasHeading = Boolean(title || description);
  const hasBody = children != null && children !== false;
  const target = container ?? (isClient ? document.body : null);

  return (
    <>
      {triggerNode}
      {isClient &&
        mounted &&
        target &&
        createPortal(
          <div
            ref={overlayRef}
            data-closing={closing ? "" : undefined}
            // Keep the focus inside the dialog when the backdrop is pressed.
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
            // Close only when the press AND the release are on the backdrop,
            // so a text selection that ends outside the box does not close it.
            onPointerDown={(e) => {
              downOnOverlay.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              const onBackdrop =
                downOnOverlay.current && e.target === e.currentTarget;
              downOnOverlay.current = false;
              if (onBackdrop && dismissOnOverlay) setOpen(false);
            }}
            className={cn(
              "fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-(--ui-overlay)",
              place.overlay,
              closing
                ? "motion-safe:animate-[ui-fade-out_150ms_ease-in_forwards]"
                : "motion-safe:animate-[ui-fade-in_150ms_ease-out]",
            )}
          >
            <div
              ref={mergedRef}
              role={role}
              aria-modal="true"
              aria-labelledby={title ? titleId : undefined}
              aria-describedby={description ? descId : undefined}
              tabIndex={-1}
              data-closing={closing ? "" : undefined}
              className={cn(
                "box-border relative flex w-full flex-col border-solid border-(--ui-border-subtle) bg-(--ui-bg) text-(--ui-fg) shadow-xl outline-hidden",
                place.box,
                place.size,
                closing ? place.exit : place.enter,
                className,
              )}
              {...accent(color, style)}
              {...props}
            >
              {(hasHeading || showClose) && (
                <div
                  className={cn(
                    "flex items-start gap-3",
                    hasHeading
                      ? "border-0 border-b border-solid border-(--ui-border-subtle) px-5 py-4"
                      : "justify-end px-3 pt-3",
                  )}
                >
                  {hasHeading && (
                    <div className="min-w-0 flex-1">
                      {title && (
                        <h2
                          id={titleId}
                          className="m-0 max-sm:text-sm font-semibold wrap-anywhere text-(--ui-fg) sm:text-base"
                        >
                          {title}
                        </h2>
                      )}
                      {description && (
                        <p
                          id={descId}
                          className="mb-0 mt-1 max-sm:text-xs wrap-anywhere text-(--ui-fg-muted) sm:text-sm"
                        >
                          {description}
                        </p>
                      )}
                    </div>
                  )}
                  {showClose && (
                    <button
                      ref={closeRef}
                      type="button"
                      aria-label={t.closeLabel}
                      onClick={() => setOpen(false)}
                      className={closeButtonClass}
                    >
                      <XIcon className="max-sm:size-4.5 sm:size-5" />
                    </button>
                  )}
                </div>
              )}
              {hasBody && (
                <div className="min-w-0 px-5 py-4 max-sm:text-xs wrap-anywhere sm:text-sm">
                  {children}
                </div>
              )}
              {footer && (
                <div className="flex flex-wrap justify-end gap-2 border-0 border-t border-solid border-(--ui-border-subtle) px-5 py-3">
                  {footer}
                </div>
              )}
            </div>
          </div>,
          target,
        )}
    </>
  );
});

export default Dialog;
