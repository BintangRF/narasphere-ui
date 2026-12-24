// A global open/closed state keyed by id, kept outside React so any code can
// open something without owning state (`dialog.open("a")`). Each component that
// needs one makes its own instance, so the same id in two stores never clashes.
// No React and no DOM in this file (it is unit-tested in plain Node).

export function createOpenStore() {
  let entries = {}; // id -> { open, data }; replaced (never mutated) on every change
  const listeners = new Set();
  const CLOSED = { open: false, data: undefined };

  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };

  /** The state of one id. The same object until that id changes. */
  const get = (id) => entries[id] ?? CLOSED;

  /** What a component reads while rendering on the server: always closed. */
  const getServer = () => CLOSED;

  function set(id, open, data) {
    if (typeof window === "undefined" || id === undefined) return;
    const prev = entries[id];
    // Nothing to do: already closed, or already open with the same data.
    if (!open ? !prev?.open : prev?.open && Object.is(prev.data, data)) return;
    // The data stays while it closes, so the content does not change under the
    // exit animation. Opening again replaces it.
    entries = { ...entries, [id]: { open, data: open ? data : prev?.data } };
    for (const listener of listeners) listener();
  }

  /** Close the one with this id, or every open one without an id. */
  function close(id) {
    if (id !== undefined) return set(id, false);
    for (const key of Object.keys(entries))
      if (entries[key].open) set(key, false);
  }

  return {
    subscribe,
    get,
    getServer,
    open: (id, data) => set(id, true, data),
    close,
    toggle: (id, data) => set(id, !get(id).open, data),
    isOpen: (id) => get(id).open,
  };
}
