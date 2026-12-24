// Open or closed state of the dialogs that have an `id`, kept outside React so
// any code can open one without owning state: `dialog.open("invite")`.
// The logic lives in src/lib/openStore.js.
// No React and no DOM in this file (it is unit-tested in plain Node).
//
// The functions below are arrows around the store, not `const x = store.x`, so
// a bundler can drop every one that is not used.
import { createOpenStore } from "../../lib/openStore.js";

export const dialogStore = /* @__PURE__ */ createOpenStore();

export const subscribe = (listener) => dialogStore.subscribe(listener);

/** The state of one dialog. The same object until that dialog changes. */
export const getDialog = (id) => dialogStore.get(id);

/** What a dialog reads while rendering on the server: always closed. */
export const getServerDialog = () => dialogStore.getServer();

/** Open the dialog with this id. `data` is read with `useDialog(id).data`. */
export const openDialog = (id, data) => dialogStore.open(id, data);

/** Close the dialog with this id, or every open dialog without an id. */
export const closeDialog = (id) => dialogStore.close(id);

export const toggleDialog = (id, data) => dialogStore.toggle(id, data);

/**
 * Open and close dialogs from anywhere, with no state of your own.
 *
 *   <Dialog id="invite" title="Invite your team">...</Dialog>
 *   <Button onClick={() => dialog.open("invite")}>Invite</Button>
 *
 *   dialog.open(id, data?)    open it; `data` reaches useDialog(id).data
 *   dialog.close(id?)         close it, or every dialog without an id
 *   dialog.toggle(id, data?)
 *   dialog.isOpen(id)
 */
export const dialog = /* @__PURE__ */ Object.assign(
  {},
  {
    open: openDialog,
    close: closeDialog,
    toggle: toggleDialog,
    isOpen: (id) => getDialog(id).open,
  },
);
