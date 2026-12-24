// Build step: gives the library's plain utilities a specificity of zero.
//
// Tailwind writes each utility as a one-class selector, `.px-4`. A class from
// the app, `.btn-wide`, has the same specificity, so which one wins depends
// on which stylesheet loads last. Wrapped as `:where(.px-4)` the library rule
// has specificity zero, so any class from the app wins, in any load order,
// without `!important`.
//
// Only PLAIN utilities are lowered: a selector that is a single class
// (optionally followed by a pseudo-element). Variants such as `hover:`,
// `focus:`, `checked:` or `disabled:` carry a pseudo-class, and keep the
// specificity it gives them. That keeps the library's own states working
// (a hover rule must beat the plain rule it replaces), and it is how Tailwind
// behaves everywhere: to restyle hover, add your own `hover:` class.
//
// Do not lower variants: if an app also writes a plain class the library uses
// (the docs tell people to write `bg-(--ui-bg)`), the app's copy of that rule
// comes later in the file, and at equal specificity it would beat the
// library's own hover and checked rules.
//
// Only rules inside `@layer utilities` are changed. Pseudo-elements stay
// outside the wrapper, because `:where(.a::before)` is not valid CSS and the
// browser would drop the whole rule: `.a::before` becomes `:where(.a)::before`.

import postcss from "postcss";

/** Split a selector list on top-level commas (not inside (), [] or strings). */
export function splitSelectorList(selector) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (c === "\\") {
      i++;
    } else if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "(" || c === "[") {
      depth++;
    } else if (c === ")" || c === "]") {
      depth--;
    } else if (c === "," && depth === 0) {
      parts.push(selector.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(selector.slice(start));
  return parts;
}

const LEGACY_PSEUDO_ELEMENT =
  /^:(before|after|first-line|first-letter)(?![\w-])/;

/** Index of the first top-level pseudo-element (`::x`, or legacy `:before`), or -1. */
function pseudoElementIndex(sel) {
  let depth = 0;
  let quote = null;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === "\\") {
      i++;
    } else if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "(" || c === "[") {
      depth++;
    } else if (c === ")" || c === "]") {
      depth--;
    } else if (c === ":" && depth === 0) {
      if (sel[i + 1] === ":") return i;
      if (LEGACY_PSEUDO_ELEMENT.test(sel.slice(i))) return i;
    }
  }
  return -1;
}

/** `.name`, with CSS escapes allowed in the name (`.px-2\.5`, `.bg-\(--ui-bg\)`). */
const SINGLE_CLASS = /^\.(?:[^\s.:#[\]()>+~,*\\]|\\.)+$/;

/**
 * One selector (no top-level commas) to its zero-specificity form. Only a
 * single class, with an optional pseudo-element, is lowered; anything else
 * (a variant with a pseudo-class, a compound, a combinator) is returned as is.
 */
export function lowerSelector(selector) {
  const sel = selector.trim();
  if (!sel) return sel;

  const at = pseudoElementIndex(sel);
  const left = at === -1 ? sel : sel.slice(0, at);
  const compound = left.replace(/\s+$/, "");
  if (!SINGLE_CLASS.test(compound)) return sel;
  if (at === -1) return `:where(${compound})`;
  // Keep a trailing space (descendant combinator) outside the wrapper.
  return `:where(${compound})${left.slice(compound.length)}${sel.slice(at)}`;
}

/** PostCSS plugin: lower every rule inside `@layer utilities`. */
export function zeroSpecificityPlugin() {
  return {
    postcssPlugin: "narasphere-zero-specificity",
    Once(root) {
      root.walkRules((rule) => {
        // Native nesting (`&:hover`) cannot be lowered one rule at a time.
        if (rule.selector.includes("&")) return;
        let inUtilities = false;
        for (let p = rule.parent; p; p = p.parent) {
          if (p.type !== "atrule") continue;
          if (p.name === "keyframes" || p.name.endsWith("-keyframes")) return;
          if (p.name === "layer" && p.params.trim() === "utilities")
            inUtilities = true;
        }
        if (!inUtilities) return;
        rule.selector = splitSelectorList(rule.selector)
          .map(lowerSelector)
          .join(",");
      });
    },
  };
}
zeroSpecificityPlugin.postcss = true;

/** Lower the specificity of a CSS string. */
export async function lowerCss(css) {
  const result = await postcss([zeroSpecificityPlugin()]).process(css, {
    from: undefined,
  });
  return result.css;
}

/** Vite plugin: lowers the CSS files a production build emits. */
export function zeroSpecificity() {
  return {
    name: "narasphere-zero-specificity",
    apply: "build",
    enforce: "post",
    async generateBundle(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "asset" || !file.fileName.endsWith(".css")) continue;
        const source =
          typeof file.source === "string"
            ? file.source
            : Buffer.from(file.source).toString("utf8");
        file.source = await lowerCss(source);
      }
    },
  };
}
