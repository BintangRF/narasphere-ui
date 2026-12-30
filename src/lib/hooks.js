import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

/**
 * Value that can be controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
 * `onChange` receives the next value.
 *
 * Once a value has been passed, the component stays controlled: a later
 * `undefined` (e.g. React Hook Form's reset() for a field without a default)
 * means "empty", not "go back to the old internal state".
 */
export function useControllableState({ value, defaultValue, onChange }) {
  const [inner, setInner] = useState(defaultValue);
  const wasControlled = useRef(value !== undefined);
  if (value !== undefined) wasControlled.current = true;
  const isControlled = wasControlled.current;
  const current = isControlled ? value : inner;

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setValue = useCallback(
    (next) => {
      if (!isControlled) setInner(next);
      onChangeRef.current?.(next);
    },
    [isControlled],
  );

  return [current, setValue];
}

/**
 * For state that mirrors a native input (character count, stepper limits,
 * clear button): re-read the DOM value when it changed without an input
 * event, e.g. form.reset() or React Hook Form's reset() / setValue().
 */
export function useSyncFromDom(ref, read, current, setCurrent) {
  const readRef = useRef(read);
  readRef.current = read;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const next = readRef.current(el);
    if (!Object.is(next, current)) setCurrent(next);
  });

  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    let timer;
    // The reset event fires before the browser restores the values.
    const onReset = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => ref.current && setCurrent(readRef.current(ref.current)),
      );
    };
    form.addEventListener("reset", onReset);
    return () => {
      clearTimeout(timer);
      form.removeEventListener("reset", onReset);
    };
  }, [ref, setCurrent]);
}

/** Combine several refs (object or callback) into one callback ref. */
export function useMergedRef(...refs) {
  return useCallback((node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs);
}

/** Call `handler` on pointer down outside `ref` while `enabled`. */
export function useClickOutside(ref, handler, enabled = true) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handlerRef.current(e);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [ref, enabled]);
}

/** Debounced version of `fn`, with `.cancel()`. */
export function useDebouncedCallback(fn, delay = 300) {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  return useMemo(() => {
    const debounced = (...args) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => fnRef.current?.(...args), delay);
    };
    debounced.cancel = () => clearTimeout(timer.current);
    return debounced;
  }, [delay]);
}

/**
 * Moves a panel to the browser's top layer, where a parent that scrolls or
 * hides its overflow (a table, a dialog) cannot cut it off. The panel stays
 * where it is in the DOM, so clicks outside, focus and colors work as before.
 * False without the Popover API: the panel then stays `position: absolute`.
 */
function toTopLayer(panel) {
  if (typeof panel.showPopover !== "function") return false;
  panel.setAttribute("popover", "manual");
  panel.setAttribute("data-ns-popup", "");
  if (!panel.matches(":popover-open")) panel.showPopover();
  return true;
}

/**
 * Where a floating panel fits next to its anchor:
 *   side  "bottom" | "top"  (above when there isn't room below)
 *   align "start"  | "end"  (right-aligned when it would leave the viewport on the right)
 *   offset  null | "<n>rem" (horizontal shift when neither alignment fits)
 *   maxHeight null | "<n>rem" (when it fits on neither side: the room on the
 *             larger side, so it scrolls inside instead of leaving the screen)
 * The panel's real size is measured, so there are no size constants to keep in
 * sync with the CSS (and it follows rem / font-size changes). Re-checked on
 * resize, scroll and content changes while open. Lengths are returned in rem.
 *
 * The panel's own max-height (if any) goes in `data-max-height`, so its natural
 * height can be measured without the limit this hook adds. `data-align="end"`
 * asks for the right edges to line up, `data-stretch` for the anchor's width.
 */
