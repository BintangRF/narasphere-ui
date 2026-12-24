/**
 * The color of a Badge or a Progress bar is ONE variable on its root,
 * `--ui-status`, the same model as Alert and Toast (see lib/status.jsx). The
 * variant sets it from a theme token, everything colored reads it, and the
 * `color` prop (or your own CSS) can set it to anything.
 *
 * `--ui-status-fg` is the text color on a solid background. Only the primary
 * tone sets it (`--ui-primary-fg`); the others use the page background, which
 * is white in the light theme and dark in the dark theme, so the text always
 * contrasts with the lighter status colors of the dark theme.
 *
 * Plain string literals (no template literal): a bundler drops unused ones.
 */
export const toneClass = {
  neutral: "[--ui-status:var(--ui-fg-muted)]",
  primary:
    "[--ui-status:var(--ui-primary)] [--ui-status-fg:var(--ui-primary-fg)]",
  info: "[--ui-status:var(--ui-info)]",
  success: "[--ui-status:var(--ui-success)]",
  warning: "[--ui-status:var(--ui-warning)]",
  danger: "[--ui-status:var(--ui-danger)]",
};

/**
 * Inline style that sets the color of one component (`color` prop), merged
 * with the style the caller gave. Anything but a non-empty string is ignored.
 */
export const statusStyle = (color, style) =>
  typeof color === "string" && color
    ? { "--ui-status": color, ...style }
    : style;
