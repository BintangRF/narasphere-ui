import Dialog from "./Dialog";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

// `dialog` and `useDialog` are plain functions (no component to protect), so
// they are not wrapped.
export { dialog } from "./dialogStore";
export { useDialog } from "./useDialog";
export default /* @__PURE__ */ withErrorBoundary(Dialog, "Dialog");
