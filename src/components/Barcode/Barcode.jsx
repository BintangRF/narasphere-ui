import { forwardRef, useMemo } from "react";
import { cn } from "../../lib/cn";
import { layout } from "./code128";
import { useLabels } from "../../lib/labels";

/**
 * Barcode: a Code 128 barcode, the kind on labels, waybills and invoices, drawn
 * as an SVG. It only draws; it does not read.
 * `className` lands on the <svg> (its size: a width such as `w-48`, and the
 * height follows); `wrapperClassName` on the <figure> that holds the bars and
 * the text. A longer value is wider on its own.
 *
 * `value` is the text (ASCII only: letters, digits, signs; with digits in a row
 * it takes less room). The bars are black on white with an empty margin on
 * both sides, always, because that is what a scanner can read, also in the dark
 * theme. `color` changes the bars: keep it dark. `showText` writes the value
 * under the bars; `text` writes something else there (spaced digits), and it
 * can be any React content (a name in bold, two lines, a price): it is HTML
 * you write, and it shows even without `showText`.
 * `label` names it for screen readers ("Barcode: " and the value by default).
 *
 * Nothing valid to draw (empty, or a character outside ASCII): it shows
 * `fallback`.
 */
const Barcode = /* @__PURE__ */ forwardRef(function Barcode(
  {
    value,
    showText = true,
    text,
    label,
    color = "#000",
    fallback = null,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref,
) {
  const drawn = useMemo(() => layout(value), [value]);
  const t = useLabels("Barcode", { label: (v) => `Barcode: ${v}` }, { label });
  if (!drawn) return fallback;
  const custom = text !== undefined && text !== null && text !== false;
  const height = Math.round(drawn.modules * 0.3);
  const path = drawn.bars
    .map(([x, w]) => `M${x} 0h${w}v${height}h-${w}z`)
    .join("");
  return (
    <figure
      ref={ref}
      className={cn(
        "m-0 inline-flex max-w-full flex-col items-center gap-1 rounded-[0.25rem] bg-white p-2 text-black",
        wrapperClassName,
      )}
      {...props}
    >
      <svg
        role="img"
        aria-label={typeof t.label === "function" ? t.label(value) : t.label}
        viewBox={`0 0 ${drawn.modules} ${height}`}
        shapeRendering="crispEdges"
        // Two pixels a module is what a phone camera reads without effort.
        style={{ "--barcode-w": `${drawn.modules * 0.125}rem` }}
        className={cn("block h-auto w-(--barcode-w) max-w-full", className)}
      >
        <path d={path} fill={color} />
      </svg>
      {custom ? (
        // Your own content is read by screen readers too.
        <figcaption className="max-w-full text-center max-sm:text-xs sm:text-xs">
          {text}
        </figcaption>
      ) : (
        showText && (
          <figcaption
            aria-hidden="true"
            className="font-mono tracking-widest max-sm:text-xs sm:text-xs"
          >
            {String(value)}
          </figcaption>
        )
      )}
    </figure>
  );
});

export default Barcode;
