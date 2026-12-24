/**
 * The `color` prop of a component: one CSS color that replaces the brand color
 * (`--ui-primary`) for that component and everything inside it. Hover, soft
 * and text colors follow because the root also gets `data-ui-color` (see
 * styles/index.css). Anything but a non-empty string is ignored.
 *
 *   <div {...accent(color, style)}>
 *
 * Returns the props to spread: `style` (merged with the caller's) and the
 * marker attribute. Without a color it is only `{ style }`, so nothing changes.
 */
export const accent = (color, style) =>
  typeof color === "string" && color
    ? { "data-ui-color": "", style: { "--ui-primary": color, ...style } }
    : { style };
