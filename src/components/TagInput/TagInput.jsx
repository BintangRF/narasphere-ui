import { forwardRef, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState, useMergedRef } from "../../lib/hooks";
import { XIcon } from "../../lib/icons";
import {
  bareInputClass,
  chipClass,
  controlSize,
  frameClass,
  iconButtonClass,
  padL,
} from "../../lib/styles";
import { useLabels } from "../../lib/labels";

/**
 * Free-form tags: type and press Enter (or comma) to add, Backspace to remove.
 * Pasting "a, b, c" adds three tags. Value is string[].
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: data-invalid and
 * data-disabled on root and frame (data-invalid also covers the built-in
 * validation message).
 */
const TagInput = /* @__PURE__ */ forwardRef(function TagInput(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    value,
    defaultValue = [],
    onChange,
    onBlur,
    name,
    placeholder,
    removeLabel,
    maxError,
    separators = ["Enter", ","],
    maxTags,
    allowDuplicates = false,
    addOnBlur = true,
    validate,
    disabled,
    id,
    className,
    wrapperClassName,

    onKeyDown,
    onPaste,
    color,
    ...rest
  },
  ref,
) {
  const { fieldId } = useFieldIds(id, hint, error);
  const t = useLabels(
    "TagInput",
    {
      placeholder: "Add a tag…",
      removeLabel: (tag) => `Remove ${tag}`,
      maxError: (max) => `Maximum ${max} tags`,
    },
    { placeholder, removeLabel, maxError },
  );
  const inputRef = useRef(null);
  const mergedRef = useMergedRef(ref, inputRef);
  const [tags, setTags] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const list = tags ?? [];
  const [text, setText] = useState("");
  const [localError, setLocalError] = useState("");

  /**
   * Add tags from `raw` parts. Parts that were rejected (invalid, over the
   * limit) stay in the text box so the user can fix them instead of retyping.
   */
  function addTags(raw) {
    const next = [...list];
    const kept = [];
    let message = "";
    for (const part of raw) {
      const tag = part.trim();
      if (!tag) continue;
      if (maxTags && next.length >= maxTags) {
        message = t.maxError(maxTags);
        kept.push(tag);
        continue;
      }
      if (
        !allowDuplicates &&
        next.some((t) => t.toLowerCase() === tag.toLowerCase())
      )
        continue;
      const result = validate?.(tag);
      if (typeof result === "string" || result === false) {
        if (typeof result === "string") message = result;
        kept.push(tag);
        continue;
      }
      next.push(tag);
    }
    if (next.length !== list.length) setTags(next);
    setLocalError(message);
    setText(kept.join(", "));
  }

  const commaSeparates = separators.includes(",");

  function handleKeyDown(e) {
    onKeyDown?.(e);
    // Keys pressed while an IME is composing (Japanese, Chinese…) belong to the IME.
    if (e.defaultPrevented || e.nativeEvent.isComposing || e.keyCode === 229)
      return;
    if (separators.includes(e.key) && text.trim()) {
      e.preventDefault();
      addTags([text]);
    } else if (e.key === "Backspace" && !text && list.length) {
      setTags(list.slice(0, -1));
    }
  }

  const message = error || localError;
  const descId = message || hint ? `${fieldId}-desc` : undefined;

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      htmlFor={fieldId}
      hint={hint}
      error={message}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}

      aside={maxTags ? `${list.length}/${maxTags}` : null}
    >
      <div
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            inputRef.current?.focus();
          }
        }}
        data-invalid={message ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          frameClass({ error: message, disabled }),
          controlSize,
          padL,
          "flex-wrap gap-1 py-1 pr-2",
          className,
        )}
      >
        {list.map((tag, i) => (
          <span key={`${tag}-${i}`} className={chipClass}>
            <span className="truncate">{tag}</span>
            {!disabled && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={t.removeLabel(tag)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  setTags(list.filter((_, j) => j !== i));
                  inputRef.current?.focus();
                }}
                className={iconButtonClass}
              >
                <XIcon className="size-3" />
              </button>
            )}
          </span>
        ))}
        <input
          {...rest}
          ref={mergedRef}
          id={fieldId}
          type="text"
          autoComplete="off"
          disabled={disabled}
          value={text}
          placeholder={list.length ? "" : t.placeholder}
          onChange={(e) => {
            const v = e.target.value;
            if (localError) setLocalError("");
            // Mobile keyboards often report the comma key as "Unidentified",
            // so keydown never sees it. Split on the typed comma here instead.
            if (
              commaSeparates &&
              v.includes(",") &&
              !e.nativeEvent.isComposing
            ) {
              const parts = v.split(",");
              const tail = parts.pop();
              addTags(parts);
              setText((prev) =>
                prev ? `${prev}, ${tail}`.replace(/^, |, $/g, "") : tail,
              );
              return;
            }
            setText(v);
          }}
          onKeyDown={handleKeyDown}
          onPaste={(e) => {
            onPaste?.(e);
            if (e.defaultPrevented) return;
            const pasted = e.clipboardData.getData("text");
            // Comma, new line or tab (cells copied from a spreadsheet).
            if (/[,\n\t]/.test(pasted)) {
              e.preventDefault();
              addTags(pasted.split(/[,\n\t]/));
            }
          }}
          onBlur={(e) => {
            if (addOnBlur && text.trim()) addTags([text]);
            onBlur?.(e);
          }}
          {...controlA11y({ descId, error: message, required })}
          className={cn(bareInputClass, "min-h-6 min-w-24 px-0")}
        />
      </div>
      {name &&
        list.map((t, i) => (
          <input key={`${t}-${i}`} type="hidden" name={name} value={t} />
        ))}
    </Field>
  );
});

export default TagInput;
