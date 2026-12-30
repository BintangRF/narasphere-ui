import { forwardRef, useEffect, useRef } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useMergedRef } from "../../lib/hooks";
import { CheckIcon } from "../../lib/icons";
import { renderTrigger, triggerIdFor, usePopup } from "../../lib/popup";
import { popoverClass } from "../../lib/styles";
import { linkRel } from "../Link/rel";
import { edgeEnabled, nextEnabled } from "../Tabs/nav";
import { isFocusable, isItem, typeaheadIndex } from "./menu";

const itemBase =
  "m-0 box-border flex w-full cursor-pointer items-center gap-2 rounded-[0.375rem] border-0 bg-transparent px-2 py-1.5 text-left font-[inherit] no-underline outline-hidden transition-colors max-sm:text-xs sm:text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent";
const itemNormal =
  "text-(--ui-fg) hover:bg-(--ui-bg-muted) focus:bg-(--ui-bg-muted)";
const itemDanger =
  "text-(--ui-danger) hover:bg-(--ui-danger)/10 focus:bg-(--ui-danger)/10";

/**
 * DropdownMenu: a list of actions that opens from a button ("Edit", "Duplicate",
 * "Delete"). Put the trigger (one element, usually a Button) as the child. To
 * choose a value for a field, use SelectDropdown instead.
 *
 * items: an array of entries.
 *   { label, onSelect?, icon?, shortcut?, href?, target?, rel?, disabled?,
 *     variant?: "danger", textValue? }
 *   { type: "checkbox", label, checked, onCheckedChange?(checked, event) }
 *                                  an item that is on or off (the columns of a
 *                                  table); `checked` is yours to keep, and the
 *                                  menu stays open so several can be changed
 *   { type: "separator" }
 *   { type: "label", label }       a heading for the items after it
 * `onSelect(item, event)` runs when the item is chosen, and the menu closes
 * (unless `closeOnSelect={false}`; an item can set its own `closeOnSelect`).
 * With `href` the item is a link. `icon` and
 * `shortcut` are shown, not wired: the shortcut is only a hint. `textValue` is
 * the text typeahead uses when the label is not a string.
 *
 * Keyboard: Arrow Down / Up (or Enter and Space) on the trigger open it on the
 * first or last item; inside, Arrow Up / Down move (wrapping, skipping
 * separators and disabled items), Home and End jump, typing letters jumps to an
 * item, Enter or Space chooses, Escape closes and gives the focus back to the
 * trigger, Tab closes it. A click outside closes it. Opening it with the mouse
 * puts the focus on the menu, so the arrows work right away.
 *
 * `className` lands on the menu. `wrapperClassName` lands on the wrapper around
 * the trigger. Controlled with `open` + `onOpenChange`, or uncontrolled with
 * `defaultOpen`. Name the menu with `label`, or it is named by the trigger.
 *
 * State attributes: data-open on the wrapper, data-side on the menu,
 * data-disabled, data-variant and data-checked on items.
 */
