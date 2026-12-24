import { forwardRef, useId } from "react";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { ChevronDownIcon } from "../../lib/icons";
import { toggleValue, toList } from "./state";
import { accent } from "../../lib/accent";

/**
 * Accordion: a list of headings that each open and close a panel.
 * `className` lands on the root.
 *
 * items: [{ value, title, content, disabled? }]. `value` is the id of the item
 * (a string or number, unique).
 *
 * By default one panel is open at a time: `value` is the open item (or null)
 * and `onChange(value)` gets the next one. With `multiple`, any number can be
 * open: `value` and `onChange` use an array of items instead. Controlled with
 * `value` + `onChange`, or uncontrolled with `defaultValue`.
 *
 * Arrow Up / Down move between the headings, Home and End jump to the first
 * and last. The panels stay in the page (closed ones are hidden from the
 * keyboard and from screen readers), so what the user typed in them is kept.
 * The panel slides open, and does not animate with reduced motion.
 *
 * State attributes: data-open on item, trigger and panel; data-disabled on
 * item and trigger.
 */
const Accordion = /* @__PURE__ */ forwardRef(function Accordion(
  {
    items = [],
    multiple = false,
    value,
    defaultValue,
    onChange,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const baseId = useId();
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? (multiple ? [] : null),
    onChange,
  });
  const open = toList(current);

  const onKeyDown = (e) => {
    // Only the triggers of this accordion, not of one nested in a panel.
    const triggers = [
      ...e.currentTarget.querySelectorAll(`[id^="${baseId}-trigger-"]`),
    ].filter((t) => !t.disabled);
    const at = triggers.indexOf(e.target);
    if (at < 0) return;
    let next;
    if (e.key === "ArrowDown") next = (at + 1) % triggers.length;
    else if (e.key === "ArrowUp")
      next = (at - 1 + triggers.length) % triggers.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = triggers.length - 1;
    else return;
    e.preventDefault();
    triggers[next].focus();
  };

  return (
    <div
      ref={ref}
      onKeyDown={onKeyDown}
      className={cn(
        "box-border min-w-0 overflow-hidden rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg)",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {items.map((item, i) => {
        const isOpen = open.includes(item.value);
        const triggerId = `${baseId}-trigger-${i}`;
        const panelId = `${baseId}-panel-${i}`;
        const state = {
          "data-open": isOpen ? "" : undefined,
          "data-disabled": item.disabled ? "" : undefined,
        };
        return (
          <div
            key={String(item.value)}
            {...state}
            className={cn(
              "border-solid border-(--ui-border-subtle)",
              i > 0 && "border-t",
            )}
          >
            <h3 className="m-0 text-base font-normal">
              <button
                type="button"
                id={triggerId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() =>
                  setCurrent(toggleValue(current, item.value, multiple))
                }
                {...state}
                className={cn(
                  "m-0 box-border flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent px-4 py-3 text-left font-[inherit] max-sm:text-xs font-medium sm:text-sm text-(--ui-fg) transition-colors hover:bg-(--ui-bg-muted)",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary)",
                  "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
                )}
              >
                <span className="min-w-0 wrap-anywhere">{item.title}</span>
                <ChevronDownIcon
                  className={cn(
                    "max-sm:size-3.5 shrink-0 text-(--ui-fg-muted) motion-safe:transition-transform sm:size-4",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              data-open={isOpen ? "" : undefined}
              className={cn(
                "grid motion-safe:transition-[grid-template-rows,visibility] motion-safe:duration-200",
                isOpen
                  ? "visible grid-rows-[1fr]"
                  : "invisible grid-rows-[0fr]",
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="px-4 pt-1 pb-4 max-sm:text-xs wrap-anywhere sm:text-sm text-(--ui-fg-muted)">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default Accordion;
