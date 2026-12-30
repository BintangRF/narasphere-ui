import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { cn } from "../../lib/cn";
import { drawStrokes, drawTyped, isBlank, toFraction } from "./strokes";
import { useLabels } from "../../lib/labels";

// The size of one CSS rem in canvas pixels: the line is a share of the text.
function remInPixels(canvas) {
  const ratio = canvas.width / (canvas.clientWidth || 1);
  const rem =
    parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return rem * ratio;
}

const INK_ON_PAPER = "#111827";

/**
 * SignaturePad: a box to sign in with a finger, a pen or a mouse. The result
 * is a PNG (a data URL) with a transparent background and dark ink, ready to
 * put on a document, whatever the theme of the page.
 * `className` lands on the box you draw in (set its height there:
 * `h-48`); `wrapperClassName` on the root, with the Clear button.
 *
 * `onChange(dataUrl)` is called when a stroke ends, with `null` when it is
 * cleared. The `ref` is not a DOM node: it gives `clear()`, `isEmpty()` and
 * `toDataURL(type)`. `name` adds a hidden input with the data URL, so a plain
 * <form> sends it.
 *
 * `typed` adds a text field to type the name instead, for people who cannot
 * draw: it is written in a script font on the pad and goes out the same way.
 * `color` is the ink (any CSS color); on screen it follows the theme when you
 * do not give one. The drawing is kept as fractions of the width, so it
 * survives a resize of the pad.
 *
 * State attributes (on the box): data-empty, data-disabled.
 */
const SignaturePad = /* @__PURE__ */ forwardRef(function SignaturePad(
  {
    label,
    placeholder,
    typed = false,
    typedLabel,
    clearLabel,
    onChange,
    name,
    color,
    disabled = false,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref,
) {
  const t = useLabels(
    "SignaturePad",
    {
      label: "Signature",
      placeholder: "Sign here",
      typedLabel: "Or type your name",
      clearLabel: "Clear",
    },
    { label, placeholder, typedLabel, clearLabel },
  );
  const canvasRef = useRef(null);
  const strokes = useRef([]);
  const current = useRef(null);
  const typedText = useRef("");
  const [empty, setEmpty] = useState(true);
  const [text, setText] = useState("");
  const [data, setData] = useState(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const paint = useCallback((ctx, width, height, ink, line, fontSize) => {
    ctx.clearRect(0, 0, width, height);
    if (typedText.current) {
      drawTyped(ctx, typedText.current, width, height, ink, fontSize);
    }
    drawStrokes(ctx, strokes.current, width, line, ink);
  }, []);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    const rem = remInPixels(canvasRef.current);
    // On screen the ink is the text color of the page (or `color`).
    const ink = color || getComputedStyle(canvas).color;
    paint(ctx, canvas.width, canvas.height, ink, rem * 0.15, rem * 2.5);
  }, [color, paint]);

  // The canvas has as many pixels as the screen has for it, and is redrawn
  // when the box changes size (or the theme changes the ink).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const fit = () => {
      const ratio = window.devicePixelRatio || 1;
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
      }
      redraw();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    // The ink follows the theme: redraw when the page changes its class.
    const theme = new MutationObserver(redraw);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => {
      observer.disconnect();
      theme.disconnect();
    };
  }, [redraw]);

  // The image to give out: dark ink on a transparent background.
  const toDataURL = useCallback(
    (type = "image/png") => {
      const canvas = canvasRef.current;
      if (!canvas || (isBlank(strokes.current) && !typedText.current)) {
        return null;
      }
      const out = document.createElement("canvas");
      out.width = canvas.width;
      out.height = canvas.height;
      const rem = remInPixels(canvasRef.current);
      paint(
        out.getContext("2d"),
        out.width,
        out.height,
        color || INK_ON_PAPER,
        rem * 0.15,
        rem * 2.5,
      );
      return out.toDataURL(type);
    },
    [color, paint],
  );

  const finish = useCallback(() => {
    const blank = isBlank(strokes.current) && !typedText.current;
    const url = blank ? null : toDataURL();
    setEmpty(blank);
    setData(url);
    onChangeRef.current?.(url);
  }, [toDataURL]);

  const clear = useCallback(() => {
    strokes.current = [];
    current.current = null;
    typedText.current = "";
    setText("");
    redraw();
    finish();
  }, [redraw, finish]);

  useImperativeHandle(
    ref,
    () => ({
      clear,
      toDataURL,
      isEmpty: () => isBlank(strokes.current) && !typedText.current,
    }),
    [clear, toDataURL],
  );

  const point = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return toFraction(e.clientX - rect.left, e.clientY - rect.top, rect.width);
  };

  const onPointerDown = (e) => {
    if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Drawing replaces a typed name.
    if (typedText.current) {
      typedText.current = "";
      setText("");
    }
    current.current = [point(e)];
    strokes.current.push(current.current);
    setEmpty(false);
    redraw();
  };
  const onPointerMove = (e) => {
    if (!current.current) return;
    const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
    const rect = canvasRef.current.getBoundingClientRect();
    for (const ev of events) {
      current.current.push(
        toFraction(ev.clientX - rect.left, ev.clientY - rect.top, rect.width),
      );
    }
    redraw();
  };
  const onPointerUp = () => {
    if (!current.current) return;
    current.current = null;
    finish();
  };

  const onType = (e) => {
    const next = e.target.value;
    setText(next);
    typedText.current = next.trim() === "" ? "" : next;
    strokes.current = [];
    redraw();
    finish();
  };

  return (
    <div
      className={cn("flex max-w-full flex-col gap-2", wrapperClassName)}
      {...props}
    >
      <div
        data-empty={empty ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "relative box-border w-full overflow-hidden rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) data-disabled:opacity-60 max-sm:h-36 sm:h-40",
          className,
        )}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t.label}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={cn(
            "block size-full touch-none text-(--ui-fg) select-none",
            disabled ? "cursor-not-allowed" : "cursor-crosshair",
          )}
        />
        {/* The line to sign on, and what to do while the pad is empty. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-[30%] border-t border-dashed border-(--ui-border)"
        />
        {empty && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[30%] text-center text-(--ui-fg-subtle) max-sm:text-xs sm:text-sm"
          >
            {t.placeholder}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {typed && (
          <input
            type="text"
            value={text}
            disabled={disabled}
            onChange={onType}
            aria-label={t.typedLabel}
            placeholder={t.typedLabel}
            className="m-0 box-border min-w-0 flex-1 rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) px-2 py-1 font-[inherit] text-(--ui-fg) outline-hidden focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:opacity-60 max-sm:text-xs sm:text-sm"
          />
        )}
        <button
          type="button"
          disabled={disabled || empty}
          onClick={clear}
          className="m-0 ml-auto cursor-pointer rounded-[0.5rem] border border-solid border-(--ui-border) bg-transparent px-3 py-1 font-[inherit] text-(--ui-fg-label) outline-hidden hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50 max-sm:text-xs sm:text-sm"
        >
          {t.clearLabel}
        </button>
      </div>
      {name && <input type="hidden" name={name} value={data ?? ""} />}
    </div>
  );
});

export default SignaturePad;
