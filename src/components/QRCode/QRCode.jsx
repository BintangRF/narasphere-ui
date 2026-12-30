import { forwardRef, useMemo } from "react";
import { cn } from "../../lib/cn";
import { encodeQR, toPath } from "./qr";
import { useLabels } from "../../lib/labels";

// Four empty modules on each side: what a scanner needs to find the code.
const QUIET = 4;

/**
 * QRCode: the text as a QR code, drawn as an SVG. It only draws; the Scanner
 * is what reads one. `className` lands on the <svg> (its size: a width such as
 * `w-48`, and the height follows); `wrapperClassName` on the <figure> that
 * holds the code and the text. A longer value is bigger on its own.
 *
 * `value` is any text (a link, an order number, a few lines). `level` is how
 * much of the code can be damaged and still be read: "L" (7%), "M" (15%, the
 * default), "Q" (25%) or "H" (30%); a higher level makes the code denser. The
 * code is always dark on white with the empty margin around it, also in the
 * dark theme, because that is what a scanner can read. `color` changes the
 * dark parts: keep it dark. `showText` writes the value under the code, `text`
 * writes something else there, and it can be any React content (a name in bold,
 * two lines, a price): it is HTML you write, and it shows even without
 * `showText`. `label` names it for screen readers ("QR code: "
 * and the value by default).
 *
 * An empty text, or one too long for a QR code (about 2,900 characters), shows
 * `fallback`.
 */
const QRCode = /* @__PURE__ */ forwardRef(function QRCode(
  {
    value,
    level = "M",
    showText = false,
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
  const code = useMemo(() => encodeQR(value, level), [value, level]);
  const t = useLabels("QRCode", { label: (v) => `QR code: ${v}` }, { label });
  if (!code) return fallback;
  const custom = text !== undefined && text !== null && text !== false;
  const total = code.size + QUIET * 2;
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
        viewBox={`0 0 ${total} ${total}`}
        shapeRendering="crispEdges"
        // Three pixels a module, and never smaller than 8rem.
        style={{ "--qr-w": `${Math.max(8, total * 0.2)}rem` }}
        className={cn("block h-auto w-(--qr-w) max-w-full", className)}
      >
        <path d={toPath(code.modules, QUIET)} fill={color} />
      </svg>
      {custom ? (
        // Your own content is read by screen readers too.
        <figcaption className="max-w-full text-center wrap-anywhere max-sm:text-xs sm:text-xs">
          {text}
        </figcaption>
      ) : (
        showText && (
          <figcaption
            aria-hidden="true"
            className="max-w-full font-mono wrap-anywhere max-sm:text-xs sm:text-xs"
          >
            {String(value)}
          </figcaption>
        )
      )}
    </figure>
  );
});

export default QRCode;
