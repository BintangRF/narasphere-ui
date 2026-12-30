import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "../../lib/cn";
import { closeButtonClass } from "../../lib/styles";
import { statusClass, statusStyle, statusStyles } from "../../lib/status";
import { SpinnerIcon, XIcon } from "../../lib/icons";
import { usePresence } from "../../lib/hooks";
import { positions } from "../../lib/positions";
import Button from "../Button/Button";
import { ErrorBoundary } from "../ErrorBoundary/ErrorBoundary";
import {
  dismissToast,
  getServerToasts,
  getToasts,
  removeToast,
  subscribe,
} from "./toastStore";
import { useLabels } from "../../lib/labels";

const placeNames = Object.keys(positions);

/**
 * Which toasts have the pointer or the keyboard focus on them (the clock of
 * all toasts stops while there is at least one). It is tracked per toast and
 * cleared when the toast goes away, because the browser does not always send
 * "leave" or "blur" for an element that was removed under the pointer (the
 * close button was just clicked), and a stale "hovered" would keep every
 * later toast on screen for good.
 */
function useHolds() {
  const [holds, setHolds] = useState(() => new Set());
  const hold = useCallback((key, on) => {
    setHolds((prev) => {
      if (prev.has(key) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);
  return [holds.size > 0, hold];
}

function ToastItem({
  toast,
  duration,
  closeButton,
  closeLabel,
  timer,
  paused,
  hold,
}) {
  const ref = useRef(null);
  const mounted = usePresence(!toast.dismissed, ref);
  const status = statusStyles[toast.variant];
  const time = toast.duration ?? duration;
  const timed = Number.isFinite(time) && time > 0;
  const remaining = useRef(time);

  // A replaced toast (same id) starts its time over.
  useEffect(() => {
    remaining.current = time;
  }, [toast.version, time]);

  // Auto close. While the pointer or the keyboard is on the toasts the clock
  // stops, and it continues with what was left.
  useEffect(() => {
    if (!timed || paused || toast.dismissed) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => dismissToast(toast.id), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - startedAt;
    };
  }, [timed, paused, toast.dismissed, toast.id, toast.version]);

  // Gone: it no longer holds the clock, whatever the pointer did.
  useEffect(() => {
    const { id } = toast;
    return () => {
      hold(`${id}:pointer`, false);
      hold(`${id}:focus`, false);
    };
  }, [toast.id, hold]);

  // The exit animation is over: take it out of the list.
  useEffect(() => {
    if (!mounted) removeToast(toast.id);
  }, [mounted, toast.id]);

  if (!mounted) return null;

  // A toast with its own `color` is colored like a status one (border, timer).
  const custom = typeof toast.color === "string" && toast.color !== "";
  const colored = Boolean(status) || custom;
  const showClose = toast.closeButton ?? closeButton;
  const showTimer = timed && (toast.timer ?? timer);
  return (
    <div
      ref={ref}
      role={status?.role}
      data-variant={toast.variant}
      style={statusStyle(toast.color)}
      data-closing={toast.dismissed ? "" : undefined}
      onPointerEnter={(e) =>
        e.pointerType === "mouse" && hold(`${toast.id}:pointer`, true)
      }
      onPointerLeave={() => hold(`${toast.id}:pointer`, false)}
      onFocus={() => hold(`${toast.id}:focus`, true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          hold(`${toast.id}:focus`, false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") dismissToast(toast.id);
      }}
      className={cn(
        "pointer-events-auto relative box-border flex w-full items-start gap-3 overflow-hidden rounded-[0.5rem] border border-solid bg-(--ui-bg) p-4 max-sm:text-xs text-(--ui-fg) shadow-lg sm:text-sm",
        colored ? statusClass.edge : "border-(--ui-border-subtle)",
        status?.color,
        toast.dismissed
          ? "motion-safe:animate-[ui-toast-out_150ms_ease-in_forwards]"
          : "motion-safe:animate-[ui-toast-in_200ms_ease-out]",
      )}
    >
      {toast.variant === "loading" ? (
        <span
          className={cn(
            "mt-0.5 flex shrink-0 max-sm:[&>svg]:size-4.5 sm:[&>svg]:size-5",
            custom ? statusClass.tone : "text-(--ui-fg-muted)",
          )}
        >
          <SpinnerIcon />
        </span>
      ) : (
        status && (
          <span
            className={cn(
              "mt-0.5 flex shrink-0 max-sm:[&>svg]:size-4.5 sm:[&>svg]:size-5",
              statusClass.tone,
            )}
          >
            <status.Icon />
          </span>
        )
      )}
      <div className="-m-1 max-h-[calc(100dvh-4rem)] min-w-0 flex-1 overflow-y-auto overscroll-contain p-1 wrap-anywhere">
        <p className="m-0 font-medium">{toast.message}</p>
        {toast.description && (
          <div className="mt-1 text-(--ui-fg-muted)">{toast.description}</div>
        )}
        {toast.action && (
          <div className="mt-3">
            <Button
              variant="outline"
              onClick={() => {
                toast.action.onClick?.();
                dismissToast(toast.id);
              }}
            >
              {toast.action.label}
            </Button>
          </div>
        )}
      </div>
      {showClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => dismissToast(toast.id)}
          className={closeButtonClass}
        >
          <XIcon className="max-sm:size-3.5 sm:size-4" />
        </button>
      )}
      {showTimer && (
        // Shrinks over the time left. A new key (the toast was replaced, or the
        // duration changed) restarts it, and it stops with the clock.
        <span
          key={`${toast.version}:${time}`}
          aria-hidden="true"
          style={{
            animationName: "ui-toast-timer",
            animationDuration: `${time}ms`,
            animationTimingFunction: "linear",
            animationFillMode: "forwards",
            animationPlayState: paused ? "paused" : "running",
          }}
          className={cn(
            "absolute bottom-0 left-0 h-1 w-full origin-left bg-current motion-reduce:hidden",
            colored ? statusClass.tone : "text-(--ui-primary)",
          )}
        />
      )}
    </div>
  );
}

/**
 * Where toasts appear. Mount it ONCE, near the root of the app (inside your
 * ThemeProvider, so it follows the theme), then call `toast()` from anywhere.
 * It is a fixed layer, so it is not cut off by a parent with overflow.
 *
 *   position     where toasts appear unless a toast sets its own `position`:
 *                "top-left" | "top-center" | "top-right" | "bottom-left" |
 *                "bottom-center" | "bottom-right" (default). Unknown: bottom-right.
 *                Toasts of different positions are shown at the same time.
 *   duration     milliseconds before a toast closes by itself (default 4000)
 *   limit        most toasts on screen at once, in all positions (default 5)
 *   closeButton  show a close button on each toast (default true)
 *   closeLabel   accessible name of the close button (default "Close")
 *   timer        show a bar that shrinks over the time left (default false, a
 *                toast can set its own `timer`). Only a toast that closes by
 *                itself has one.
 *   label        name of the region for screen readers (default "Notifications")
 *
 * The clock (and the bar) stops while the pointer is over the toasts or the
 * keyboard is in them. Escape closes the toast that has the focus.
 *
 * `className` lands on the full-screen layer.
 * State attributes: data-position (on group), data-variant (on toast: default,
 * info, success, warning, danger or loading), data-closing (on toast while it
 * leaves).
 */
const Toaster = /* @__PURE__ */ forwardRef(function Toaster(
  {
    position = "bottom-right",
    duration = 4000,
    limit = 5,
    closeButton = true,
    closeLabel,
    timer = false,
    label,
    className = "",

    style,
    ...props
  },
  ref,
) {
  const toasts = useSyncExternalStore(subscribe, getToasts, getServerToasts);
  const [paused, hold] = useHolds();
  const words = useLabels(
    "Toaster",
    { closeLabel: "Close", label: "Notifications" },
    { closeLabel, label },
  );
  const fallback = positions[position] ? position : "bottom-right";

  // More than `limit` on screen: the oldest ones leave.
  useEffect(() => {
    const live = toasts.filter((t) => !t.dismissed);
    for (const t of live.slice(0, Math.max(0, live.length - limit)))
      dismissToast(t.id);
  }, [toasts, limit]);

  // One group per position that has toasts, always in the same order, so a
  // group is never moved in the DOM (that would restart the animations).
  const groups = {};
  for (const t of toasts) {
    const place = positions[t.position] ? t.position : fallback;
    (groups[place] ??= []).push(t);
  }

  return (
    <div
      ref={ref}
      role="region"
      aria-label={words.label}
      aria-live="polite"
      // Stays where it is when a dialog hides the page scrollbar (see Dialog).
      style={{ right: "var(--ui-scroll-gap, 0rem)", ...style }}
      className={cn("pointer-events-none fixed inset-0 z-100", className)}
      {...props}
    >
      {placeNames
        .filter((place) => groups[place])
        .map((place) => (
          <div
            key={place}
            data-position={place}
            style={{
              "--ui-toast-offset": place.startsWith("top")
                ? "-0.75rem"
                : "0.75rem",
            }}
            className={cn(
              "pointer-events-none absolute box-border flex w-full gap-2 p-4 sm:max-w-sm",
              positions[place],
            )}
          >
            {groups[place].map((t) => (
              // A toast that cannot render (a bad element as its message) must
              // not take the others down, and must not stay in the list, or the
              // Toaster would crash again on every retry. Its error still goes
              // to setErrorHandler.
              <ErrorBoundary
                key={t.id}
                name="Toast"
                fallback={null}
                onError={() => removeToast(t.id)}
              >
                <ToastItem
                  toast={t}
                  duration={duration}
                  closeButton={closeButton}
                  closeLabel={words.closeLabel}
                  timer={timer}
                  paused={paused}
                  hold={hold}
                />
              </ErrorBoundary>
            ))}
          </div>
        ))}
    </div>
  );
});

export default Toaster;
