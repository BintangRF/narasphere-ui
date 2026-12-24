import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { CheckIcon } from "../../lib/icons";
import { stepStatus } from "./status";
import { accent } from "../../lib/accent";

const indicators = {
  complete: "border-(--ui-primary) bg-(--ui-primary) text-(--ui-primary-fg)",
  current: "border-(--ui-primary) bg-(--ui-bg) text-(--ui-fg)",
  upcoming: "border-(--ui-border) bg-(--ui-bg) text-(--ui-fg-muted)",
};

/**
 * Stepper: shows where the user is in a process with several steps.
 * `className` lands on the <ol>.
 *
 * steps: [{ label, description? }]. `current` is the 0-based index of the
 * step the user is on: the ones before it are complete (with a check), the
 * ones after it are upcoming. `orientation` is "horizontal" (default) or
 * "vertical". On a phone a horizontal stepper only writes the text of the
 * current step, the others stay readable for screen readers.
 *
 * `onStepClick(index)` is optional. Without it a stepper only shows progress.
 * With it the steps before the current one become buttons, to go back.
 *
 * State attributes: data-orientation (on root), data-status on step and
 * indicator: complete, current or upcoming.
 */
const Stepper = /* @__PURE__ */ forwardRef(function Stepper(
  {
    steps = [],
    current = 0,
    orientation = "horizontal",
    onStepClick,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const vertical = orientation === "vertical";

  return (
    <ol
      ref={ref}
      data-orientation={vertical ? "vertical" : "horizontal"}
      className={cn(
        "m-0 flex list-none p-0",
        vertical ? "flex-col" : "items-center gap-x-2",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {steps.map((step, i) => {
        const status = stepStatus(i, current);
        const last = i === steps.length - 1;
        const clickable = Boolean(onStepClick) && status === "complete";
        const Body = clickable ? "button" : "div";

        return (
          <li
            key={i}
            data-status={status}
            aria-current={status === "current" ? "step" : undefined}
            className={cn(
              "relative m-0 flex min-w-0",
              vertical
                ? "pb-8 last:pb-0"
                : cn(
                    "items-center gap-2",
                    // On a phone only the current step shows its label: the
                    // bare circles keep a short line and the current one takes
                    // the rest. A pair, not flex-1 plus an override: a plain
                    // utility is not beaten by max-sm: in the sheet.
                    last
                      ? "flex-none"
                      : status === "current"
                        ? "flex-1"
                        : "max-sm:flex-none sm:flex-1",
                  ),
            )}
          >
            <Body
              {...(clickable
                ? { type: "button", onClick: () => onStepClick(i) }
                : {})}
              className={cn(
                "m-0 flex min-w-0 gap-3 border-0 bg-transparent p-0 text-left font-[inherit] text-inherit",
                vertical ? "items-start" : "items-center",
                clickable
                  ? "cursor-pointer rounded-[0.25rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)"
                  : "cursor-default",
              )}
            >
              <span
                aria-hidden="true"
                data-status={status}
                className={cn(
                  "box-border inline-flex max-sm:size-7 shrink-0 items-center justify-center rounded-full border-2 border-solid max-sm:text-xs font-semibold tabular-nums transition-colors sm:size-8 sm:text-sm",
                  indicators[status],
                )}
              >
                {status === "complete" ? (
                  <CheckIcon className="max-sm:size-3.5 sm:size-4" />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={cn(
                  "grid min-w-0 gap-0.5",
                  vertical
                    ? "pt-1"
                    : status === "current"
                      ? ""
                      : "max-sm:sr-only",
                )}
              >
                <span
                  className={cn(
                    "max-sm:text-xs font-medium wrap-anywhere sm:text-sm",
                    status === "upcoming"
                      ? "text-(--ui-fg-muted)"
                      : "text-(--ui-fg)",
                  )}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="text-xs wrap-anywhere text-(--ui-fg-muted)">
                    {step.description}
                  </span>
                )}
              </span>
            </Body>
            {!last && (
              <span
                aria-hidden="true"
                className={cn(
                  "border-solid transition-colors",
                  status === "complete"
                    ? "border-(--ui-primary)"
                    : "border-(--ui-border)",
                  vertical
                    ? "absolute top-9 bottom-1 left-4 border-l"
                    : cn(
                        "h-0 min-w-4 border-t",
                        status === "current"
                          ? "flex-1"
                          : "max-sm:w-5 max-sm:flex-none sm:flex-1",
                      ),
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
});

export default Stepper;
