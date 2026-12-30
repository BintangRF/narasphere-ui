import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { useMergedRef } from "../../lib/hooks";
import { CheckIcon, PencilIcon, XIcon } from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import { useLabels } from "../../lib/labels";

const DEFAULT_LABELS = {
  placeholder: "Click to edit",
  saveError: "Could not save. Try again.",
  requiredError: "This field is required.",
  saveLabel: "Save",
  cancelLabel: "Cancel",
  editLabel: (label, value) => `${label}: ${value}. Edit`,
};

/**
 * InlineEdit: text you click to edit where it is. Enter saves, Escape puts the
 * old text back, and leaving the field saves too (`saveOnBlur={false}` to
 * stop that). Without a value it shows `placeholder`, so there is always
 * something to click.
 *
 * It is a field, so `value` / `defaultValue` / `onChange` work as everywhere.
 * `onChange(next)` is called when it saves: return a promise to wait for a
 * server, and throw to refuse: the field stays open and shows the message
 * under it. `validate(next)` returns a message to refuse before that (or
 * nothing). `required` refuses an empty text.
 *
 * `label` names the field for screen readers and is needed ("Order name").
 * `multiline` makes a textarea (Enter adds a line, Ctrl or Cmd with Enter
 * saves). `format(value)` writes the value for the eyes (a price) while the
 * field keeps the raw one. `type` is any text-like input type. `showActions`
 * adds Save and Cancel buttons, for a touch screen that has no Escape.
 *
 * `className` lands on the text you see and on the field it turns into;
 * `wrapperClassName` on the root. State attributes (on root): data-editing,
 * data-disabled, data-invalid.
 */
const InlineEdit = /* @__PURE__ */ forwardRef(function InlineEdit(
  {
    value,
    defaultValue = "",
    onChange,
    label,
    placeholder,
    multiline = false,
    type = "text",
    disabled = false,
    required = false,
    validate,
    format,
    saveOnBlur = true,
    showActions = false,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref,
) {
  const t = useLabels("InlineEdit", DEFAULT_LABELS, { placeholder });
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = String((controlled ? value : inner) ?? "");

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rootRef = useRef(null);
  const fieldRef = useRef(null);
  const readRef = useRef(null);
  const giveFocusBack = useRef(false);
  const busyRef = useRef(false);
  const errorId = useId();
  const mergedRef = useMergedRef(ref, rootRef);

  // The field takes focus (and selects the text) as it opens; the text takes it
  // back when Enter or Escape closed the field.
  useEffect(() => {
    if (editing) {
      fieldRef.current?.focus();
      fieldRef.current?.select?.();
    } else if (giveFocusBack.current) {
      giveFocusBack.current = false;
      readRef.current?.focus();
    }
  }, [editing]);

  const open = () => {
    if (disabled) return;
    setDraft(current);
    setError("");
    setEditing(true);
  };

  const close = (focus) => {
    giveFocusBack.current = focus;
    setEditing(false);
    setError("");
  };

  async function save(focus) {
    if (busyRef.current) return;
    const next = draft;
    if (required && next.trim() === "") {
      setError(t.requiredError);
      return;
    }
    const refused = validate?.(next);
    if (typeof refused === "string" && refused) {
      setError(refused);
      return;
    }
    if (next === current) {
      close(focus);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      await onChange?.(next);
      if (!controlled) setInner(next);
      close(focus);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : t.saveError);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      // Not the Dialog's Escape: this one only closes the field.
      e.stopPropagation();
      e.preventDefault();
      close(true);
    } else if (e.key === "Enter") {
      if (multiline && !(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      save(true);
    }
  };

  const onBlur = (e) => {
    // A move to the buttons next to it is not leaving.
    if (rootRef.current?.contains(e.relatedTarget)) return;
    if (!saveOnBlur) return;
    if (busyRef.current) return;
    save(false);
  };

  const shownText = format ? format(current) : current;
  const hasText = current !== "";
  // What the button says to a screen reader: the words you see.
  const spoken =
    hasText && typeof shownText !== "string" && typeof shownText !== "number"
      ? current
      : hasText
        ? shownText
        : t.placeholder;
  const readOnly = busy;

  const fieldClass = cn(
    "m-0 box-border w-full rounded-[0.5rem] border border-solid bg-(--ui-bg) px-2 py-1 font-[inherit] text-(--ui-fg) outline-hidden field-sizing-content max-sm:min-w-24 max-sm:text-xs sm:min-w-32 sm:text-sm",
    "focus-visible:outline-2 focus-visible:outline-(--ui-primary) read-only:opacity-70",
    error ? "border-(--ui-danger)" : "border-(--ui-border)",
    className,
  );

  return (
    <span
      ref={mergedRef}
      data-editing={editing ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-invalid={error ? "" : undefined}
      className={cn("inline-flex max-w-full flex-col gap-1", wrapperClassName)}
      {...props}
    >
      {editing ? (
        <span className="flex items-start gap-1">
          {multiline ? (
            <textarea
              ref={fieldRef}
              rows={3}
              value={draft}
              readOnly={readOnly}
              aria-label={label}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={onBlur}
              className={fieldClass}
            />
          ) : (
            <input
              ref={fieldRef}
              type={type}
              value={draft}
              readOnly={readOnly}
              aria-label={label}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              onBlur={onBlur}
              className={fieldClass}
            />
          )}
          {showActions && (
            <>
              <button
                type="button"
                aria-label={t.saveLabel}
                disabled={busy}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => save(true)}
                className={cn(iconButtonClass, "mt-1.5")}
              >
                <CheckIcon />
              </button>
              <button
                type="button"
                aria-label={t.cancelLabel}
                disabled={busy}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => close(true)}
                className={cn(iconButtonClass, "mt-1.5")}
              >
                <XIcon />
              </button>
            </>
          )}
        </span>
      ) : (
        <button
          ref={readRef}
          type="button"
          disabled={disabled}
          aria-label={label ? t.editLabel(label, spoken) : undefined}
          onClick={open}
          className={cn(
            "group m-0 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-[0.5rem] border border-transparent border-solid bg-transparent px-2 py-1 text-left font-[inherit] wrap-anywhere text-(--ui-fg) transition-colors outline-hidden hover:border-(--ui-border) hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-default disabled:hover:border-transparent disabled:hover:bg-transparent max-sm:text-xs sm:text-sm",
            !hasText && "text-(--ui-fg-subtle)",
            multiline && "whitespace-pre-wrap",
            className,
          )}
        >
          <span>{hasText ? shownText : t.placeholder}</span>
          {!disabled && (
            <PencilIcon className="size-3.5 shrink-0 text-(--ui-fg-subtle) opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
          )}
        </button>
      )}
      {error && (
        <span
          id={errorId}
          role="alert"
          className="px-2 text-xs text-(--ui-danger)"
        >
          {error}
        </span>
      )}
    </span>
  );
});

export default InlineEdit;
