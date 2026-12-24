import { forwardRef } from "react";
import { cn } from "../../lib/cn";

// max-sm:/sm: pair, not a plain text-xs, so text-sm in className can win.
const sizing = "min-w-6 px-1.5 max-sm:text-xs sm:text-xs leading-4";

/**
 * Kbd: shows a key on the keyboard, for shortcuts ("Ctrl", "K", "Esc").
 * Put one <Kbd> around each key.
 * `className` lands on the <kbd>.
 *
 */
const Kbd = /* @__PURE__ */ forwardRef(function Kbd(
  { children, className = "", ...props },
  ref,
) {
  return (
    <kbd
      ref={ref}
      className={cn(
        "box-border inline-flex items-center justify-center rounded-[0.25rem] border border-solid border-(--ui-border) bg-(--ui-bg-subtle) py-0.5 font-mono font-medium text-(--ui-fg-label) shadow-[0_0.125rem_0_0_var(--ui-border)]",
        sizing,
        className,
      )}
      {...props}
    >
      {children}
    </kbd>
  );
});

export default Kbd;
