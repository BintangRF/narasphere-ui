import { forwardRef, useId, useRef } from "react";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { edgeEnabled, nextEnabled } from "./nav";
import { accent } from "../../lib/accent";

const tabSize = "px-3 py-2 max-sm:text-xs sm:text-sm";

const lists = {
  underline: "gap-1 border-b border-solid border-(--ui-border-subtle)",
  pills: "gap-1",
};

const tabs = {
  underline:
    "-mb-px border-x-0 border-t-0 border-b-2 border-solid rounded-t-[0.25rem] focus-visible:-outline-offset-2",
  pills: "rounded-[0.5rem] focus-visible:outline-offset-2",
};

const tabState = {
  // The background is part of each state, not of the base: two bg-* classes
  // on one element would not be merged, and the later one in the stylesheet wins.
  underline: {
    selected: "bg-transparent border-(--ui-primary) text-(--ui-fg)",
    idle: "bg-transparent border-transparent text-(--ui-fg-muted) hover:border-(--ui-border) hover:text-(--ui-fg)",
  },
  pills: {
    selected: "border-0 bg-(--ui-primary) text-(--ui-primary-fg)",
    idle: "border-0 bg-transparent text-(--ui-fg-muted) hover:bg-(--ui-bg-subtle) hover:text-(--ui-fg)",
  },
};

/**
 * Tabs: switch between panels of content that share one place.
 * `className` lands on the root.
 *
 * items: [{ value, label, content, icon?, disabled? }]. `value` is the id of
 * the tab (any string or number, unique); `content` is the panel.
 *
 * Controlled with `value` + `onChange(value)`, or uncontrolled with
 * `defaultValue` (the first enabled tab when omitted). Arrow Left / Right move
 * between the tabs and select the one they land on (they skip disabled tabs
 * and wrap around), Home and End jump to the first and the last. Only the
 * panel of the selected tab is rendered, unless `keepMounted` is set: then
 * every panel stays in the page (hidden), which keeps what the user typed in
 * them.
 *
 * `variant` is "underline" (default) or "pills"; an unknown one falls back to
 * "underline". `label` is the accessible name of the tab list.
 *
 * State attributes: data-selected and data-disabled on tab; data-selected on
 * panel.
 */
const Tabs = /* @__PURE__ */ forwardRef(function Tabs(
  {
    items = [],
    value,
    defaultValue,
    onChange,
    variant = "underline",
    keepMounted = false,
    label,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const baseId = useId();
  const listRef = useRef(null);
  const look = lists[variant] ? variant : "underline";
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? items.find((i) => !i.disabled)?.value,
    onChange,
  });

  const selectedIndex = items.findIndex((i) => i.value === current);
  // The tab that takes Tab: the selected one, else the first enabled one.
  const stopIndex = selectedIndex >= 0 ? selectedIndex : edgeEnabled(items, 1);

  const select = (index) => {
    const item = items[index];
    if (!item || item.disabled) return;
    setCurrent(item.value);
    listRef.current?.querySelectorAll('[role="tab"]')[index]?.focus();
  };

  const onKeyDown = (e) => {
    // Arrow keys start from the tab that has the focus.
    const focused = [
      ...(listRef.current?.querySelectorAll('[role="tab"]') ?? []),
    ].indexOf(e.target);
    const from = focused >= 0 ? focused : stopIndex;
    let next;
    if (e.key === "ArrowRight") next = nextEnabled(items, from, 1);
    else if (e.key === "ArrowLeft") next = nextEnabled(items, from, -1);
    else if (e.key === "Home") next = edgeEnabled(items, 1);
    else if (e.key === "End") next = edgeEnabled(items, -1);
    else return;
    e.preventDefault();
    if (next >= 0) select(next);
  };

  return (
    <div
      ref={ref}
      className={cn("min-w-0", className)}
      {...accent(color, style)}
      {...props}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn("ui-scroll flex overflow-x-auto", lists[look])}
      >
        {items.map((item, i) => {
          const selected = i === selectedIndex;
          const state = {
            "data-selected": selected ? "" : undefined,
            "data-disabled": item.disabled ? "" : undefined,
          };
          return (
            <button
              key={String(item.value)}
              type="button"
              role="tab"
              id={`${baseId}-tab-${i}`}
              aria-selected={selected}
              aria-controls={
                selected || keepMounted ? `${baseId}-panel-${i}` : undefined
              }
              tabIndex={i === stopIndex ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(i)}
              {...state}
              className={cn(
                "m-0 inline-flex shrink-0 cursor-pointer items-center gap-2 font-[inherit] font-medium whitespace-nowrap transition-colors",
                "focus-visible:outline-2 focus-visible:outline-(--ui-primary)",
                "disabled:cursor-not-allowed disabled:opacity-50",
                tabs[look],
                selected ? tabState[look].selected : tabState[look].idle,
                tabSize,
              )}
            >
              {item.icon && (
                <span
                  aria-hidden="true"
                  className="inline-flex shrink-0 [&>svg]:size-4"
                >
                  {item.icon}
                </span>
              )}
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item, i) => {
        const selected = i === selectedIndex;
        if (!selected && !keepMounted) return null;
        return (
          <div
            key={String(item.value)}
            role="tabpanel"
            id={`${baseId}-panel-${i}`}
            aria-labelledby={`${baseId}-tab-${i}`}
            tabIndex={0}
            hidden={!selected}
            data-selected={selected ? "" : undefined}
            className="pt-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)"
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
});

export default Tabs;
