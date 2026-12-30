import { forwardRef, useId, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { ChevronDownIcon } from "../../lib/icons";
import { linkRel } from "../Link/rel";
import {
  hasActive,
  isActive,
  isDecoration,
  isEntry,
  isGroup,
  openKeys,
} from "./nav";
import { useLabels } from "../../lib/labels";

const row =
  "m-0 box-border flex w-full cursor-pointer items-center gap-2 rounded-[0.5rem] border-0 px-3 py-2 text-left font-[inherit] max-sm:text-xs sm:text-sm font-medium no-underline outline-hidden transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary)";
const idle =
  "bg-transparent text-(--ui-fg-muted) hover:bg-(--ui-bg-subtle) hover:text-(--ui-fg)";
// A closed group with the current page inside it reads a little stronger.
const branch = "bg-transparent text-(--ui-fg) hover:bg-(--ui-bg-subtle)";
const current = "bg-(--ui-primary) text-(--ui-primary-fg)";
const off =
  "cursor-not-allowed bg-transparent text-(--ui-fg-muted) opacity-50 hover:bg-transparent hover:text-(--ui-fg-muted)";

/**
 * NavMenu: the vertical menu of an app (the links of a sidebar), with groups
 * that open and close. `className` lands on the <nav>; put it in your own
 * sidebar and give that the width.
 *
 * items: [{ label, href, icon, badge, active, disabled, onSelect, defaultOpen,
 * children }], plus { type: "label", label } for a heading and
 * { type: "separator" } for a line. An item with `href` is a link, with only
 * `onSelect` a button. An item with `children` is a group: a button that opens
 * and closes its list (it has no page of its own), nested to any depth.
 * `onSelect(item, event)` runs when a link or button item is chosen.
 *
 * `current` is the page the user is on: the item whose `href` is the same
 * (exactly) gets `aria-current="page"` and the filled look, and the groups
 * above it open. Pass `active` on an item to decide for yourself (for example
 * to keep "Orders" active on /orders/12). Groups open by themselves (when the
 * page changes to one inside them, or with `defaultOpen`) but never close by
 * themselves: what the user opened or closed stays that way.
 *
 * `label` is the accessible name of the navigation ("Main navigation" by
 * default; name each menu when a page has several). `badge` shows a small
 * value (a count) at the end of the row. It works with the Tab key like a
 * list of links; closed groups are hidden from the keyboard and from screen
 * readers.
 *
 * State attributes: data-active and data-disabled on an item, data-open on a
 * group.
 */
const NavMenu = /* @__PURE__ */ forwardRef(function NavMenu(
  {
    items = [],
    current: currentHref,
    label,
    onSelect,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const baseId = useId();
  const t = useLabels("NavMenu", { label: "Main navigation" }, { label });
  const keysToMap = (keys) => Object.fromEntries(keys.map((k) => [k, true]));
  const [open, setOpen] = useState(() =>
    keysToMap(openKeys(items, currentHref, true)),
  );
  // When the page changes, the groups that now hold it open (nothing closes by
  // itself). Adjusting state while rendering, so there is no frame with the
  // current page hidden.
  const [seen, setSeen] = useState(currentHref);
  if (seen !== currentHref) {
    setSeen(currentHref);
    const add = openKeys(items, currentHref);
    if (add.length) setOpen((o) => ({ ...o, ...keysToMap(add) }));
  }

  function renderList(list, path, nested) {
    return (
      <ul
        className={cn(
          "grid list-none gap-0.5",
          nested
            ? "mt-0.5 mr-0 mb-0 ml-4 border-l border-solid border-(--ui-border-subtle) py-0 pr-0 pl-2"
            : "m-0 p-0",
        )}
      >
        {list.map((entry, i) => renderEntry(entry, `${path}${i}`, i))}
      </ul>
    );
  }

  function renderEntry(entry, key, index) {
    if (isDecoration(entry)) {
      if (entry.type === "separator")
        return (
          <li
            key={key}
            role="separator"
            className="my-1 h-px list-none bg-(--ui-border-subtle)"
          />
        );
      return (
        <li
          key={key}
          role="presentation"
          className={cn(
            "list-none px-3 pb-1 max-sm:text-[0.6875rem] sm:text-xs font-medium tracking-wide text-(--ui-fg-muted) uppercase",
            index > 0 && "mt-2",
          )}
        >
          {entry.label}
        </li>
      );
    }
    if (!isEntry(entry)) return null;

    const content = (
      <>
        {entry.icon != null && (
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center max-sm:[&>svg]:size-4 sm:[&>svg]:size-[1.125rem]"
          >
            {entry.icon}
          </span>
        )}
        <span className="min-w-0 flex-1 wrap-anywhere">{entry.label}</span>
        {entry.badge != null && (
          <span className="shrink-0 rounded-full bg-(--ui-bg-muted) px-2 py-0.5 max-sm:text-[0.6875rem] sm:text-xs text-(--ui-fg)">
            {entry.badge}
          </span>
        )}
      </>
    );

    if (isGroup(entry)) {
      const isOpen = open[key] === true;
      const panelId = `${baseId}-${key}`;
      const inside = hasActive(entry, currentHref);
      return (
        <li
          key={key}
          data-open={isOpen ? "" : undefined}
          className="m-0 list-none"
        >
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            disabled={entry.disabled}
            data-disabled={entry.disabled ? "" : undefined}
            onClick={() => setOpen((o) => ({ ...o, [key]: !isOpen }))}
            className={cn(
              row,
              entry.disabled ? off : inside && !isOpen ? branch : idle,
            )}
          >
            {content}
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "max-sm:size-3.5 shrink-0 motion-safe:transition-transform sm:size-4",
                isOpen && "rotate-180",
              )}
            />
          </button>
          <div id={panelId} hidden={!isOpen}>
            {renderList(entry.children, `${key}.`, true)}
          </div>
        </li>
      );
    }

    const active = isActive(entry, currentHref);
    const disabled = Boolean(entry.disabled);
    const state = {
      "data-active": active ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
    };
    const look = cn(row, disabled ? off : active ? current : idle);
    const choose = (e) => {
      entry.onSelect?.(entry, e);
      onSelect?.(entry, e);
    };

    return (
      <li key={key} className="m-0 list-none">
        {entry.href != null || disabled ? (
          <a
            href={disabled ? undefined : entry.href}
            target={disabled ? undefined : entry.target}
            rel={disabled ? undefined : linkRel(entry.target, entry.rel)}
            aria-current={active ? "page" : undefined}
            aria-disabled={disabled ? "true" : undefined}
            onClick={disabled ? undefined : choose}
            {...state}
            className={look}
          >
            {content}
          </a>
        ) : (
          <button
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={choose}
            {...state}
            className={look}
          >
            {content}
          </button>
        )}
      </li>
    );
  }

  return (
    <nav
      ref={ref}
      aria-label={t.label}
      className={cn("min-w-0", className)}
      {...accent(color, style)}
      {...props}
    >
      {renderList(Array.isArray(items) ? items : [], "", false)}
    </nav>
  );
});

export default NavMenu;
