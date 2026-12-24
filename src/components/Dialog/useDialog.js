import { useOpenState } from "../../lib/useOpenState";
import { dialogStore } from "./dialogStore";

/**
 * The state of the dialog with this `id`, and functions bound to it.
 *
 *   const { isOpen, data, open, close, toggle } = useDialog("delete");
 *
 * `data` is what was passed to `dialog.open("delete", data)`. It is kept while
 * the dialog closes, so the content does not change during the exit animation.
 */
export const useDialog = (id) => useOpenState(dialogStore, id);
