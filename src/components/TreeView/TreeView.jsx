import { forwardRef, useId, useMemo, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { ChevronRightIcon } from "../../lib/icons";
import { hasChildren, isNode, keyAction, visibleRows } from "./tree";

/**
 * TreeView: a list with levels that open and close (an account chart, an
 * organization, a category tree). `className` lands on the root <ul>.
 *
 * items: [{ id, label, icon, disabled, children }]. `id` (a string or number,
 * unique) is required; an entry without one is skipped. A node with `children`
 * is a parent: clicking it (or Enter or Space) selects it and opens or closes
 * it. A click on the arrow only opens or closes it.
 *
 * `selected` is the id of the selected node (or null); control it with
 * `selected` + `onSelectedChange(id, node)`, or uncontrolled with
 * `defaultSelected`. `expanded` is the array of open ids, with
 * `onExpandedChange(ids)` and `defaultExpanded`. Closed branches are not drawn.
 *
 * Keyboard (one Tab stop, the arrows move inside): Arrow Down / Up, Arrow Right
 * opens a closed parent and then goes into it, Arrow Left closes it and then
 * goes to the parent, Home and End, Enter or Space selects. Name the tree with
 * `label`.
 *
 * State attributes: data-selected, data-expanded and data-disabled on a node.
 */
const TreeView = /* @__PURE__ */ forwardRef(function TreeView(
  {
    items = [],
    selected,
    defaultSelected = null,
    onSelectedChange,
    expanded,
    defaultExpanded = [],
    onExpandedChange,
    label,
    className = "",
    color,
    style,
    onKeyDown,
    ...props
  },
  ref,
) {
  const rootId = useId();
  const baseId = (id) => `${rootId}-${String(id)}`;
  const [sel, setSel] = useControllableState({
    value: selected,
    defaultValue: defaultSelected,
    onChange: (id) =>
      onSelectedChange?.(id, rows.find((r) => r.id === id)?.node),
  });
  const [open, setOpen] = useControllableState({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const openSet = useMemo(
    () => new Set(Array.isArray(open) ? open : []),
    [open],
  );
  const rows = useMemo(() => visibleRows(items, openSet), [items, openSet]);
  const [focused, setFocused] = useState(null);

  // The one node the Tab key lands on: the last one focused, else the selected
  // one, else the first. A node that is gone or disabled falls back.
  const usable = (id) => rows.find((r) => r.id === id && !r.disabled)?.id;
  const tabId =
    usable(focused) ?? usable(sel) ?? rows.find((r) => !r.disabled)?.id;

  const toggle = (id, on) => {
    const set = new Set(openSet);
    if (on ?? !set.has(id)) set.add(id);
    else set.delete(id);
    setOpen([...set]);
  };

  function activate(row) {
    if (row.disabled) return;
    setFocused(row.id);
    setSel(row.id);
    if (row.hasChildren) toggle(row.id);
  }

  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const el = e.target.closest?.("[role=treeitem]");
    if (!el || e.target !== el) return;
    const index = rows.findIndex((r) => baseId(r.id) === el.id);
    if (index < 0) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate(rows[index]);
      return;
    }
    const action = keyAction(rows, index, e.key);
    if (!action) return;
    e.preventDefault();
    if (action.focus !== undefined) {
      const row = rows[action.focus];
      setFocused(row.id);
      document.getElementById(baseId(row.id))?.focus();
    } else if (action.expand !== undefined) toggle(action.expand, true);
    else toggle(action.collapse, false);
  }

  function renderNodes(nodes, level) {
    const list = nodes.filter(isNode);
    const root = level === 1;
    return (
      <ul
        role={root ? "tree" : "group"}
        aria-label={root ? label : undefined}
        className={cn(
          "grid list-none gap-0.5",
          root
            ? "m-0 p-0"
            : "mt-0.5 mr-0 mb-0 ml-3 border-0 border-l border-solid border-(--ui-border-subtle) py-0 pr-0 pl-2",
          root && className,
        )}
        {...(root
          ? { ref, onKeyDown: handleKeyDown, ...accent(color, style), ...props }
          : {})}
      >
        {list.map((node, i) => {
          const parent = hasChildren(node);
          const isOpen = parent && openSet.has(node.id);
          const isSel = sel === node.id;
          const disabled = Boolean(node.disabled);
          const row = { id: node.id, hasChildren: parent, disabled };
          return (
            <li
              key={String(node.id)}
              id={baseId(node.id)}
              role="treeitem"
              aria-level={level}
              aria-posinset={i + 1}
              aria-setsize={list.length}
              aria-expanded={parent ? isOpen : undefined}
              aria-selected={isSel}
              aria-disabled={disabled ? "true" : undefined}
              tabIndex={node.id === tabId ? 0 : -1}
              data-selected={isSel ? "" : undefined}
              data-expanded={isOpen ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
              onFocus={(e) =>
                e.target === e.currentTarget && setFocused(node.id)
              }
              className="group/node m-0 list-none outline-hidden"
            >
              <div
                onClick={() => activate(row)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-[0.5rem] px-2 py-1.5 max-sm:text-xs sm:text-sm group-focus-visible/node:outline-2 group-focus-visible/node:-outline-offset-2 group-focus-visible/node:outline-(--ui-primary)",
                  disabled
                    ? "cursor-not-allowed text-(--ui-fg-muted) opacity-50"
                    : isSel
                      ? "bg-(--ui-primary) text-(--ui-primary-fg)"
                      : "text-(--ui-fg) hover:bg-(--ui-bg-subtle)",
                )}
              >
                <span
                  aria-hidden="true"
                  onClick={(e) => {
                    if (!parent || disabled) return;
                    e.stopPropagation();
                    toggle(node.id);
                  }}
                  className="inline-flex size-4 shrink-0 items-center justify-center"
                >
                  {parent && (
                    <ChevronRightIcon
                      className={cn(
                        "size-3.5 motion-safe:transition-transform",
                        isOpen && "rotate-90",
                      )}
                    />
                  )}
                </span>
                {node.icon != null && (
                  <span
                    aria-hidden="true"
                    className="inline-flex shrink-0 items-center max-sm:[&>svg]:size-4 sm:[&>svg]:size-[1.125rem]"
                  >
                    {node.icon}
                  </span>
                )}
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {node.label}
                </span>
              </div>
              {isOpen && renderNodes(node.children, level + 1)}
            </li>
          );
        })}
      </ul>
    );
  }

  return renderNodes(Array.isArray(items) ? items : [], 1);
});

export default TreeView;
