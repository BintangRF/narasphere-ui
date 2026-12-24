import DateRangePicker from "./DateRangePicker";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

// Each component gets its own error boundary: if it crashes, only this
// component shows a fallback and the rest of the page keeps working.
export default /* @__PURE__ */ withErrorBoundary(
  DateRangePicker,
  "DateRangePicker",
);
