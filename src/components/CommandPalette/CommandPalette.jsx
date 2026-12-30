import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { SearchIcon } from "../../lib/icons";
import Dialog from "../Dialog";
import { filterCommands, matchShortcut, stepIndex } from "./commands";
import { useLabels } from "../../lib/labels";

function Palette({ items, placeholder, emptyText, label, onPick }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef(null);
  const rows = useMemo(() => filterCommands(items, query), [items, query]);
  const selectable = rows.filter((r) => r.index >= 0);
  const current = active >= selectable.length ? 0 : active;
  const optionId = (i) => `${listId}-${i}`;

  // Keep the highlighted row in view while the arrows move through a long list.
  useEffect(() => {
    listRef.current
      ?.querySelector(`[id="${optionId(current)}"]`)
      ?.scrollIntoView?.({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, query]);

  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive(
        stepIndex(current, selectable.length, e.key === "ArrowDown" ? 1 : -1),
      );
    } else if (e.key === "Home" || e.key === "End") {
      if (!selectable.length) return;
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : selectable.length - 1);
    } else if (e.key === "Enter" && !e.nativeEvent?.isComposing) {
      e.preventDefault();
      const row = selectable[current];
      if (row) onPick(row.item);
    }
  }

  let lastGroup = null;
  return (
    <div className="-mx-5 -my-4 flex flex-col">
      <div className="flex items-center gap-2 border-0 border-b border-solid border-(--ui-border-subtle) px-4">
        <SearchIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-(--ui-fg-muted)"
        />
        <input
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            selectable.length ? optionId(current) : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          className="m-0 box-border min-w-0 flex-1 border-0 bg-transparent py-3 font-[inherit] max-sm:text-xs sm:text-sm text-(--ui-fg) outline-hidden placeholder:text-(--ui-fg-subtle)"
        />
      </div>
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={label}
        className="m-0 max-h-80 list-none overflow-y-auto p-2"
      >
        {rows.length === 0 && (
          <li
            role="presentation"
            className="px-3 py-6 text-center max-sm:text-xs sm:text-sm text-(--ui-fg-muted)"
          >
            {emptyText}
          </li>
        )}
        {rows.map((row) => {
          const heading = row.group && row.group !== lastGroup;
          lastGroup = row.group;
          const isActive = row.index >= 0 && row.index === current;
          return (
            <li
              key={row.index >= 0 ? row.index : `d-${row.item.label}`}
              role="presentation"
              className="m-0 list-none"
            >
              {heading && (
                <div
                  role="presentation"
                  className="px-3 pt-2 pb-1 max-sm:text-[0.6875rem] sm:text-xs font-medium tracking-wide text-(--ui-fg-muted) uppercase"
                >
                  {row.group}
                </div>
              )}
              <div
                id={row.index >= 0 ? optionId(row.index) : undefined}
                role="option"
                aria-selected={isActive}
                aria-disabled={row.item.disabled ? "true" : undefined}
                data-active={isActive ? "" : undefined}
                data-disabled={row.item.disabled ? "" : undefined}
                // Keep the focus in the field while the pointer picks.
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => row.index >= 0 && setActive(row.index)}
                onClick={() => !row.item.disabled && onPick(row.item)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-[0.5rem] px-3 py-2 max-sm:text-xs sm:text-sm",
                  row.item.disabled
                    ? "cursor-not-allowed text-(--ui-fg-muted) opacity-50"
                    : isActive
                      ? "bg-(--ui-bg-muted) text-(--ui-fg)"
                      : "text-(--ui-fg)",
                )}
              >
                {row.item.icon != null && (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center max-sm:[&>svg]:size-4 sm:[&>svg]:size-[1.125rem]"
                  >
                    {row.item.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {row.item.label}
                </span>
                {row.item.shortcut && (
                  <kbd className="shrink-0 rounded-[0.25rem] bg-(--ui-bg-subtle) px-1.5 py-0.5 font-[inherit] text-xs text-(--ui-fg-muted)">
                    {row.item.shortcut}
                  </kbd>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * CommandPalette: a search box on top of the page that finds a command or a
 * place as you type, and runs it with Enter. `className` lands on the box.
 *
 * items: [{ label, group, icon, shortcut, keywords, disabled, onSelect }].
 * Typing keeps the commands where every word is found in the label, the group
 * or the `keywords` (so "billing" can find "Invoices"); better matches come
 * first inside their group. `shortcut` is only a hint shown at the end of the
 * row (the palette does not bind it). Arrow Up / Down, Home and End move,
 * Enter or a click runs the command (its own `onSelect`, then `onSelect(item)`
 * of the palette) and the palette closes; Escape closes it. Disabled commands
 * are shown dimmed and skipped.
 *
 * It opens with `shortcut` (Cmd or Ctrl + K by default; pass `false` to turn
 * it off, or another such as "mod+shift+p") from anywhere on the page. Control
 * it with `open` + `onOpenChange`, or let it open itself and call nothing. The
 * box is a Dialog placed near the top, so it traps the focus and restores it
 * on close.
 *
 * State attributes: data-active and data-disabled on a row.
 */
const CommandPalette = /* @__PURE__ */ forwardRef(function CommandPalette(
  {
    items = [],
    open,
    defaultOpen = false,
    onOpenChange,
    shortcut = "mod+k",
    placeholder,
    emptyText,
    label,
    onSelect,
    className = "",
    ...props
  },
  ref,
) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const latest = useRef({});
  latest.current = { isOpen, setOpen };
  const t = useLabels(
    "CommandPalette",
    {
      placeholder: "Type a command or search…",
      emptyText: "No results",
      label: "Command palette",
    },
    { placeholder, emptyText, label },
  );

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e) => {
      if (!matchShortcut(e, shortcut)) return;
      e.preventDefault();
      latest.current.setOpen(!latest.current.isOpen);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  function pick(item) {
    setOpen(false);
    item.onSelect?.(item);
    onSelect?.(item);
  }

  return (
    <Dialog
      ref={ref}
      open={isOpen}
      onOpenChange={setOpen}
      placement="top"
      showClose={false}
      aria-label={t.label}
      className={cn("max-w-xl", className)}
      {...props}
    >
      <Palette
        items={items}
        placeholder={t.placeholder}
        emptyText={t.emptyText}
        label={t.label}
        onPick={pick}
      />
    </Dialog>
  );
});

export default CommandPalette;
