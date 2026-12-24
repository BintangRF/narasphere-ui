import Scanner from "./Scanner";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

export { useKeyboardScanner } from "./useKeyboardScanner";
export default /* @__PURE__ */ withErrorBoundary(Scanner, "Scanner");
