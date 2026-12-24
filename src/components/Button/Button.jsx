import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { SpinnerIcon } from "../../lib/icons";
import { accent } from "../../lib/accent";

const variants = {
  primary:
    "border-transparent bg-(--ui-primary) hover:bg-(--ui-primary-hover) text-(--ui-primary-fg)",
  secondary:
    "border-transparent bg-(--ui-bg-subtle) hover:bg-(--ui-bg-strong) text-(--ui-fg)",
  outline:
    "border-(--ui-border) bg-(--ui-bg) hover:bg-(--ui-bg-muted) text-(--ui-fg)",
  danger:
    "border-transparent bg-(--ui-danger-solid) hover:bg-(--ui-danger-solid-hover) text-(--ui-danger-fg)",
};

const sizing =
  "max-sm:px-3.5 max-sm:py-1.5 max-sm:text-xs sm:px-4 sm:py-2 sm:text-sm";

/**
 * Button. `className` lands on the <button>.
 * An unknown `variant` falls back to "primary". The size is set here and is
 * responsive; to change it, put classes in `className` (they win).
 *
 * `loading` shows a spinner before the content and blocks clicks while it is
 * set (a form is not submitted twice), without dimming the button like
 * `disabled` does. It keeps the focus and sets aria-busy. `loadingText` is
 * optional: when set, it replaces the children while loading. Nothing changes
 * until you set `loading`.
 *
 * State attributes (on root): data-disabled, data-loading.
 */
const Button = /* @__PURE__ */ forwardRef(function Button(
  {
    children,
    variant = "primary",
    className = "",

    type = "button",
    disabled,
    loading = false,
    loadingText,
    onClick,
    color,
    style,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      data-disabled={disabled ? "" : undefined}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      className={cn(
        "box-border inline-flex max-w-full items-center justify-center gap-2 cursor-pointer border m-0 font-[inherit] leading-5 wrap-anywhere",
        "rounded-[0.5rem] font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
        "disabled:pointer-events-none disabled:opacity-50",
        loading && "pointer-events-none",
        variants[variant] ?? variants.primary,
        sizing,
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {loading && (
        <SpinnerIcon className="max-sm:size-3.5 shrink-0 sm:size-4" />
      )}
      {loading && loadingText != null ? loadingText : children}
    </button>
  );
});

export default Button;
