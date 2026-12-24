import { CheckCircleIcon, InfoIcon, WarningIcon, XCircleIcon } from "./icons";

/**
 * Icon, role and color of each status, shared by Alert and Toaster.
 *
 * The color of an alert or a toast is ONE variable on its root, `--ui-status`.
 * The variant sets it from a theme token (`--ui-info`, `--ui-success`,
 * `--ui-warning`, `--ui-danger`), and everything colored reads it: the icon,
 * the border, the tint, the timer bar. So one alert or toast is recolored by
 * setting `--ui-status` (the `color` prop does that), and all of them by
 * changing the tokens.
 *
 * `color` sets the variable. The other strings are the same for every status:
 *   statusClass.box:   border and tint (Alert in the page: the tint is
 *                      translucent, the page shows through)
 *   statusClass.edge:  border only (Toast, which keeps an opaque surface)
 *   statusClass.tone:  color of the icon (and of the timer bar)
 * `role`: what a screen reader does when it appears (alert interrupts, status
 * waits).
 */
export const statusStyles = {
  info: {
    Icon: InfoIcon,
    role: "status",
    color: "[--ui-status:var(--ui-info)]",
  },
  success: {
    Icon: CheckCircleIcon,
    role: "status",
    color: "[--ui-status:var(--ui-success)]",
  },
  warning: {
    Icon: WarningIcon,
    role: "alert",
    color: "[--ui-status:var(--ui-warning)]",
  },
  danger: {
    Icon: XCircleIcon,
    role: "alert",
    color: "[--ui-status:var(--ui-danger)]",
  },
};

// Plain string literals (no template literal): a bundler drops an unused one.
export const statusClass = {
  box: "border-(--ui-status)/30 bg-(--ui-status)/10",
  edge: "border-(--ui-status)/40",
  tone: "text-(--ui-status)",
};

// Sets the color of one alert or toast (`color` prop). Shared with Badge and Progress.
export { statusStyle } from "./tone";
