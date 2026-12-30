import { forwardRef, useEffect, useRef, useState } from "react";
import Button from "../Button/Button";
import { CheckIcon, CopyIcon } from "../../lib/icons";
import { useLabels } from "../../lib/labels";

/**
 * Copy text to the clipboard. `navigator.clipboard` needs a secure page
 * (https or localhost): on others, it falls back to a hidden textarea.
 * Throws when the browser refuses.
 */
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Not allowed (permissions, unfocused page): try the old way.
    }
  }
  const active = document.activeElement;
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.setAttribute("aria-hidden", "true");
  Object.assign(box.style, { position: "fixed", top: "0", left: "0" });
  Object.assign(box.style, { opacity: "0", pointerEvents: "none" });
  document.body.append(box);
  box.select();
  const ok = document.execCommand("copy");
  box.remove();
  active?.focus?.();
  if (!ok) throw new Error("Could not copy to the clipboard.");
}

/**
 * CopyButton: a button that copies a text and shows a check for a moment.
 * It is a Button, so `variant` ("outline" by default), `color`, `className`
 * and every other Button prop work.
 *
 * `value` is the text, or a function that returns it when the button is
 * clicked. With no children it is an icon button named by `aria-label`
 * ("Copy" by default). Children are the text next to the icon, and
 * `copiedText` replaces them for `timeout` milliseconds (2000 by default,
 * 0 keeps it) after a copy. `copiedText` is also what screen readers hear
 * ("Copied" when it is not set). <LabelsProvider> sets both names for the whole
 * app: `CopyButton: { copyLabel, copiedLabel }`.
 *
 * `onCopy(text)` runs after a successful copy, `onError(error)` when the
 * browser refused (nothing is shown in that case).
 *
 * State attributes (on root): data-copied while the check shows.
 */
const CopyButton = /* @__PURE__ */ forwardRef(function CopyButton(
  {
    value,
    children,
    copiedText,
    timeout = 2000,
    onCopy,
    onError,
    onClick,
    variant = "outline",
    "aria-label": ariaLabel,
    ...props
  },
  ref,
) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();
  const t = useLabels(
    "CopyButton",
    { copyLabel: "Copy", copiedLabel: "Copied" },
    { copyLabel: ariaLabel },
  );
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const hasText = children != null && children !== false && children !== "";

  const handleClick = async (e) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const text = String(typeof value === "function" ? value() : (value ?? ""));
    try {
      await copyText(text);
    } catch (error) {
      onError?.(error);
      return;
    }
    if (!alive.current) return;
    setCopied(true);
    onCopy?.(text);
    clearTimeout(timer.current);
    if (timeout > 0 && Number.isFinite(timeout))
      timer.current = setTimeout(() => setCopied(false), timeout);
  };

  return (
    <>
      <Button
        ref={ref}
        variant={variant}
        onClick={handleClick}
        aria-label={hasText ? undefined : t.copyLabel}
        data-copied={copied ? "" : undefined}
        {...props}
      >
        {copied ? (
          <CheckIcon className="max-sm:size-3.5 shrink-0 sm:size-4" />
        ) : (
          <CopyIcon className="max-sm:size-3.5 shrink-0 sm:size-4" />
        )}
        {hasText && (copied && copiedText ? copiedText : children)}
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedText || t.copiedLabel : ""}
      </span>
    </>
  );
});

export default CopyButton;
