import { cn } from "./cn";

/**
 * Height and font size of a control. Sizes are set here, in the component, and
 * they are responsive: `max-sm:` is the phone size and `sm:` (40rem and up)
 * the standard one. They are never a plain class next to an `sm:` class, and
 * never a CSS variable. An app changes one control with a class of its own (see
 * the Customizing page).
 *
 * `controlHeight` is a fixed height, for a control that is always one line, so
 * `h-*` in `className` makes it taller or shorter. `controlSize` is a minimum
 * height, for a control that grows with its content (tags, chips).
 */
export const controlHeight = "max-sm:h-9 max-sm:text-xs sm:h-10 sm:text-sm";
export const controlSize =
  "max-sm:min-h-9 max-sm:text-xs sm:min-h-10 sm:text-sm";

/** Horizontal padding (left / right kept separate so addons can override one side). */
export const padL = "pl-3";
export const padR = "pr-3";

/** The bordered box around a control. Focus ring follows focus anywhere inside it. */
export function frameClass({ error, disabled } = {}) {
  return cn(
    "box-border relative flex w-full items-center rounded-[0.5rem] border border-solid bg-(--ui-bg) transition-[border-color,box-shadow]",
    error
      ? "border-(--ui-danger) focus-within:ring-2 focus-within:ring-(--ui-danger)/25"
      : "border-(--ui-border) focus-within:border-(--ui-primary) focus-within:ring-2 focus-within:ring-(--ui-primary)/20",
    disabled && "cursor-not-allowed bg-(--ui-bg-muted) opacity-60",
  );
}

/** A borderless native input/select that fills its frame. Add padL/padR. */
export const bareInputClass =
  "box-border m-0 min-w-0 flex-1 self-stretch border-0 bg-transparent py-0 [font:inherit] [text-align:inherit] text-(--ui-fg) outline-hidden placeholder:text-(--ui-fg-subtle) disabled:cursor-not-allowed";

/**
 * Colors for the native <select> dropdown list. Options need an explicit
 * background: on Windows the list stays white otherwise, which makes the
 * light dark-mode text unreadable.
 */
export const nativeOptionClass =
  "[&_option]:bg-(--ui-bg) [&_option]:text-(--ui-fg) [&_optgroup]:bg-(--ui-bg) [&_optgroup]:text-(--ui-fg-muted)";

// The two classes below share everything but the color. They are written out
// in full, not built from a shared string: a template literal at the top of a
// module is not tree-shaken by the consumer's bundler, so the one that is not
// used would be shipped to every app (about 0.3 KB). Keep them in sync.

/**
 * Small icon-only button used inside controls (clear, toggle, stepper…).
 * The invisible ::before extends the touch target by 0.25rem on each side
 * (at least 24×24 CSS pixels, WCAG 2.5.8) without changing the look.
 */
export const iconButtonClass =
  "relative before:absolute before:-inset-1 m-0 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem] border-0 bg-transparent p-0.5 text-(--ui-fg-subtle) transition-colors hover:text-(--ui-fg-label) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50";

/**
 * The close button of Alert, Dialog and Toast. Same as iconButtonClass but a
 * darker color: --ui-fg-subtle is a placeholder color (2.5:1 on white), and a
 * button must reach 3:1 (WCAG 1.4.11).
 */
export const closeButtonClass =
  "relative before:absolute before:-inset-1 m-0 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem] border-0 bg-transparent p-0.5 text-(--ui-fg-muted) transition-colors hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Floating panel (dropdown list, calendar, time picker).
 * Never wider than the viewport; scrolls inside if its content is.
 */
export function popoverClass({ side = "bottom", align = "start" } = {}) {
  return cn(
    "box-border absolute z-50 m-0 max-w-[calc(100vw-1rem)] rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) shadow-lg",
    side === "top" ? "bottom-full mb-1" : "top-full mt-1",
    align === "end" ? "right-0" : "left-0",
  );
}

/** Removable chip used by MultiSelect and TagInput. */
export const chipClass =
  "box-border inline-flex max-w-full items-center gap-1 rounded-[0.3125rem] bg-(--ui-bg-subtle) py-0.5 pr-1 pl-2 text-xs font-medium text-(--ui-fg)";
