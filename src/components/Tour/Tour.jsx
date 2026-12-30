import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import {
  toRem,
  useControllableState,
  useIsClient,
  useMergedRef,
} from "../../lib/hooks";
import Button from "../Button";
import { grow, inView, placePanel } from "./place";
import { mergeLabels, useLabels } from "../../lib/labels";

const defaultLabels = {
  back: "Back",
  next: "Next",
  skip: "Skip",
  done: "Done",
  stepLabel: (index, count) => `${index + 1} / ${count}`,
  label: "Tour",
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A target is a CSS selector, an element, a ref, or a function that gives one.
function resolveTarget(target) {
  if (!target || typeof document === "undefined") return null;
  if (typeof target === "string") {
    try {
      return document.querySelector(target);
    } catch {
      return null;
    }
  }
  if (typeof target === "function") return target() ?? null;
  if ("current" in target) return target.current ?? null;
  return target instanceof Element ? target : null;
}

/**
 * Tour: a guided walk through a page, one step at a time. Each step lights up
 * one element (the rest of the page is dimmed) and puts a small panel with a
 * title, some text and Back, Next and Skip buttons next to it. Use it to show
 * a new feature or a first-time screen.
 * `className` lands on the panel.
 *
 * `steps`: [{ target, title, content, placement }]. `target` is a CSS
 * selector ("#new-order"), an element, a ref, or a function that returns one;
 * leave it out for a step in the middle of the screen (a welcome). A target
 * that is not on the page (yet) also shows its step in the middle. `placement`
 * is "top", "bottom" (default), "left" or "right"; the panel moves to the
 * other side when there is no room.
 *
 * Controlled with `open` + `onOpenChange`, or uncontrolled with `defaultOpen`
 * (it starts as soon as it mounts). `step` + `onStepChange`, or `defaultStep`,
 * is the number of the step, from 0. `onFinish` runs when Done is pressed.
 * Skip, Escape and Done all call `onOpenChange(false)`.
 *
 * The page behind cannot be clicked while the tour is open, but it can be
 * scrolled, and the lit element is scrolled into view. The focus goes to the
 * panel at each step, Tab stays inside it, and it goes back to where it was
 * when the tour ends. `labels` renames the buttons, `stepLabel(index, count)`
 * the "1 / 4" text.
 *
 * State attributes (on the panel): data-step, data-side.
 */
const Tour = /* @__PURE__ */ forwardRef(function Tour(
  {
    steps = [],
    open,
    defaultOpen = false,
    onOpenChange,
    step,
    defaultStep = 0,
    onStepChange,
    onFinish,
    labels,
    stepLabel,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const isClient = useIsClient();
  const titleId = useId();
  const bodyId = useId();
  const panelRef = useRef(null);
  const mergedRef = useMergedRef(ref, panelRef);
  const returnFocus = useRef(null);

  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [stepIndex, setStep] = useControllableState({
    value: step,
    defaultValue: defaultStep,
    onChange: onStepChange,
  });

  const list = steps.filter(Boolean);
  const count = list.length;
  const index = Math.min(Math.max(Number(stepIndex) || 0, 0), count - 1);
  const current = list[index];
  const active = Boolean(isOpen && current);
  const last = index === count - 1;
  const text = useLabels(
    "Tour",
    defaultLabels,
    mergeLabels(labels, { stepLabel }),
  );

  // Where the lit element is, and how big the panel is and the screen.
  const [rect, setRect] = useState(null);
  const [panelSize, setPanelSize] = useState(null);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });

  const measure = useCallback(() => {
    const el = resolveTarget(current?.target);
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    setViewport((old) =>
      old.width === width && old.height === height ? old : { width, height },
    );
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect((old) =>
      old &&
      old.top === r.top &&
      old.left === r.left &&
      old.width === r.width &&
      old.height === r.height
        ? old
        : { top: r.top, left: r.left, width: r.width, height: r.height },
    );
  }, [current]);

  // Bring the element into view first, then follow it while the page moves.
  useLayoutEffect(() => {
    if (!active) return undefined;
    const el = resolveTarget(current?.target);
    if (el) {
      const r = el.getBoundingClientRect();
      const view = {
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
      };
      if (!inView(r, view)) {
        el.scrollIntoView({ block: "center", inline: "nearest" });
      }
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    if (el) observer?.observe(el);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      observer?.disconnect();
    };
  }, [active, current, measure]);

  // The panel is measured (and again when its text changes the size).
  useLayoutEffect(() => {
    if (!active || !panelRef.current) return undefined;
    const panel = panelRef.current;
    const read = () =>
      setPanelSize((old) =>
        old &&
        old.width === panel.offsetWidth &&
        old.height === panel.offsetHeight
          ? old
          : { width: panel.offsetWidth, height: panel.offsetHeight },
      );
    read();
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(read) : null;
    observer?.observe(panel);
    return () => observer?.disconnect();
  }, [active, index]);

  // The focus goes to the panel at each step, and back where it was at the end.
  // The panel is hidden until it has been measured, and a hidden element
  // cannot take the focus, so this waits for the size.
  const focusedStep = useRef(null);
  useEffect(() => {
    if (!active) return;
    if (!returnFocus.current) returnFocus.current = document.activeElement;
    if (panelSize && focusedStep.current !== index) {
      focusedStep.current = index;
      panelRef.current?.focus({ preventScroll: true });
    }
  }, [active, index, panelSize]);
  useEffect(() => {
    if (active) return undefined;
    focusedStep.current = null;
    const back = returnFocus.current;
    returnFocus.current = null;
    if (back && document.contains(back)) back.focus({ preventScroll: true });
    return undefined;
  }, [active]);

  const finish = () => {
    onFinish?.();
    setOpen(false);
  };
  const goTo = (next) => setStep(Math.min(Math.max(next, 0), count - 1));

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === "Tab") {
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!items.length) return;
      const first = items[0];
      const lastEl = items.at(-1);
      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === panelRef.current)
      ) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!isClient || !active) return null;

  const pad = 6; // CSS pixels of air around the lit element
  const lit = rect ? grow(rect, pad) : null;
  const place =
    panelSize && viewport.width
      ? placePanel({
          target: lit,
          panel: panelSize,
          viewport,
          side: current.placement,
          gap: 12,
          margin: 8,
        })
      : null;

  return createPortal(
    <div data-tour="" {...accent(color, style)}>
      {/* Catches the clicks meant for the page; the lit element is not clickable. */}
      <div
        aria-hidden="true"
        className={cn("fixed inset-0 z-50", !lit && "bg-(--ui-overlay)")}
      />
      {lit && (
        <div
          aria-hidden="true"
          style={{
            top: toRem(lit.top),
            left: toRem(lit.left),
            width: toRem(lit.width),
            height: toRem(lit.height),
          }}
          className="pointer-events-none fixed z-50 rounded-[0.5rem] shadow-[0_0_0_100vmax_var(--ui-overlay)] outline-2 outline-(--ui-primary) motion-safe:transition-[top,left,width,height] motion-safe:duration-200"
        />
      )}
      <div
        ref={mergedRef}
        role="dialog"
        aria-labelledby={current.title ? titleId : undefined}
        aria-describedby={current.content ? bodyId : undefined}
        aria-label={current.title ? undefined : text.label}
        tabIndex={-1}
        data-step={index}
        data-side={place?.side}
        onKeyDown={onKeyDown}
        style={
          place
            ? { top: toRem(place.top), left: toRem(place.left) }
            : { top: 0, left: 0, visibility: "hidden" }
        }
        className={cn(
          "fixed z-50 box-border flex max-w-[calc(100vw-1rem)] flex-col gap-3 rounded-[0.75rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) p-4 text-(--ui-fg) shadow-xl outline-hidden max-sm:w-72 max-sm:text-xs sm:w-80 sm:text-sm",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col gap-1">
          {current.title && (
            <h2
              id={titleId}
              className="m-0 font-semibold max-sm:text-sm sm:text-base"
            >
              {current.title}
            </h2>
          )}
          {current.content && (
            <div id={bodyId} className="text-(--ui-fg-muted)">
              {current.content}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-auto text-xs text-(--ui-fg-subtle)">
            {text.stepLabel(index, count)}
          </span>
          {!last && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              {text.skip}
            </Button>
          )}
          {index > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={() => goTo(index - 1)}
            >
              {text.back}
            </Button>
          )}
          <Button
            type="button"
            onClick={() => (last ? finish() : goTo(index + 1))}
          >
            {last ? text.done : text.next}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
});

export default Tour;
