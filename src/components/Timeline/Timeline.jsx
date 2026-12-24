import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import { statusStyle, toneClass } from "../../lib/tone";

/**
 * Timeline: events in order, top to bottom, joined by a line.
 * `className` lands on the <ol>.
 *
 * items: [{ title, description?, time?, dateTime?, icon?, variant?, color? }].
 * `time` is the text shown next to the title ("2 hours ago", "Mar 4"); give
 * `dateTime` (an ISO date) to render it as a <time> element. `icon` replaces
 * the dot with a small picture in a circle. The dot takes the brand color; a
 * `variant` ("neutral", "primary", "info", "success", "warning", "danger") or a
 * `color` changes it for one event.
 *
 * State attributes: data-variant on each event.
 */
const Timeline = /* @__PURE__ */ forwardRef(function Timeline(
  { items = [], className = "", color, style, ...props },
  ref,
) {
  return (
    <ol
      ref={ref}
      className={cn("m-0 flex list-none flex-col p-0", className)}
      {...accent(color, style)}
      {...props}
    >
      {items.map((item, i) => {
        const last = i === items.length - 1;
        const tone = toneClass[item.variant] ? item.variant : "primary";
        const Time = item.dateTime ? "time" : "span";
        return (
          <li
            key={item.id ?? i}
            data-variant={tone}
            style={statusStyle(item.color)}
            className={cn("m-0 flex gap-3", toneClass[tone])}
          >
            <div className="flex shrink-0 flex-col items-center">
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="box-border inline-flex size-6 items-center justify-center rounded-full border border-solid border-(--ui-status) bg-(--ui-status)/10 text-[color-mix(in_oklab,var(--ui-status)_70%,var(--ui-fg))]"
                >
                  {item.icon}
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex size-6 items-center justify-center"
                >
                  <span className="size-2.5 rounded-full bg-(--ui-status)" />
                </span>
              )}
              {!last && (
                <span
                  aria-hidden="true"
                  className="my-1 w-px flex-1 bg-(--ui-border)"
                />
              )}
            </div>
            <div className={cn("min-w-0 flex-1", !last && "pb-6")}>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium wrap-anywhere text-(--ui-fg) max-sm:text-xs sm:text-sm leading-6">
                  {item.title}
                </span>
                {item.time != null && item.time !== "" && (
                  <Time
                    dateTime={item.dateTime}
                    className="text-xs text-(--ui-fg-muted)"
                  >
                    {item.time}
                  </Time>
                )}
              </div>
              {item.description && (
                <p className="m-0 wrap-anywhere text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
                  {item.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
});

export default Timeline;
