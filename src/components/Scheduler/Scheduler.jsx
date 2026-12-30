import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../../lib/icons";
import {
  isSameDay,
  isSameMonth,
  startOfDay,
  toISODate,
  weekdayNames,
} from "../../lib/date";
import { statusStyle, toneClass } from "../../lib/tone";
import EventEditor from "./EventEditor";
import {
  eventSpan,
  eventsOnDay,
  layoutDay,
  minutesAt,
  monthWeeks,
  navigate,
  rangeTitle,
  toDate,
  weekDays,
} from "./schedule";
import { mergeLabels, useLocale, useSharedLabels } from "../../lib/labels";

const defaultLabels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  month: "Month",
  week: "Week",
  day: "Day",
  allDay: "All day",
  more: (n) => `+${n} more`,
  new: "New",
  newEvent: "New event",
  editEvent: "Edit event",
  title: "Title",
  starts: "Starts",
  ends: "Ends",
  time: "Time",
  color: "Color",
  notes: "Notes",
  save: "Save",
  cancel: "Cancel",
  delete: "Delete",
  required: "Required",
  endError: "The end must be after the start.",
  label: "Schedule",
  view: "View",
  colors: {
    primary: "Default",
    info: "Blue",
    success: "Green",
    warning: "Amber",
    danger: "Red",
    neutral: "Gray",
  },
};

// One hour of the time grid is this tall (rem); the grid is 24 of them.
const HOUR = 3;
const FIRST_VISIBLE_HOUR = 7;

// Seven equal columns for the month. Inline, like the week grid, so the layout
// does not depend on a utility class being in the stylesheet.
const MONTH_COLS = { gridTemplateColumns: "repeat(7, minmax(0, 1fr))" };

// The color of an event: a variant of Badge ("success"...) or any CSS color.
const eventColor = (event) => ({
  className: toneClass[event.variant] ?? toneClass.primary,
  style: statusStyle(event.color),
});

// An event is a bar. In the month, on a narrow screen, it is a dot (the cell is
// too small for a title): the same button, with the words hidden.
const chipBase =
  "m-0 box-border flex min-w-0 cursor-pointer border-0 border-solid border-(--ui-status) text-left font-[inherit] text-(--ui-fg) outline-hidden focus-visible:outline-2 focus-visible:outline-(--ui-primary)";
const chipLook =
  "w-full gap-1 rounded-[0.25rem] border-l-2 bg-(--ui-status)/12 px-1.5 py-0.5 hover:bg-(--ui-status)/20 max-sm:text-[0.625rem] sm:text-xs";
// The :before is a larger place to press than the dot itself.
const dotLook =
  "max-sm:relative max-sm:size-2 max-sm:shrink-0 max-sm:rounded-full max-sm:bg-(--ui-status) max-sm:p-0 max-sm:before:absolute max-sm:before:-inset-1 max-sm:before:content-[''] sm:w-full sm:gap-1 sm:rounded-[0.25rem] sm:border-l-2 sm:bg-(--ui-status)/12 sm:px-1.5 sm:py-0.5 sm:text-xs sm:hover:bg-(--ui-status)/20";

/**
 * Scheduler: a calendar with events, for a production plan, leave, deliveries
 * or appointments. It has a month, a week and a day view, with a bar to move
 * around (Previous, Today, Next) and to switch views. It shows events and tells
 * you what was clicked; it does not move or edit them. `className` lands on the
 * root.
 *
 * `events`: [{ id, title, start, end, allDay, variant, color }]. `start` and
 * `end` are Dates, numbers or date texts. An event with no `end` lasts an hour;
 * an `allDay` one covers whole days, from the day of `start` to the day of
 * `end`, both included. `variant` ("primary", "success", "warning", "danger",
 * "info", "neutral") or `color` (any CSS color) paints one event. Events that
 * overlap in a day share its width.
 *
 * `view` ("month", "week" or "day") and `date` (the day on screen) are
 * controlled with `onViewChange` / `onDateChange`, or start from `defaultView`
 * and `defaultDate`. `views` is the list of views offered. `weekStartsOn` is 0
 * for Sunday and 1 (the default) for Monday. `locale` is the language of the
 * names. `onEventClick(event)` runs when an event is pressed; `onSlotClick(date)`
 * when an empty day (month) or an empty place in the day (week, day) is: the
 * date has the time of the place, rounded down to `slotMinutes`. In the month
 * view a day with more than `maxEventsPerDay` events shows "+3 more", which
 * opens that day.
 *
 * `renderEvent(event, { view })` draws the inside of an event yourself. `labels`
 * renames the words. Name the calendar with `label`.
 *
 * The month is a grid you can Tab through (each day number and each event is a
 * button); an empty place in the time grid is reached by pointer only, so give
 * a keyboard user a "New" button as well.
 *
 * State attributes: data-view on the root; data-today and data-outside on a day.
 */
