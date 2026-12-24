import ThemeToggleBase from "./ThemeToggle";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

// ThemeProvider is not wrapped on purpose: it wraps the whole app, so a
// boundary there would replace the entire page instead of one component.
export { ThemeProvider, useTheme, getThemeScript } from "./ThemeProvider";
export const ThemeToggle = /* @__PURE__ */ withErrorBoundary(
  ThemeToggleBase,
  "ThemeToggle",
);
