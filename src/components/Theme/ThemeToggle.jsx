import { useTheme } from "./ThemeProvider";
import { cn } from "../../lib/cn";
import { MonitorIcon, MoonIcon, SunIcon } from "../../lib/icons";
import { accent } from "../../lib/accent";
import { useLabels } from "../../lib/labels";

const iconSize = "max-sm:size-3.5 sm:size-4";
const buttonSize = "max-sm:size-8 sm:size-9";
const segmentSize = "max-sm:h-7 px-2.5 max-sm:text-xs sm:h-8 sm:text-sm";

const OPTIONS = [
  { value: "light", Icon: SunIcon },
  { value: "dark", Icon: MoonIcon },
  { value: "system", Icon: MonitorIcon },
];

const DEFAULT_LABELS = {
  light: "Light",
  dark: "Dark",
  system: "System",
  label: "Theme",
  toLight: "Switch to light theme",
  toDark: "Switch to dark theme",
};

/**
 * Theme switcher. Use inside <ThemeProvider>.
 *
 * variant "icon":      one button that toggles light ⇄ dark
 * variant "segmented": Light / Dark / System choice
 *
 * `className` lands on the root (the single button, or the segmented group).
 * State attributes: data-selected on option while it is the chosen theme
 * (data-value on option holds light, dark or system).
 */
export default function ThemeToggle({
  variant = "icon",
  showLabels = true,
  labels,
  className = "",

  color,
}) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const t = useLabels("ThemeToggle", DEFAULT_LABELS, labels);

  if (variant === "segmented") {
    // Radio group keyboard pattern: one Tab stop, arrow keys pick the next / previous option.
    const onKeyDown = (e) => {
      const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
        e.key
      ];
      if (!delta) return;
      e.preventDefault();
      const index = OPTIONS.findIndex((o) => o.value === theme);
      const next = (index + delta + OPTIONS.length) % OPTIONS.length;
      setTheme(OPTIONS[next].value);
      e.currentTarget.querySelectorAll('[role="radio"]')[next]?.focus();
    };
    return (
      <div
        role="radiogroup"
        aria-label={t.label}
        onKeyDown={onKeyDown}
        {...accent(color)}
        className={cn(
          "box-border inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg-subtle) p-0.5",
          className,
        )}
      >
        {OPTIONS.map(({ value, Icon }) => {
          const active = theme === value;
          const label = t[value];
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              aria-label={showLabels ? undefined : label}
              onClick={() => setTheme(value)}
              data-value={value}
              data-selected={active ? "" : undefined}
              className={cn(
                "m-0 inline-flex cursor-pointer items-center gap-1.5 rounded-[0.3125rem] border-0 font-[inherit] font-medium transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ui-primary)",
                active
                  ? "bg-(--ui-bg) text-(--ui-fg) shadow-sm"
                  : "bg-transparent text-(--ui-fg-muted) hover:text-(--ui-fg)",
                segmentSize,
              )}
            >
              <Icon className={iconSize} />
              {showLabels && label}
            </button>
          );
        })}
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";
  return (
    <button
      {...accent(color)}
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? t.toLight : t.toDark}
      title={isDark ? t.toLight : t.toDark}
      className={cn(
        "box-border m-0 inline-flex cursor-pointer items-center justify-center rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) text-(--ui-fg-muted) transition-colors",
        "hover:bg-(--ui-bg-subtle) hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
        buttonSize,
        className,
      )}
    >
      {isDark ? (
        <MoonIcon className={iconSize} />
      ) : (
        <SunIcon className={iconSize} />
      )}
    </button>
  );
}
