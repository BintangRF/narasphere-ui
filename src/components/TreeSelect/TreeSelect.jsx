import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import TreeView from "../TreeView";
import { cn } from "../../lib/cn";
import {
  useClickOutside,
  useControllableState,
  useMergedRef,
  usePlacement,
} from "../../lib/hooks";
import { ChevronDownIcon, XIcon } from "../../lib/icons";
import {
  controlHeight,
  frameClass,
  iconButtonClass,
  padL,
  popoverClass,
} from "../../lib/styles";
import { ancestorIds, findNode, labelOf, pathTo } from "./path";
import { useLabels } from "../../lib/labels";

/**
 * TreeSelect: a field that picks one node of a tree (an account, a category, a
 * department) in a panel that opens under it. It is the TreeView inside a
 * dropdown, and it looks like the other fields (label, hint, error).
 * `className` lands on the field's frame; `wrapperClassName` on the whole
 * field.
 *
 * `items` is the tree, as in TreeView: [{ id, label, icon, disabled, children }].
 * `value` / `defaultValue` is the id of the chosen node; `onChange(id, node)`
 * is called with the id and the node (both null when cleared). A branch opens
 * and closes when you click it. By default a branch can be chosen too;
 * `onlyLeaves` makes only the nodes at the end of a branch choosable, for a
 * chart of accounts where you post to the last level.
 *
 * The panel opens with the chosen node's branch already open and the focus on
 * the tree: the arrow keys move, Enter or Space chooses, Escape closes and
 * gives the focus back. `showPath` writes the whole way in the field
 * ("Assets / Cash / Bank") instead of the last name.
 *
 * State attributes: data-open, data-invalid, data-disabled on the frame.
 */
