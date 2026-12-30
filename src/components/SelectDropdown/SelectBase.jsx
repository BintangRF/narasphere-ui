import {
  Fragment,
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import {
  useClickOutside,
  useControllableState,
  useDebouncedCallback,
  useMergedRef,
  usePlacement,
} from "../../lib/hooks";
import {
  CheckIcon,
  ChevronDownIcon,
  SpinnerIcon,
  XIcon,
} from "../../lib/icons";
import {
  bareInputClass,
  chipClass,
  controlHeight,
  controlSize,
  frameClass,
  iconButtonClass,
  padL,
  popoverClass,
} from "../../lib/styles";
import { useLabels } from "../../lib/labels";

const defaultFilter = (option, query) =>
  String(option.label).toLowerCase().includes(query.trim().toLowerCase());

const DEFAULT_LABELS = {
  placeholder: "Select…",
  emptyMessage: "No options found",
  loadingMessage: "Loading…",
  removeLabel: (label) => `Remove ${label}`,
  clearLabel: "Clear selection",
};

const labelText = (o) =>
  typeof o?.label === "string" ? o.label : String(o?.value ?? "");

/** Keep options of the same group together (in order of first appearance), so each header shows once. */
function groupTogether(options) {
  if (!options.some((o) => o.group)) return options;
  const groups = new Map();
  for (const o of options) {
    const key = o.group ?? "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(o);
  }
  return [...groups.values()].flat();
}

/**
 * Shared engine for SelectDropdown, SearchSelect and MultiSelect.
 * Implements the WAI-ARIA combobox + listbox pattern from scratch.
 *
 * options: [{ value, label, description?, icon?, group?, disabled? }]
 *
 * State attributes: `data-open` (frame, control,
 * chevron), `data-invalid` / `data-disabled` (root, frame, control),
 * `data-selected` / `data-active` / `data-disabled` (option), `data-checked`
 * (box), `data-loading` (empty).
 */
const SelectBase = /* @__PURE__ */ forwardRef(function SelectBase(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    disabled,
    readOnly,
    id,
    className,
    wrapperClassName,

    options = [],
    value,
    defaultValue,
    onChange,
    onBlur,
    name,
    placeholder: placeholderProp,
    removeLabel: removeLabelProp,
    clearLabel: clearLabelProp,
    searchable = false,
    multiple = false,
    clearable = false,
    loading = false,
    onSearch,
    searchDebounce = 300,
    filterOption = defaultFilter,
    emptyMessage: emptyMessageProp,
    loadingMessage: loadingMessageProp,
    maxSelected,
    closeOnSelect,
    // Any CSS length. Shrinks on short screens (e.g. phones in landscape).
    maxHeight = "min(16.25rem, 45vh)",
    onKeyDown,
    color,
    ...rest
  },
  ref,
) {
  // One name for the three of them: SelectDropdown, SearchSelect, MultiSelect.
  const { placeholder, emptyMessage, loadingMessage, removeLabel, clearLabel } =
    useLabels("SelectDropdown", DEFAULT_LABELS, {
      placeholder: placeholderProp,
      emptyMessage: emptyMessageProp,
      loadingMessage: loadingMessageProp,
      removeLabel: removeLabelProp,
      clearLabel: clearLabelProp,
    });
  const { fieldId, labelId, descId } = useFieldIds(id, hint, error);
  const listId = `${fieldId}-listbox`;
  const rootRef = useRef(null);
  const controlRef = useRef(null);
  const listRef = useRef(null);
  const mergedRef = useMergedRef(ref, controlRef);

  const [selected, setSelected] = useControllableState({
    value,
    defaultValue: defaultValue ?? (multiple ? [] : null),
    onChange,
  });
  const selectedValues = multiple
    ? Array.isArray(selected)
      ? selected
      : []
    : selected == null
      ? []
      : [selected];
  const isSelected = (v) => selectedValues.includes(v);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const placement = usePlacement(rootRef, listRef, open);
  const listMaxHeight =
    typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight;

  // Remember every option seen, so labels of selected values survive async filtering.
  const known = useRef(new Map());
  for (const o of options) known.current.set(o.value, o);
  const optionFor = (v) => known.current.get(v);

  const remote = typeof onSearch === "function";
  const debouncedSearch = useDebouncedCallback(onSearch, searchDebounce);
  const items = useMemo(
    () =>
      groupTogether(
        !searchable || remote || !query
          ? options
          : options.filter((o) => filterOption(o, query)),
      ),
    [options, query, searchable, remote, filterOption],
  );

  const shouldClose = closeOnSelect ?? !multiple;
  const limitReached =
    multiple && maxSelected != null && selectedValues.length >= maxSelected;
  const isOptionDisabled = (o) =>
    Boolean(o.disabled) || (limitReached && !isSelected(o.value));
  const locked = disabled || readOnly;

  function findEnabled(start, dir) {
    const n = items.length;
    for (let step = 0; step < n; step++) {
      const idx = (((start + dir * step) % n) + n) % n;
      if (!isOptionDisabled(items[idx])) return idx;
    }
    return -1;
  }

  function updateQuery(q) {
    setQuery(q);
    if (remote) debouncedSearch(q);
  }

  function openMenu() {
    if (locked) return;
    setOpen(true);
    const sel = items.findIndex((o) => isSelected(o.value));
    setActiveIndex(sel >= 0 ? sel : findEnabled(0, 1));
  }

  function closeMenu() {
    setOpen(false);
    setActiveIndex(-1);
    if (query) updateQuery("");
  }

  function selectOption(o) {
    if (!o || isOptionDisabled(o)) return;
    if (multiple) {
      setSelected(
        isSelected(o.value)
          ? selectedValues.filter((v) => v !== o.value)
          : [...selectedValues, o.value],
      );
      if (query) updateQuery("");
      if (shouldClose) closeMenu();
    } else {
      setSelected(o.value);
      closeMenu();
    }
  }

  function removeValue(v) {
    setSelected(multiple ? selectedValues.filter((x) => x !== v) : null);
  }

  function clearAll() {
    setSelected(multiple ? [] : null);
    controlRef.current?.focus();
  }

  function move(delta) {
    if (!items.length) return;
    setActiveIndex((current) =>
      current < 0
        ? findEnabled(delta > 0 ? 0 : items.length - 1, delta)
        : findEnabled(current + delta, delta),
    );
  }

  // Typeahead for the non-searchable variant.
  const typeahead = useRef({ text: "", timer: null });
  function handleTypeahead(char) {
    const t = typeahead.current;
    clearTimeout(t.timer);
    t.text += char.toLowerCase();
    t.timer = setTimeout(() => (t.text = ""), 500);
    const start =
      activeIndex >= 0 ? activeIndex + (t.text.length === 1 ? 1 : 0) : 0;
    for (let i = 0; i < items.length; i++) {
      const idx = (start + i) % items.length;
      const o = items[idx];
      if (
        !isOptionDisabled(o) &&
        labelText(o).toLowerCase().startsWith(t.text)
      ) {
        if (!open) setOpen(true);
        setActiveIndex(idx);
        return;
      }
    }
  }

  function handleKeyDown(e) {
    onKeyDown?.(e);
    // Keys pressed while an IME is composing (Japanese, Chinese…) belong to the IME.
    if (
      locked ||
      e.defaultPrevented ||
      e.nativeEvent.isComposing ||
      e.keyCode === 229
    )
      return;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        open ? move(1) : openMenu();
        break;
      case "ArrowUp":
        e.preventDefault();
        open ? move(-1) : openMenu();
        break;
      case "Home":
      case "End":
        if (open && !searchable) {
          e.preventDefault();
          setActiveIndex(
            e.key === "Home"
              ? findEnabled(0, 1)
              : findEnabled(items.length - 1, -1),
          );
        }
        break;
      case "Enter":
        if (open) {
          // Never submit the surrounding form while the list is open.
          e.preventDefault();
          if (activeIndex >= 0) selectOption(items[activeIndex]);
        } else {
          e.preventDefault();
          openMenu();
        }
        break;
      case " ":
        if (!searchable) {
          e.preventDefault();
          open && activeIndex >= 0
            ? selectOption(items[activeIndex])
            : openMenu();
        }
        break;
      case "Escape":
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          closeMenu();
        }
        break;
      case "Tab":
        if (open) closeMenu();
        break;
      case "Backspace":
        if (multiple && searchable && !query && selectedValues.length) {
          removeValue(selectedValues[selectedValues.length - 1]);
        }
        break;
      default:
        if (
          !searchable &&
          e.key.length === 1 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey
        ) {
          handleTypeahead(e.key);
        }
    }
  }

  // Re-highlight the first match whenever the filtered list changes.
  useEffect(() => {
    if (open && searchable) setActiveIndex(findEnabled(0, 1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, items.length]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  useClickOutside(rootRef, closeMenu, open);

  function handleBlur(e) {
    if (rootRef.current?.contains(e.relatedTarget)) return;
    closeMenu();
    onBlur?.(e);
  }

  function handleFrameMouseDown(e) {
    if (locked || e.target.closest("[data-ns-keep]")) return;
    if (searchable && e.target === controlRef.current) {
      if (!open) openMenu();
      return;
    }
    e.preventDefault();
    controlRef.current?.focus();
    open ? closeMenu() : openMenu();
  }

  const activeId =
    open && activeIndex >= 0 ? `${fieldId}-opt-${activeIndex}` : undefined;
  const comboProps = {
    role: "combobox",
    "aria-haspopup": "listbox",
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": activeId,
    ...controlA11y({ descId, error, required }),
    onKeyDown: handleKeyDown,
  };

  const singleOption =
    !multiple && selected != null
      ? (optionFor(selected) ?? { value: selected, label: String(selected) })
      : null;
  const hasValue = selectedValues.length > 0;

  const chips =
    multiple &&
    selectedValues.map((v) => {
      const o = optionFor(v) ?? { value: v, label: String(v) };
      return (
        <span key={String(v)} className={chipClass}>
          <span className="truncate">{o.label}</span>
          {!locked && (
            <button
              type="button"
              data-ns-keep
              tabIndex={-1}
              aria-label={removeLabel(labelText(o))}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => removeValue(v)}
              className={iconButtonClass}
            >
              <XIcon className="size-3" />
            </button>
          )}
        </span>
      );
    });

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      labelId={labelId}
      htmlFor={searchable ? fieldId : undefined}
      onLabelClick={searchable ? undefined : () => controlRef.current?.focus()}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <div ref={rootRef} className="relative" onBlur={handleBlur}>
        <div
          onMouseDown={handleFrameMouseDown}
          data-open={open ? "" : undefined}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            frameClass({ error, disabled }),
            multiple ? controlSize : controlHeight,
            padL,
            "gap-2 pr-2",
            multiple && "py-1",
            !locked && "cursor-pointer",
            className,
          )}
        >
          <div
            className={cn(
              "flex min-w-0 flex-1 items-center gap-1 self-stretch",
              multiple && "flex-wrap",
            )}
          >
            {searchable ? (
              <>
                {chips}
                <div className="relative flex min-w-16 flex-1 items-center self-stretch">
                  {singleOption && !query && (
                    <span
                      className={cn(
                        "pointer-events-none absolute inset-0 flex items-center truncate",
                        open ? "text-(--ui-fg-subtle)" : "text-(--ui-fg)",
                      )}
                    >
                      <span className="truncate">{singleOption.label}</span>
                    </span>
                  )}
                  <input
                    {...rest}
                    ref={mergedRef}
                    id={fieldId}
                    type="text"
                    autoComplete="off"
                    aria-autocomplete="list"
                    disabled={disabled}
                    readOnly={readOnly}
                    value={query}
                    placeholder={hasValue ? "" : placeholder}
                    onChange={(e) => {
                      updateQuery(e.target.value);
                      if (!open) setOpen(true);
                    }}
                    {...comboProps}
                    data-open={open ? "" : undefined}
                    data-invalid={error ? "" : undefined}
                    data-disabled={disabled ? "" : undefined}
                    className={cn(
                      bareInputClass,
                      "w-full px-0",
                      multiple && "min-h-6",
                    )}
                  />
                </div>
              </>
            ) : (
              <div
                {...rest}
                ref={mergedRef}
                id={fieldId}
                tabIndex={disabled ? -1 : 0}
                aria-labelledby={label ? labelId : undefined}
                aria-disabled={disabled || undefined}
                {...comboProps}
                data-open={open ? "" : undefined}
                data-invalid={error ? "" : undefined}
                data-disabled={disabled ? "" : undefined}
                className="flex min-h-6 min-w-0 flex-1 flex-wrap items-center gap-1 self-stretch outline-hidden"
              >
                {multiple && hasValue ? (
                  chips
                ) : singleOption ? (
                  <span className="flex min-w-0 items-center gap-2 text-(--ui-fg)">
                    {singleOption.icon && (
                      <span className="flex shrink-0 text-(--ui-fg-muted)">
                        {singleOption.icon}
                      </span>
                    )}
                    <span className="truncate">{singleOption.label}</span>
                  </span>
                ) : (
                  <span className="truncate text-(--ui-fg-subtle)">
                    {placeholder}
                  </span>
                )}
              </div>
            )}
          </div>

          <span className="flex shrink-0 items-center gap-1 self-center">
            {loading && (
              <SpinnerIcon className="max-sm:size-3.5 text-(--ui-fg-subtle) sm:size-4" />
            )}
            {clearable && hasValue && !locked && (
              <button
                type="button"
                data-ns-keep
                tabIndex={-1}
                aria-label={clearLabel}
                onMouseDown={(e) => e.preventDefault()}
                onClick={clearAll}
                className={iconButtonClass}
              >
                <XIcon />
              </button>
            )}
            <ChevronDownIcon
              data-open={open ? "" : undefined}
              className={cn(
                "max-sm:size-3.5 text-(--ui-fg-subtle) transition-transform sm:size-4",
                open && "rotate-180",
              )}
            />
          </span>
        </div>

        {open && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={label ? labelId : undefined}
            aria-multiselectable={multiple || undefined}
            onMouseDown={(e) => e.preventDefault()}
            data-max-height={listMaxHeight}
            data-stretch=""
            style={{ maxHeight: placement.maxHeight ?? listMaxHeight }}
            className={cn(
              popoverClass({ side: placement.side }),
              "ui-scroll right-0 list-none overflow-y-auto p-1",
            )}
          >
            {items.length === 0 ? (
              <li
                data-loading={loading ? "" : undefined}
                className="px-3 py-2 max-sm:text-xs text-(--ui-fg-muted) sm:text-sm"
              >
                {loading ? loadingMessage : emptyMessage}
              </li>
            ) : (
              items.map((o, i) => {
                const sel = isSelected(o.value);
                const dis = isOptionDisabled(o);
                const showGroup = o.group && o.group !== items[i - 1]?.group;
                return (
                  <Fragment key={String(o.value)}>
                    {showGroup && (
                      <li
                        role="presentation"
                        className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-(--ui-fg-muted) uppercase"
                      >
                        {o.group}
                      </li>
                    )}
                    <li
                      id={`${fieldId}-opt-${i}`}
                      role="option"
                      data-index={i}
                      aria-selected={sel}
                      aria-disabled={dis || undefined}
                      onMouseMove={() =>
                        !dis && activeIndex !== i && setActiveIndex(i)
                      }
                      onClick={() => selectOption(o)}
                      data-selected={sel ? "" : undefined}
                      data-active={i === activeIndex ? "" : undefined}
                      data-disabled={dis ? "" : undefined}
                      className={cn(
                        "flex cursor-pointer items-center gap-2.5 rounded-[0.3125rem] px-3 py-2 max-sm:text-xs text-(--ui-fg) select-none sm:text-sm",
                        i === activeIndex && "bg-(--ui-bg-subtle)",
                        dis && "cursor-not-allowed opacity-50",
                      )}
                    >
                      {multiple && (
                        <span
                          aria-hidden="true"
                          data-checked={sel ? "" : undefined}
                          className={cn(
                            "box-border flex max-sm:size-3.5 shrink-0 items-center justify-center rounded-[0.25rem] border border-solid sm:size-4",
                            sel
                              ? "border-(--ui-primary) bg-(--ui-primary) text-(--ui-primary-fg)"
                              : "border-(--ui-border) bg-(--ui-bg)",
                          )}
                        >
                          {sel && (
                            <CheckIcon strokeWidth={3} className="size-3" />
                          )}
                        </span>
                      )}
                      {o.icon && (
                        <span className="flex shrink-0 text-(--ui-fg-muted)">
                          {o.icon}
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate">{o.label}</span>
                        {o.description && (
                          <span className="block truncate text-xs text-(--ui-fg-muted)">
                            {o.description}
                          </span>
                        )}
                      </span>
                      {!multiple && sel && (
                        <CheckIcon className="max-sm:size-3.5 shrink-0 text-(--ui-primary) sm:size-4" />
                      )}
                    </li>
                  </Fragment>
                );
              })
            )}
          </ul>
        )}

        {name &&
          (multiple ? (
            selectedValues.map((v) => (
              <input key={String(v)} type="hidden" name={name} value={v} />
            ))
          ) : (
            <input type="hidden" name={name} value={selected ?? ""} />
          ))}
      </div>
    </Field>
  );
});

export default SelectBase;
