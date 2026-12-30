import { forwardRef, useEffect, useState } from "react";
import { relativeTime, toTime } from "./relative";
import { useLocale } from "../../lib/labels";

// The full date, shown when you point at the words.
function fullDate(time, locale) {
  try {
    return new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(time);
  } catch {
    return new Date(time).toISOString();
  }
}

/**
 * TimeAgo: a date as words, "3 minutes ago" or "in 2 days", in the language
 * of `locale`. It writes itself again when the words would change (every few
 * seconds at first, then once a minute, an hour and so on), and stops when the
 * tab is hidden.
 *
 * `value` is a Date, a number of milliseconds or a date text. The full date is
 * the tooltip, and the `dateTime` of the <time> element, so the exact moment
 * is not lost; `title` replaces the tooltip. `length` is "long", "short" or
 * "narrow". `numeric` is "auto" ("yesterday") or "always" ("1 day ago").
 * `now` fixes the time it counts from (for a test, or a server that must give
 * the same words as the browser); `live={false}` stops the updates.
 * Not a date: it shows `fallback`. `className` lands on the <time>.
 */
const TimeAgo = /* @__PURE__ */ forwardRef(function TimeAgo(
  {
    value,
    locale: localeProp,
    length = "long",
    numeric = "auto",
    now,
    live = true,
    fallback = null,
    title,
    className = "",
    ...props
  },
  ref,
) {
  const [tick, setTick] = useState(0);
  const locale = useLocale(localeProp);
  const time = toTime(value);
  const from = now !== undefined ? toTime(now) : Date.now();
  const result = relativeTime(time, from, { locale, length, numeric });

  const wait = result?.wait;
  useEffect(() => {
    if (!live || now !== undefined || wait === undefined) return undefined;
    let id;
    const arm = () => {
      id = setTimeout(() => setTick((n) => n + 1), wait);
    };
    // A hidden tab does not need to count: write again when it is back.
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        clearTimeout(id);
        setTick((n) => n + 1);
      }
    };
    if (document.visibilityState !== "hidden") arm();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
    // tick: arm the next wait after each write.
  }, [wait, tick, live, now]);

  if (!result) return fallback;
  return (
    <time
      ref={ref}
      dateTime={new Date(time).toISOString()}
      title={title === undefined ? fullDate(time, locale) : title}
      // The words depend on the clock of the one who reads them.
      suppressHydrationWarning
      className={className || undefined}
      {...props}
    >
      {result.text}
    </time>
  );
});

export default TimeAgo;