export function usePlacement(anchorRef, panelRef, open) {
  const [placement, setPlacement] = useState({
    side: "bottom",
    align: "start",
    offset: null,
    maxHeight: null,
  });

  useLayoutEffect(() => {
    if (!open) return;
    const update = (e) => {
      const anchor = anchorRef.current;
      const panel = panelRef.current;
      if (!anchor || !panel) return;
      // Scrolling the panel's own content cannot move the panel: measuring
      // would lift its max-height for a moment and reset the scroll position.
      if (e?.type === "scroll" && panel.contains(e.target)) return;
      const a = anchor.getBoundingClientRect();
      const rootSize =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const rem = (pixels) => `${pixels / rootSize}rem`;
      const fixed = toTopLayer(panel);
      if (fixed) {
        // Measured from the top left corner: close to the right edge a fixed
        // box would wrap its own content.
        panel.style.position = "fixed";
        panel.style.inset = "0 auto auto 0";
        if (panel.dataset.stretch !== undefined)
          panel.style.width = rem(a.width);
      }
      const style = getComputedStyle(panel);
      const gap = parseFloat(style.marginTop) + parseFloat(style.marginBottom);
      // Natural height: with the panel's own max-height, without ours.
      const applied = panel.style.maxHeight;
      const scrolled = panel.scrollTop;
      panel.style.maxHeight = panel.dataset.maxHeight || "";
      const height = panel.offsetHeight + gap;
      panel.style.maxHeight = applied;
      panel.scrollTop = scrolled;
      const width = panel.offsetWidth;
      const viewportW = document.documentElement.clientWidth;
      const below = window.innerHeight - a.bottom;
      const above = a.top;
      const side = below < height && above > below ? "top" : "bottom";
      const margin = 0.5 * rootSize;
      const room = (side === "top" ? above : below) - gap - margin;
      const maxHeight =
        height > room + gap ? rem(Math.max(room, 4 * rootSize)) : null;
      // Left-aligned if it fits, else right-aligned, else shifted just enough
      // to stay 0.5rem inside the viewport (offset expressed in rem).
      let align = "start";
      let offset = null;
      let left = a.left;
      if (a.left + width > viewportW - margin) {
        if (a.right - width >= margin) align = "end";
        else {
          left = Math.max(margin, Math.min(a.left, viewportW - margin - width));
          offset = rem(left - a.left);
        }
      }
      // Apply the size right away as well: children's effects (e.g. the
      // calendar focusing a day) run before React re-renders with the new
      // state, and focusing inside a too-tall panel would scroll the page.
      panel.style.maxHeight = maxHeight ?? (panel.dataset.maxHeight || "");
      if (fixed) {
        if (align === "end" || panel.dataset.align === "end")
          left = Math.max(margin, a.right - width);
        const fromBottom = document.documentElement.clientHeight - a.top;
        panel.style.inset =
          side === "top"
            ? `auto auto ${rem(fromBottom)} ${rem(left)}`
            : `${rem(a.bottom)} auto auto ${rem(left)}`;
      } else panel.style.left = offset ?? "";
      setPlacement((p) =>
        p.side === side &&
        p.align === align &&
        p.offset === offset &&
        p.maxHeight === maxHeight
          ? p
          : { side, align, offset, maxHeight },
      );
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    // A fixed panel does not move along by itself: also follow an anchor that
    // was still animating, or that the layout pushed away.
    document.addEventListener("transitionend", update, true);
    document.addEventListener("animationend", update, true);
    // Content can change while open (search results, async options).
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(update) : null;
    for (const el of [panelRef.current, anchorRef.current, document.body])
      if (el) observer?.observe(el);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      document.removeEventListener("transitionend", update, true);
      document.removeEventListener("animationend", update, true);
      observer?.disconnect();
    };
  }, [open, anchorRef, panelRef]);

  return placement;
}

/** Convert a measured length (CSS pixels from the DOM) to rem of the current root font size. */
export function toRem(pixels) {
  const root =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return `${pixels / root}rem`;
}

/**
 * Set a native input's value and fire a real `input` event so React's
 * onChange (and React Hook Form's `register`) see the change.
 */
export function setNativeValue(el, value) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Fire an `input` event after the browser changed the value itself (e.g. stepUp()). */
export function dispatchInput(el) {
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

const noopSubscribe = () => () => {};

/**
 * false while rendering on the server and during hydration, true afterwards.
 * Lets a component that needs `document` (a portal) render nothing at first,
 * so the server and the first client render match.
 */
export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

/**
 * Keeps an element mounted while its exit animation plays.
 *
 * `open` is what you want on screen. The returned `mounted` turns true as soon
 * as `open` does, and back to false only after the element behind `ref` has
 * finished its exit animation (or right away when it has none, e.g. with
 * reduced motion). Render the element while `mounted`, and give it the exit
 * animation while `!open`.
 */
export function usePresence(open, ref) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const el = ref.current;
    if (!el || getComputedStyle(el).animationName === "none") {
      setMounted(false);
      return;
    }
    const done = (e) => {
      if (e.target === el) setMounted(false);
    };
    el.addEventListener("animationend", done);
    // Safety net: never stay on screen if animationend does not fire.
    const timer = setTimeout(() => setMounted(false), 1000);
    return () => {
      el.removeEventListener("animationend", done);
      clearTimeout(timer);
    };
  }, [open, mounted, ref]);

  return mounted;
}

/** Whether a media query matches now, and again when it changes (false on the server). */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia?.(query);
      mq?.addEventListener?.("change", notify);
      return () => mq?.removeEventListener?.("change", notify);
    },
    () => !!window.matchMedia?.(query).matches,
    () => false,
  );
}
