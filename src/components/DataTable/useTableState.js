import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { applyPatch, sameState } from "./core.js";
import {
  parseState,
  serializeState,
  toParams,
  writeSearch,
} from "./urlState.js";

const CHANGED = "narasphere:urlchange";
const noop = () => {};
const never = () => noop;

/** The address bar of the page: window.history, plus the back button. */
export const browserAdapter = {
  get: () => (typeof window === "undefined" ? "" : window.location.search),
  set(search, { replace } = {}) {
    const { pathname, hash } = window.location;
    const url = pathname + (search ? `?${search}` : "") + hash;
    window.history[replace ? "replaceState" : "pushState"](
      window.history.state,
      "",
      url,
    );
    window.dispatchEvent(new Event(CHANGED));
  },
  subscribe(callback) {
    window.addEventListener("popstate", callback);
    window.addEventListener(CHANGED, callback);
    return () => {
      window.removeEventListener("popstate", callback);
      window.removeEventListener(CHANGED, callback);
    };
  },
};

// Searching, hiding a column and the selection edit the page in place; a page,
// a sort or a filter is somewhere you can come back to with the back button.
const IN_PLACE = new Set(["search", "columnVisibility", "selection"]);
const isInPlace = (patch) =>
  Object.keys(patch).every((k) => IN_PLACE.has(k) || k === "page") &&
  Object.keys(patch).some((k) => IN_PLACE.has(k));

/** Keep the old object while nothing in it changed (stable memo dependencies). */
function useStable(value) {
  const ref = useRef(value);
  if (ref.current !== value && !sameState(ref.current, value))
    ref.current = value;
  return ref.current;
}

/**
 * All the state of a DataTable in one object, and the one way to change it.
 *
 * Where it lives: in the `state` prop when you give one, else in the address
 * bar when `urlOptions` is set (the page, size, sort, search, filters and
 * hidden columns; the selection only if included), else inside the table.
 * Starting values come from the address first, so the first render and the
 * first request are already right.
 *
 * `onChange(state)` is called after the first render and after every change,
 * wherever it came from (a click, or the back button).
 */
export function useTableState({
  columns,
  defaults,
  pageSizes,
  maxPageSize,
  state: controlled,
  onStateChange,
  urlOptions,
}) {
  const isControlled = controlled !== undefined;
  const url = isControlled ? null : urlOptions;
  const adapter = url?.adapter ?? browserAdapter;

  const [inner, setInner] = useState(defaults);

  // The address, as text. Without urlState it is a constant.
  const search = useSyncExternalStore(
    url ? (adapter.subscribe ?? never) : never,
    url ? adapter.get : () => "",
    url ? () => toParams(url.searchParams).toString() : () => "",
  );

  const ctx = useMemo(
    () => ({
      columns,
      defaults,
      pageSizes,
      maxPageSize,
      prefix: url?.prefix ?? "",
      include: url?.include ?? [],
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      columns,
      defaults,
      pageSizes,
      maxPageSize,
      url?.prefix,
      url?.include?.join(),
    ],
  );

  const parsed = useMemo(
    () => (url ? parseState(search, ctx) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [search, ctx, !!url],
  );

  const merged = isControlled
    ? { ...defaults, ...controlled }
    : parsed
      ? {
          ...inner,
          page: parsed.page,
          pageSize: parsed.pageSize,
          sort: parsed.sort,
          search: parsed.search,
          groupBy: parsed.groupBy,
          filters: parsed.filters,
          columnVisibility: parsed.columnVisibility,
          selection: url.include.includes("selection")
            ? parsed.selection
            : inner.selection,
        }
      : inner;
  const state = useStable(merged);

  const stateRef = useRef(state);
  stateRef.current = state;
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const callbackRef = useRef(onStateChange);
  callbackRef.current = onStateChange;

  const commit = useCallback(
    (change, { replace } = {}) => {
      const current = stateRef.current;
      // A function gets the latest state, so two changes in a row both count.
      const patch = typeof change === "function" ? change(current) : change;
      const next = applyPatch(current, patch);
      if (next === current) return;
      stateRef.current = next;

      if (isControlled) {
        callbackRef.current?.(next);
        return;
      }
      setInner(next);
      if (url) {
        const entries = serializeState(next, ctxRef.current);
        const now = adapter.get();
        const text = writeSearch(now, entries, url.prefix);
        if (text !== toParams(now).toString())
          adapter.set(text, { replace: replace ?? isInPlace(patch) });
      }
    },
    // The address options are read again on each call through `url`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isControlled, adapter, url?.prefix, url?.include?.join()],
  );

  // Told after the first render and after every change, whatever caused it.
  const reported = useRef(null);
  useEffect(() => {
    if (isControlled) return;
    if (reported.current !== state) {
      reported.current = state;
      callbackRef.current?.(state);
    }
  }, [state, isControlled]);

  return [state, commit];
}
