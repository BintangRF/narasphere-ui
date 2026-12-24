import Toaster from "./Toaster";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

// `toast` is a plain function (no component to protect), so it is not wrapped.
export { toast } from "./toastStore";
export default /* @__PURE__ */ withErrorBoundary(Toaster, "Toaster");
