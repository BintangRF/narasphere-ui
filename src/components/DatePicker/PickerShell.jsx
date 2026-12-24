import { forwardRef, useEffect, useRef, useState } from "react";
import Field, { controlA11y, useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useClickOutside, useMergedRef, usePlacement } from "../../lib/hooks";
import { XIcon } from "../../lib/icons";
import {
  controlHeight,
  frameClass,
  iconButtonClass,
  padL,
  popoverClass,
} from "../../lib/styles";

/**
 * Right padding of the frame while the clear button shows. The
 * icon on the left sits padL from the edge; the button adds 0.125rem
 * of its own padding, so the × ends up the same distance from the right edge.
 * It is padding on the frame, not a margin on the button: iconButtonClass
 * already has m-0, which would win over an mr-* class.
 */
const clearInset = "pr-2.5";

/**
 * Trigger + popover shell shared by DatePicker, DateRangePicker and TimePicker.
 * `children(close)` renders the popover content.
 *
 * State attributes: `data-open`
 * (frame, control) while the popover is open, `data-invalid` and
 * `data-disabled` (root, frame, control), `data-placeholder` (value) while
 * nothing is picked.
 */
const PickerShell = /* @__PURE__ */ forwardRef(function PickerShell(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    disabled,
    id,
    className,
    wrapperClassName,

    icon,
    display,
    placeholder,
    clearable,
    onClear,
    onBlur,
    popoverLabel,
    hidden,
    onOpenChange,
    onClick,
    children,
    color,
    ...rest
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const [open, setOpen] = useState(false);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;
  useEffect(() => {
    onOpenChangeRef.current?.(open);
  }, [open]);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const mergedRef = useMergedRef(ref, triggerRef);
  const panelRef = useRef(null);
  const placement = usePlacement(rootRef, panelRef, open);

  function close(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }

  useClickOutside(rootRef, () => setOpen(false), open);
  const showClear = Boolean(clearable && display && !disabled);

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      htmlFor={fieldId}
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
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            close();
          }
        }}
        onBlur={(e) => {
          if (rootRef.current?.contains(e.relatedTarget)) return;
          setOpen(false);
          onBlur?.(e);
        }}
      >
        <div
          data-open={open ? "" : undefined}
          data-invalid={error ? "" : undefined}
          data-disabled={disabled ? "" : undefined}
          className={cn(
            frameClass({ error, disabled }),
            controlHeight,
            showClear && clearInset,
            className,
          )}
        >
          <button
            {...rest}
            ref={mergedRef}
            id={fieldId}
            type="button"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={(e) => {
              onClick?.(e);
              if (!e.defaultPrevented) setOpen((o) => !o);
            }}
            {...controlA11y({ descId, error, required })}
            data-open={open ? "" : undefined}
            data-invalid={error ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            className={cn(
              "m-0 flex min-w-0 flex-1 cursor-pointer items-center gap-2 self-stretch border-0 bg-transparent pr-2 text-left [font:inherit] outline-hidden disabled:cursor-not-allowed",
              padL,
            )}
          >
            <span className="flex shrink-0 text-(--ui-fg-subtle)">{icon}</span>
            <span
              data-placeholder={display ? undefined : ""}
              className={cn(
                "flex-1 truncate",
                display ? "text-(--ui-fg)" : "text-(--ui-fg-subtle)",
              )}
            >
              {display || placeholder}
            </span>
          </button>
          {showClear && (
            <button
              type="button"
              aria-label="Clear"
              onClick={() => {
                onClear?.();
                triggerRef.current?.focus();
              }}
              className={iconButtonClass}
            >
              <XIcon />
            </button>
          )}
        </div>

        {open && (
          <div
            ref={panelRef}
            role="dialog"
            aria-label={popoverLabel}
            style={{
              left: placement.offset ?? undefined,
              maxHeight: placement.maxHeight ?? undefined,
            }}
            // Never taller than the screen (phones in landscape, large text): scroll inside instead.
            className={cn(
              popoverClass(placement),
              "ui-scroll max-h-[calc(100vh-1rem)] overflow-auto p-3",
            )}
          >
            {children(close)}
          </div>
        )}
        {hidden}
      </div>
    </Field>
  );
});

export default PickerShell;
