import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { closeButtonClass } from "../../lib/styles";
import { statusClass, statusStyle, statusStyles } from "../../lib/status";
import { XIcon } from "../../lib/icons";
import { useLabels } from "../../lib/labels";

/**
 * Alert: a message box (info, success, warning, danger) that is part of the
 * page. It takes its own room, like any block, and stays until you stop
 * rendering it. For a message that hangs over the page, use `toast()`; for a
 * question that needs an answer, use Dialog.
 *
 * `className` lands on the root element.
 * An unknown `variant` falls back to "info".
 *
 *   title      bold first line
 *   children   the message
 *   icon       a node, or false to hide it (default: one icon per variant)
 *   action     content under the message, e.g. a button
 *   onClose    when set, a close button is shown and calls it (the alert does
 *              not hide itself: you stop rendering it)
 *   showClose  show the close button (default: only when onClose is set)
 *   color      any CSS color ("#8b5cf6", "teal", "var(--brand)") for this alert
 *              instead of its variant's: icon, border and tint. It sets the
 *              variable --ui-status on the root, which you can also set in your
 *              own CSS. The variant still picks the icon and the role.
 *
 * State attributes (on root): data-variant (info, success, warning or danger).
 *
 * Colors: the variant takes its color from a theme token (--ui-info,
 * --ui-success, --ui-warning, --ui-danger) through the variable --ui-status on
 * the root. Change the tokens for every alert, `color` (or --ui-status) for one.
 */
const Alert = /* @__PURE__ */ forwardRef(function Alert(
  {
    variant = "info",
    title,
    children,
    icon,
    action,
    onClose,
    showClose,
    closeLabel,
    color,
    className = "",

    style,
    role,
    ...props
  },
  ref,
) {
  const name = statusStyles[variant] ? variant : "info";
  const { Icon, color: variantColor, role: defaultRole } = statusStyles[name];
  const hasMessage = children != null && children !== false;
  const hasClose = showClose ?? Boolean(onClose);
  const t = useLabels("Alert", { closeLabel: "Dismiss" }, { closeLabel });

  return (
    <div
      ref={ref}
      role={role ?? defaultRole}
      data-variant={name}
      style={statusStyle(color, style)}
      className={cn(
        "box-border flex w-full gap-3 rounded-[0.5rem] border border-solid p-4 max-sm:text-xs text-(--ui-fg-label) sm:text-sm",
        statusClass.box,
        variantColor,
        className,
      )}
      {...props}
    >
      {icon !== false && (
        <span
          className={cn(
            "mt-0.5 flex shrink-0 max-sm:[&>svg]:size-4.5 sm:[&>svg]:size-5",
            statusClass.tone,
          )}
        >
          {icon ?? <Icon />}
        </span>
      )}
      <div className="min-w-0 flex-1 wrap-anywhere">
        {title && <p className="m-0 font-semibold text-(--ui-fg)">{title}</p>}
        {hasMessage && <div className={cn(title && "mt-1")}>{children}</div>}
        {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
      </div>
      {hasClose && (
        <button
          type="button"
          aria-label={t.closeLabel}
          onClick={onClose}
          className={cn(closeButtonClass, "self-start")}
        >
          <XIcon className="max-sm:size-3.5 sm:size-4" />
        </button>
      )}
    </div>
  );
});

export default Alert;