const TreeSelect = /* @__PURE__ */ forwardRef(function TreeSelect(
  {
    items = [],
    value,
    defaultValue = null,
    onChange,
    label,
    hint,
    error,
    required,
    labelAside,
    disabled,
    readOnly,
    id,
    name,
    placeholder: placeholderProp,
    clearLabel: clearLabelProp,
    onlyLeaves = false,
    clearable = false,
    showPath = false,
    pathSeparator = " / ",
    emptyMessage: emptyMessageProp,
    // Any CSS length. Shrinks on short screens.
    maxHeight = "min(20rem, 50vh)",
    className,
    wrapperClassName,
    color,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const { placeholder, emptyMessage, clearLabel } = useLabels(
    "TreeSelect",
    {
      placeholder: "Select…",
      emptyMessage: "Nothing to choose",
      clearLabel: "Clear selection",
    },
    {
      placeholder: placeholderProp,
      emptyMessage: emptyMessageProp,
      clearLabel: clearLabelProp,
    },
  );
  const panelId = `${fieldId}-tree`;
  const rootRef = useRef(null);
  const controlRef = useRef(null);
  const panelRef = useRef(null);
  const mergedRef = useMergedRef(ref, controlRef);
  const [open, setOpen] = useState(false);
  const locked = disabled || readOnly;

  const [selected, setSelected] = useControllableState({
    value,
    defaultValue,
    onChange: (next) =>
      onChange?.(next ?? null, next == null ? null : findNode(items, next)),
  });
  const path = useMemo(() => pathTo(items, selected), [items, selected]);
  const node = path?.at(-1) ?? null;
  const text = node
    ? showPath
      ? path.map(labelOf).join(pathSeparator)
      : labelOf(node)
    : "";

  const placement = usePlacement(rootRef, panelRef, open);

  const close = (focus) => {
    setOpen(false);
    if (focus) controlRef.current?.focus();
  };
  useClickOutside(rootRef, () => close(false), open);

  // The focus goes into the tree as the panel opens: on the chosen node, or
  // the first one (the tree has one Tab stop).
  useEffect(() => {
    if (!open) return;
    panelRef.current
      ?.querySelector("[role=treeitem][tabindex='0']")
      ?.focus({ preventScroll: true });
  }, [open]);

  const isEmpty = !items.some((n) => n && n.id !== undefined);

  function handleKeyDown(e) {
    onKeyDown?.(e);
    if (e.defaultPrevented || locked) return;
    if (!open && ["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      setOpen(true);
    }
  }

  // Escape works from the field and from inside the tree.
  function handleRootKeyDown(e) {
    if (open && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      // Only this panel, not a Dialog around it.
      e.stopPropagation();
      close(true);
    }
  }

  function handleBlur(e) {
    if (rootRef.current?.contains(e.relatedTarget)) return;
    // Focus left for something outside the field (not just for the window).
    if (e.relatedTarget || !document.hasFocus()) close(false);
    onBlur?.(e);
  }

  function choose(nextId, nextNode) {
    if (nextId == null || !nextNode) return;
    const branch = Array.isArray(nextNode.children) && nextNode.children.length;
    // A branch only opens and closes (the tree does that), when only the
    // last level may be chosen.
    if (onlyLeaves && branch) return;
    setSelected(nextId);
    close(true);
  }

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      labelId={labelId}
      onLabelClick={() => controlRef.current?.focus()}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div
        ref={rootRef}
        className="relative"
        onKeyDown={handleRootKeyDown}
        onBlur={handleBlur}
      >
        <div
          onMouseDown={(e) => {
            if (locked || e.target.closest("[data-ns-keep]")) return;
            e.preventDefault();
            controlRef.current?.focus();
            setOpen((o) => !o);
          }}
          data-open={open ? "" : undefined}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            frameClass({ error, disabled }),
            controlHeight,
            padL,
            "gap-2 pr-2",
            !locked && "cursor-pointer",
            className,
          )}
        >
          <div
            {...rest}
            ref={mergedRef}
            id={fieldId}
            role="combobox"
            tabIndex={disabled ? -1 : 0}
            aria-haspopup="tree"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            aria-labelledby={label ? labelId : undefined}
            aria-disabled={disabled || undefined}
            {...controlA11y({ descId, error, required })}
            onKeyDown={handleKeyDown}
            className="flex min-h-6 min-w-0 flex-1 items-center self-stretch outline-hidden"
          >
            {node ? (
              <span className="truncate text-(--ui-fg)">{text}</span>
            ) : (
              <span className="truncate text-(--ui-fg-subtle)">
                {placeholder}
              </span>
            )}
          </div>
          <span className="flex shrink-0 items-center gap-1 self-center">
            {clearable && node && !locked && (
              <button
                type="button"
                data-ns-keep
                tabIndex={-1}
                aria-label={clearLabel}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setSelected(null);
                  controlRef.current?.focus();
                }}
                className={iconButtonClass}
              >
                <XIcon />
              </button>
            )}
            <ChevronDownIcon
              className={cn(
                "max-sm:size-3.5 text-(--ui-fg-subtle) transition-transform sm:size-4",
                open && "rotate-180",
              )}
            />
          </span>
        </div>

        {open && (
          <div
            ref={panelRef}
            id={panelId}
            data-max-height={maxHeight}
            data-stretch=""
            style={{ maxHeight: placement.maxHeight ?? maxHeight }}
            className={cn(
              popoverClass({ side: placement.side }),
              "ui-scroll right-0 overflow-y-auto p-1",
            )}
          >
            {isEmpty ? (
              <p className="m-0 px-3 py-2 max-sm:text-xs text-(--ui-fg-muted) sm:text-sm">
                {emptyMessage}
              </p>
            ) : (
              <TreeView
                items={items}
                label={label}
                selected={selected}
                onSelectedChange={choose}
                defaultExpanded={ancestorIds(items, selected)}
              />
            )}
          </div>
        )}

        {name && <input type="hidden" name={name} value={selected ?? ""} />}
      </div>
    </Field>
  );
});

export default TreeSelect;
