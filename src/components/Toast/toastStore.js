// The list of toasts and the functions that change it. No React and no DOM in
// this file: <Toaster /> subscribes to it, and `toast()` can be called from
// anywhere (an event handler, an API client, a query cache), even outside React.

let toasts = []; // oldest first; replaced (never mutated) on every change
let counter = 0;
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current list. The same array until something changes. */
export const getToasts = () => toasts;

const EMPTY = [];
export const getServerToasts = () => EMPTY;

const VARIANTS = ["default", "info", "success", "warning", "danger", "loading"];

/**
 * Show a toast, or replace the one with the same `id`.
 * Returns the id. Does nothing on the server.
 */
function create(message, options = {}) {
  const { id: given, variant, ...rest } = options ?? {};
  const id = given ?? `ns-toast-${++counter}`;
  if (typeof window === "undefined") return id;

  const next = {
    ...rest,
    id,
    message,
    variant: VARIANTS.includes(variant) ? variant : "default",
    dismissed: false,
    // Changes every time the toast is shown or replaced, so its timer restarts.
    version: (toasts.find((t) => t.id === id)?.version ?? 0) + 1,
  };
  toasts = toasts.some((t) => t.id === id)
    ? toasts.map((t) => (t.id === id ? next : t))
    : [...toasts, next];
  emit();
  return id;
}

/**
 * Start the exit animation of one toast (or of all of them without an id).
 * <Toaster /> removes it from the list when the animation is over.
 */
export function dismissToast(id) {
  const leaving = toasts.filter(
    (t) => !t.dismissed && (id === undefined || t.id === id),
  );
  if (leaving.length === 0) return;
  toasts = toasts.map((t) =>
    leaving.includes(t) ? { ...t, dismissed: true } : t,
  );
  emit();
  for (const t of leaving) t.onDismiss?.(t.id);
}

/** Take a toast out of the list for good (called when its exit animation ends). */
export function removeToast(id) {
  if (!toasts.some((t) => t.id === id)) return;
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

const resolve = (value, arg) =>
  typeof value === "function" ? value(arg) : value;

/**
 * Show a promise's progress: a loading toast that turns into a success or an
 * error toast. Returns the same promise, so `await` still works.
 */
function promise(source, messages = {}, options) {
  const id = messages.loading
    ? create(messages.loading, {
        duration: Infinity,
        ...options,
        variant: "loading",
      })
    : undefined;
  const finish = (message, variant, arg) => {
    const text = resolve(message, arg);
    if (text == null || text === false)
      return id !== undefined && dismissToast(id);
    create(text, { ...options, id, variant });
  };
  Promise.resolve(source).then(
    (data) => finish(messages.success, "success", data),
    (error) => finish(messages.error, "danger", error),
  );
  return source;
}

/**
 * Show a toast.
 *
 *   toast("Saved")
 *   toast.success("Saved", { description: "Your changes are live." })
 *   toast.error("Could not save")
 *   const id = toast.loading("Saving...")   // stays until you dismiss or replace it
 *   toast.success("Saved", { id })          // same id: replaces it
 *   toast.promise(save(), { loading: "Saving...", success: "Saved", error: "Failed" })
 *   toast.dismiss(id)                       // or toast.dismiss() for all of them
 *
 * Options: id, description, duration (ms, Infinity or 0 to keep it),
 * action ({ label, onClick }), closeButton, timer (show the time left as a
 * bar), position ("top-left", "bottom-center"... for this toast only), onDismiss,
 * color (any CSS color for this toast instead of its variant's: border, icon and
 * timer bar; it sets --ui-status on the toast. In toast.promise it applies to
 * every stage, so the error one is no longer red).
 */
export const toast = /* @__PURE__ */ Object.assign(
  (message, options) => create(message, options),
  {
    info: (message, options) =>
      create(message, { ...options, variant: "info" }),
    success: (message, options) =>
      create(message, { ...options, variant: "success" }),
    warning: (message, options) =>
      create(message, { ...options, variant: "warning" }),
    danger: (message, options) =>
      create(message, { ...options, variant: "danger" }),
    error: (message, options) =>
      create(message, { ...options, variant: "danger" }),
    loading: (message, options) =>
      create(message, { duration: Infinity, ...options, variant: "loading" }),
    promise,
    dismiss: dismissToast,
  },
);