const Scheduler = /* @__PURE__ */ forwardRef(function Scheduler(
  {
    events = [],
    view,
    defaultView = "month",
    onViewChange,
    date,
    defaultDate,
    onDateChange,
    views = ["month", "week", "day"],
    weekStartsOn = 1,
    locale: localeProp,
    maxEventsPerDay = 3,
    slotMinutes = 30,
    onEventClick,
    onSlotClick,
    renderEvent,
    editable = false,
    fields,
    validate,
    renderForm,
    onEventCreate,
    onEventUpdate,
    onEventDelete,
    labels,
    label,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const shared = useSharedLabels("Scheduler");
  const text = mergeLabels(defaultLabels, shared, labels, { label });
  text.colors = mergeLabels(
    defaultLabels.colors,
    shared?.colors,
    labels?.colors,
  );
  const locale = useLocale(localeProp);
  const offered = views.filter((v) => ["month", "week", "day"].includes(v));
  const [rawView, setView] = useControllableState({
    value: view,
    defaultValue: defaultView,
    onChange: onViewChange,
  });
  const current = offered.includes(rawView) ? rawView : (offered[0] ?? "month");
  const [rawDate, setDate] = useControllableState({
    value: date,
    defaultValue: defaultDate ?? new Date(),
    onChange: onDateChange,
  });
  const day = startOfDay(toDate(rawDate) ?? new Date());
  const today = startOfDay(new Date());

  const title = rangeTitle(current, day, locale, weekStartsOn);
  const timeFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" }),
    [locale],
  );
  const hourFmt = useMemo(
    () => new Intl.DateTimeFormat(locale, { hour: "numeric" }),
    [locale],
  );
  const dayFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [locale],
  );
  const shortDay = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: "short" }),
    [locale],
  );
  const names = useMemo(
    () => weekdayNames(locale, weekStartsOn),
    [locale, weekStartsOn],
  );

  // The form. `editing` stays after it closes, so it can play its exit
  // animation; `key` makes a new form (a fresh draft) at each opening.
  const [editing, setEditing] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const openEditor = (next) => {
    setEditing({ ...next, key: (editing?.key ?? 0) + 1 });
    setEditorOpen(true);
  };
  // An empty day or place was pressed: tell the page, and open the form.
  const pressSlot = (at, timed) => {
    onSlotClick?.(at);
    if (editable) openEditor({ isNew: true, at: { date: at, timed } });
  };
  const saveEvent = (saved) =>
    editing.isNew ? onEventCreate?.(saved) : onEventUpdate?.(saved);

  const goDay = (d, nextView = "day") => {
    setDate(startOfDay(d));
    if (offered.includes(nextView)) setView(nextView);
  };

  // What an event says: the title and, for a timed one, its hours.
  const eventLabel = (event, span) => {
    const t = event.title ?? "";
    if (!span || span.allDay) return t;
    return `${t}, ${timeFmt.format(span.start)} – ${timeFmt.format(span.end)}`;
  };

  // A render function, not a component: it must not be a new component type on
  // every render, or the focus would be lost each time the minute changes.
  const eventButton = (item, compact, dot = false) => {
    const { event } = item;
    const paint = eventColor(event);
    return (
      <button
        key={String(event.id ?? item.start)}
        type="button"
        onClick={() => {
          onEventClick?.(event);
          if (editable && !event.readOnly) openEditor({ isNew: false, event });
        }}
        aria-label={eventLabel(event, item)}
        style={paint.style}
        className={cn(
          chipBase,
          paint.className,
          dot ? dotLook : chipLook,
          compact ? "h-full items-start overflow-hidden" : "items-center",
        )}
      >
        <span
          className={
            dot
              ? "max-sm:hidden sm:flex sm:min-w-0 sm:flex-1 sm:gap-1"
              : "flex min-w-0 flex-1 gap-1"
          }
        >
          {renderEvent ? (
            renderEvent(event, { view: current })
          ) : (
            <>
              {!compact && !item.allDay && (
                <span className="shrink-0 text-(--ui-fg-muted) tabular-nums">
                  {timeFmt.format(item.start)}
                </span>
              )}
              <span className="min-w-0 truncate font-medium">
                {event.title}
              </span>
            </>
          )}
        </span>
      </button>
    );
  };

  // ---- the month ----
  function renderMonth() {
    const weeks = monthWeeks(day, weekStartsOn);
    return (
      <div role="grid" aria-label={title} className="flex flex-col">
        <div role="row" style={MONTH_COLS} className="grid">
          {names.map((n) => (
            <div
              key={n.long}
              role="columnheader"
              aria-label={n.long}
              className="px-2 py-1.5 text-center text-xs font-semibold tracking-wide text-(--ui-fg-muted) uppercase"
            >
              {n.short}
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div
            key={toISODate(week[0])}
            role="row"
            style={MONTH_COLS}
            className="grid border-0 border-t border-solid border-(--ui-border-subtle)"
          >
            {week.map((d) => {
              const list = eventsOnDay(events, d);
              const shown = list.slice(0, maxEventsPerDay);
              const hidden = list.length - shown.length;
              const outside = !isSameMonth(d, day);
              const isToday = isSameDay(d, today);
              const number = (
                <span
                  className={cn(
                    "inline-flex min-w-6 items-center justify-center rounded-full px-1 max-sm:text-xs sm:text-sm",
                    isToday
                      ? "bg-(--ui-primary) font-semibold text-(--ui-primary-fg)"
                      : outside
                        ? "text-(--ui-fg-subtle)"
                        : "text-(--ui-fg)",
                  )}
                >
                  {d.getDate()}
                </span>
              );
              return (
                <div
                  key={toISODate(d)}
                  role="gridcell"
                  aria-label={dayFmt.format(d)}
                  data-today={isToday ? "" : undefined}
                  data-outside={outside ? "" : undefined}
                  onClick={(e) => {
                    if (
                      (onSlotClick || editable) &&
                      e.target === e.currentTarget
                    )
                      pressSlot(d, false);
                  }}
                  className={cn(
                    "flex min-w-0 flex-col gap-0.5 border-0 border-l border-solid border-(--ui-border-subtle) p-1 first:border-l-0",
                    outside && "bg-(--ui-bg-muted)",
                    "max-sm:min-h-16 sm:min-h-24",
                    (onSlotClick || editable) && "cursor-pointer",
                  )}
                >
                  {onSlotClick || editable ? (
                    <button
                      type="button"
                      aria-label={dayFmt.format(d)}
                      onClick={() => pressSlot(d, false)}
                      className="m-0 inline-flex cursor-pointer self-start rounded-full border-0 bg-transparent p-0 font-[inherit] outline-hidden hover:bg-(--ui-bg-subtle) focus-visible:outline-2 focus-visible:outline-(--ui-primary)"
                    >
                      {number}
                    </button>
                  ) : (
                    <span className="self-start">{number}</span>
                  )}
                  <div className="min-w-0 max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:gap-1.5 sm:grid sm:gap-0.5">
                    {shown.map((item) => eventButton(item, false, true))}
                    {hidden > 0 && (
                      <button
                        type="button"
                        aria-label={text.more(hidden)}
                        onClick={() => goDay(d)}
                        className="m-0 cursor-pointer rounded-[0.25rem] border-0 bg-transparent px-1 text-left font-[inherit] text-(--ui-fg-muted) outline-hidden hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-(--ui-primary) max-sm:text-[0.625rem] sm:self-start sm:text-xs"
                      >
                        <span className="max-sm:hidden">
                          {text.more(hidden)}
                        </span>
                        <span aria-hidden="true" className="sm:hidden">
                          +{hidden}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // ---- the week and the day ----
  const scroller = useRef(null);
  useEffect(() => {
    if (current === "month" || !scroller.current) return;
    const rem =
      parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    scroller.current.scrollTop = FIRST_VISIBLE_HOUR * HOUR * rem;
  }, [current]);

  // The red line of the time now, moved once a minute.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    if (current === "month") return undefined;
    const id = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(id);
  }, [current]);

  function renderTimeGrid() {
    const days = current === "day" ? [day] : weekDays(day, weekStartsOn);
    const cols = `3.5rem repeat(${days.length}, minmax(0, 1fr))`;
    const allDay = days.map((d) =>
      eventsOnDay(events, d).filter((e) => e.allDay),
    );
    const hasAllDay = allDay.some((l) => l.length > 0);
    return (
      <div
        ref={scroller}
        className="ui-scroll max-h-[36rem] overflow-auto border-0 border-t border-solid border-(--ui-border-subtle)"
      >
        <div
          role="grid"
          aria-label={title}
          className={cn(current === "week" && "min-w-[35rem]")}
        >
          <div className="sticky top-0 z-3 bg-(--ui-bg)">
            <div
              role="row"
              style={{ gridTemplateColumns: cols }}
              className="grid"
            >
              <div className="sticky left-0 bg-(--ui-bg)" />
              {days.map((d) => {
                const isToday = isSameDay(d, today);
                const long = dayFmt.format(d);
                return (
                  <div
                    key={toISODate(d)}
                    role="columnheader"
                    aria-label={long}
                    data-today={isToday ? "" : undefined}
                    className="flex flex-col items-center gap-0.5 border-0 border-l border-solid border-(--ui-border-subtle) px-1 py-1.5"
                  >
                    <span className="text-xs tracking-wide text-(--ui-fg-muted) uppercase">
                      {shortDay.format(d)}
                    </span>
                    <button
                      type="button"
                      onClick={() => goDay(d)}
                      disabled={!offered.includes("day") || current === "day"}
                      className={cn(
                        "m-0 inline-flex min-w-7 cursor-pointer items-center justify-center rounded-full border-0 px-1 py-0.5 font-[inherit] outline-hidden focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-default max-sm:text-xs sm:text-sm",
                        isToday
                          ? "bg-(--ui-primary) font-semibold text-(--ui-primary-fg)"
                          : "bg-transparent text-(--ui-fg) enabled:hover:bg-(--ui-bg-subtle)",
                      )}
                    >
                      {d.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
            {hasAllDay && (
              <div
                role="row"
                style={{ gridTemplateColumns: cols }}
                className="grid border-0 border-t border-solid border-(--ui-border-subtle)"
              >
                <div className="sticky left-0 bg-(--ui-bg) px-1 py-1 text-right text-[0.625rem] text-(--ui-fg-muted)">
                  {text.allDay}
                </div>
                {allDay.map((list, i) => (
                  <div
                    key={toISODate(days[i])}
                    role="gridcell"
                    className="flex min-w-0 flex-col gap-0.5 border-0 border-l border-solid border-(--ui-border-subtle) p-0.5"
                  >
                    {list.map((item) => eventButton(item, false))}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div
            role="row"
            style={{ gridTemplateColumns: cols }}
            className="relative grid border-0 border-t border-solid border-(--ui-border-subtle)"
          >
            <div aria-hidden="true" className="sticky left-0 z-2 bg-(--ui-bg)">
              {Array.from({ length: 24 }, (_, h) => (
                <div
                  key={h}
                  style={{ height: `${HOUR}rem` }}
                  className="pr-1.5 text-right text-[0.625rem] text-(--ui-fg-muted)"
                >
                  {h === 0 ? "" : hourFmt.format(new Date(2000, 0, 1, h))}
                </div>
              ))}
            </div>
            {days.map((d) => {
              const placed = layoutDay(events, d);
              const isToday = isSameDay(d, today);
              const minutesNow = now.getHours() * 60 + now.getMinutes();
              return (
                <div
                  key={toISODate(d)}
                  role="gridcell"
                  aria-label={dayFmt.format(d)}
                  style={{ height: `${HOUR * 24}rem` }}
                  onClick={(e) => {
                    if (
                      !(onSlotClick || editable) ||
                      e.target !== e.currentTarget
                    )
                      return;
                    const box = e.currentTarget.getBoundingClientRect();
                    const at = new Date(d);
                    at.setMinutes(
                      minutesAt(e.clientY - box.top, box.height, slotMinutes),
                    );
                    pressSlot(at, true);
                  }}
                  className={cn(
                    "relative border-0 border-l border-solid border-(--ui-border-subtle) [background-image:repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(3rem-1px),var(--ui-border-subtle)_calc(3rem-1px),var(--ui-border-subtle)_3rem)]",
                    (onSlotClick || editable) && "cursor-pointer",
                    isToday && "bg-(--ui-primary)/5",
                  )}
                >
                  {placed.map((p) => (
                    <div
                      key={String(p.event.id ?? p.start)}
                      style={{
                        top: `${(p.start / 60) * HOUR}rem`,
                        height: `${((p.end - p.start) / 60) * HOUR}rem`,
                        left: `${(p.column / p.columns) * 100}%`,
                        width: `${100 / p.columns}%`,
                      }}
                      className="absolute p-[0.0625rem]"
                    >
                      {eventButton(
                        { event: p.event, ...eventSpan(p.event) },
                        true,
                      )}
                    </div>
                  ))}
                  {isToday && (
                    <div
                      aria-hidden="true"
                      style={{ top: `${(minutesNow / 60) * HOUR}rem` }}
                      className="pointer-events-none absolute inset-x-0 z-1 h-0.5 bg-(--ui-danger)"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const stepBy = (step) => setDate(navigate(current, day, step));
  const navButton =
    "m-0 inline-flex cursor-pointer items-center justify-center rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) px-2.5 py-1.5 font-[inherit] text-(--ui-fg) outline-hidden hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-(--ui-primary) max-sm:text-xs sm:text-sm";

  return (
    <section
      ref={ref}
      aria-label={text.label}
      data-view={current}
      className={cn(
        "box-border flex min-w-0 flex-col overflow-hidden rounded-[0.75rem] border border-solid border-(--ui-border) bg-(--ui-bg) text-(--ui-fg)",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 p-3">
        <div className="flex items-center gap-1 max-sm:order-1 max-sm:flex-1">
          <button
            type="button"
            aria-label={text.previous}
            onClick={() => stepBy(-1)}
            className={navButton}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            aria-label={text.next}
            onClick={() => stepBy(1)}
            className={navButton}
          >
            <ChevronRightIcon />
          </button>
          <button
            type="button"
            onClick={() => setDate(today)}
            className={navButton}
          >
            {text.today}
          </button>
        </div>
        <div
          role="heading"
          aria-level={2}
          aria-live="polite"
          className="m-0 min-w-0 font-semibold max-sm:order-3 max-sm:basis-full max-sm:text-sm sm:flex-1 sm:text-base"
        >
          {title}
        </div>
        {editable && (
          <button
            type="button"
            onClick={() => openEditor({ isNew: true })}
            className={cn(navButton, "gap-1 max-sm:order-2")}
          >
            <PlusIcon />
            {text.new}
          </button>
        )}
        {offered.length > 1 && (
          <div
            role="group"
            aria-label={text.view}
            className="inline-flex overflow-hidden rounded-[0.5rem] border border-solid border-(--ui-border) max-sm:order-4 max-sm:w-full"
          >
            {offered.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={current === v}
                onClick={() => setView(v)}
                className={cn(
                  "m-0 cursor-pointer border-0 px-3 py-1.5 font-[inherit] outline-hidden max-sm:flex-1 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary) max-sm:text-xs sm:text-sm",
                  current === v
                    ? "bg-(--ui-primary) text-(--ui-primary-fg)"
                    : "bg-(--ui-bg) text-(--ui-fg) hover:bg-(--ui-bg-muted)",
                )}
              >
                {text[v]}
              </button>
            ))}
          </div>
        )}
      </div>
      {current === "month" ? renderMonth() : renderTimeGrid()}
      {editing && (
        <EventEditor
          key={editing.key}
          open={editorOpen}
          onOpenChange={setEditorOpen}
          isNew={editing.isNew}
          event={editing.event}
          at={editing.at}
          fields={fields}
          text={text}
          locale={locale}
          weekStartsOn={weekStartsOn}
          slotMinutes={slotMinutes}
          validate={validate}
          renderForm={renderForm}
          onSave={saveEvent}
          onDelete={onEventDelete}
          color={color}
        />
      )}
    </section>
  );
});

export default Scheduler;
