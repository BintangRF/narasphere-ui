import { classNameTargets } from "../content/classNames";
import Code from "./Code";

/** The `color` row every component with a brand accent shares. */
export const colorProp = {
  name: "color",
  type: "CSS color",
  description: (
    <>
      Any CSS color: a name (<Code>teal</Code>), a hex (<Code>#7c3aed</Code>),{" "}
      <Code>rgb()</Code>, <Code>oklch()</Code> or <Code>var(--your-color)</Code>
      . It replaces the brand color for this component and what is inside it;
      hover and text colors follow. See{" "}
      <a href="#/theming#color-values">Theming</a> for all formats.
    </>
  ),
};

/**
 * The rows of a props table: the ones the page lists, plus `className`,
 * `wrapperClassName` (where they land, from content/classNames.js) and `color`
 * when the page does not list them. `color: false` skips the color row.
 */
export function withCommonProps(title, rows, { color = true } = {}) {
  const has = (name) => rows.some((r) => r.name === name);
  const target = classNameTargets[title] ?? {};
  const extra = [];
  if (target.className && !has("className"))
    extra.push({
      name: "className",
      type: "string",
      description: `Extra classes for ${target.className}.`,
    });
  if (target.wrapperClassName && !has("wrapperClassName"))
    extra.push({
      name: "wrapperClassName",
      type: "string",
      description: `Extra classes for ${target.wrapperClassName}.`,
    });
  if (color && !has("color")) extra.push(colorProp);
  return [...rows, ...extra];
}
