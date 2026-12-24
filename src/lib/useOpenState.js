import { useMemo, useSyncExternalStore } from "react";

/**
 * The state of one id in an open store (see openStore.js), and functions bound
 * to it. `useDialog` is this with the dialog store.
 *
 *   { isOpen, data, open(data?), close(), toggle(data?) }
 */
export function useOpenState(store, id) {
  const entry = useSyncExternalStore(
    store.subscribe,
    () => store.get(id),
    store.getServer,
  );
  return useMemo(
    () => ({
      isOpen: entry.open,
      data: entry.data,
      open: (data) => store.open(id, data),
      close: () => store.close(id),
      toggle: (data) => store.toggle(id, data),
    }),
    [entry, id, store],
  );
}