const DropdownMenu = /* @__PURE__ */ forwardRef(function DropdownMenu(
  {
    children,
    items = [],
    open,
    defaultOpen = false,
    onOpenChange,
    align = "start",
    label,
    disabled = false,
    closeOnSelect = true,
    className = "",
    wrapperClassName,
    color,
    style,
    onKeyDown,
    onBlur,
    ...props
  },
  ref,
) {
  const entries = Array.isArray(items) ? items : [];
  const popup = usePopup({
    open,
    defaultOpen,
    onOpenChange,
    // A menu with nothing to choose does not open.
    disabled: disabled || !entries.some(isItem),
  });
  const { isOpen, rootRef, panelRef, panelId, placement } = popup;
  const mergedRef = useMergedRef(ref, rootRef);
  const triggerId = triggerIdFor(children, popup.triggerId);
  const flags = entries.map((entry) => ({ disabled: !isFocusable(entry) }));

  const focusOnOpen = useRef("panel");
  const typed = useRef({ text: "", timer: 0 });
  const latest = useRef({});
  latest.current = { flags };

  const focusEntry = (index) =>
    index >= 0 &&
    panelRef.current?.querySelector(`[data-index="${index}"]`)?.focus();

  useEffect(() => () => clearTimeout(typed.current.timer), []);

  // Where the focus goes when the menu opens: the first or last item when the
  // keyboard opened it, the menu itself otherwise.
  useEffect(() => {
    const panel = panelRef.current;
    if (!isOpen || !panel) return;
    const where = focusOnOpen.current;
    focusOnOpen.current = "panel";
    const { flags: f } = latest.current;
    if (where === "first") focusEntry(edgeEnabled(f, 1));
    else if (where === "last") focusEntry(edgeEnabled(f, -1));
    else if (!panel.contains(document.activeElement))
      panel.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const currentIndex = (target) => {
    const item = target?.closest?.("[data-index]");
    return item ? Number(item.dataset.index) : -1;
  };

  function handleTriggerClick(e) {
    if (isOpen) return popup.close(false);
    // detail 0 is a click made by Enter or Space.
    focusOnOpen.current = e.detail === 0 ? "first" : "panel";
    popup.setOpen(true);
  }

  function handleTriggerKeyDown(e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const first = e.key === "ArrowDown";
    if (isOpen) focusEntry(edgeEnabled(flags, first ? 1 : -1));
    else {
      focusOnOpen.current = first ? "first" : "last";
      popup.setOpen(true);
    }
  }

  function handleTypeahead(key) {
    const t = typed.current;
    clearTimeout(t.timer);
    t.text += key.toLowerCase();
    t.timer = setTimeout(() => (t.text = ""), 500);
    focusEntry(
      typeaheadIndex(entries, t.text, currentIndex(document.activeElement)),
    );
  }

  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (!isOpen || e.defaultPrevented) return;
    if (e.key === "Escape") {
      // Only this menu, not a dialog or another popup around it.
      e.preventDefault();
      e.stopPropagation();
      popup.close(true);
      return;
    }
    if (!panelRef.current?.contains(e.target)) return;
    const here = currentIndex(e.target);
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusEntry(nextEnabled(flags, here, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        focusEntry(nextEnabled(flags, here < 0 ? 0 : here, -1));
        break;
      case "Home":
        e.preventDefault();
        focusEntry(edgeEnabled(flags, 1));
        break;
      case "End":
        e.preventDefault();
        focusEntry(edgeEnabled(flags, -1));
        break;
      case "Tab":
        // The browser moves the focus on; the menu only has to go away.
        popup.close(false);
        break;
      default:
        if (e.ctrlKey || e.metaKey || e.altKey) break;
        if (e.key.length === 1 && (e.key !== " " || typed.current.text)) {
          e.preventDefault();
          handleTypeahead(e.key);
        }
    }
  }

  function handleBlur(e) {
    onBlur?.(e);
    if (
      isOpen &&
      e.relatedTarget &&
      !rootRef.current?.contains(e.relatedTarget)
    )
      popup.close(false);
  }

  function choose(entry, e) {
    if (entry.disabled) return;
    const check = entry.type === "checkbox";
    if (check) entry.onCheckedChange?.(!entry.checked, e);
    entry.onSelect?.(entry, e);
    // A checkbox item stays open: people change several in a row.
    const close = entry.closeOnSelect ?? (check ? false : closeOnSelect);
    if (close) popup.close(true);
  }

  const effectiveAlign = align === "end" ? "end" : placement.align;

  return (
    <span
      ref={mergedRef}
      data-open={isOpen ? "" : undefined}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
      className={cn("relative inline-flex", wrapperClassName)}
      {...accent(color, style)}
      {...props}
    >
      {renderTrigger(children, {
        id: triggerId,
        isOpen,
        haspopup: "menu",
        controls: panelId,
        onClick: handleTriggerClick,
        onKeyDown: handleTriggerKeyDown,
      })}
      {isOpen && (
        <div
          ref={panelRef}
          id={panelId}
          role="menu"
          tabIndex={-1}
          aria-label={label}
          aria-labelledby={label ? undefined : triggerId}
          data-side={placement.side}
          data-align={align}
          style={{ maxHeight: placement.maxHeight ?? undefined }}
          className={cn(
            popoverClass({ side: placement.side, align: effectiveAlign }),
            "ui-scroll w-max min-w-[10rem] overflow-y-auto p-1 outline-hidden",
            className,
          )}
        >
          {entries.map((entry, i) => {
            if (entry?.type === "separator")
              return (
                <div
                  key={entry.id ?? i}
                  role="separator"
                  className="mx-1 my-1 h-px bg-(--ui-border-subtle)"
                />
              );
            if (entry?.type === "label")
              return (
                <div
                  key={entry.id ?? i}
                  role="presentation"
                  className="px-2 pt-2 pb-1 text-xs font-semibold tracking-wide wrap-anywhere text-(--ui-fg-muted) uppercase"
                >
                  {entry.label}
                </div>
              );
            if (!isItem(entry)) return null;

            const check = entry.type === "checkbox";
            const checked = check && Boolean(entry.checked);
            const link = entry.href && !entry.disabled && !check;
            const shared = {
              role: check ? "menuitemcheckbox" : "menuitem",
              "aria-checked": check ? checked : undefined,
              "data-checked": checked ? "" : undefined,
              tabIndex: -1,
              "data-index": i,
              "data-disabled": entry.disabled ? "" : undefined,
              "data-variant": entry.variant === "danger" ? "danger" : undefined,
              onClick: (e) => choose(entry, e),
              onMouseEnter: (e) =>
                !entry.disabled &&
                e.currentTarget.focus({ preventScroll: true }),
              className: cn(
                itemBase,
                entry.variant === "danger" ? itemDanger : itemNormal,
              ),
            };
            const body = (
              <>
                {check && (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center justify-center text-(--ui-primary) max-sm:size-3.5 sm:size-4"
                  >
                    {checked && <CheckIcon className="size-full" />}
                  </span>
                )}
                {entry.icon && (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 text-(--ui-fg-muted) max-sm:[&>svg]:size-3.5 sm:[&>svg]:size-4"
                  >
                    {entry.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {entry.label}
                </span>
                {entry.shortcut && (
                  <span className="ml-4 shrink-0 text-xs text-(--ui-fg-muted)">
                    {entry.shortcut}
                  </span>
                )}
              </>
            );
            return link ? (
              <a
                key={entry.id ?? i}
                href={entry.href}
                target={entry.target}
                rel={linkRel(entry.target, entry.rel)}
                {...shared}
                onKeyDown={(e) => {
                  // A link is not pressed by Space; a menu item is.
                  if (e.key === " ") {
                    e.preventDefault();
                    e.currentTarget.click();
                  }
                }}
              >
                {body}
              </a>
            ) : (
              <button
                key={entry.id ?? i}
                type="button"
                disabled={entry.disabled}
                {...shared}
              >
                {body}
              </button>
            );
          })}
        </div>
      )}
    </span>
  );
});

export default DropdownMenu;
