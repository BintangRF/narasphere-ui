import { forwardRef, useEffect, useRef, useState } from "react";
import PickerShell from "../DatePicker/PickerShell";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { ClockIcon } from "../../lib/icons";
import { useLabels } from "../../lib/labels";

const pad = (n) => String(n).padStart(2, "0");
const periodOf = (h) => (h >= 12 ? "PM" : "AM");
const hour12Of = (h) => h % 12 || 12;

/** "H:mm" or "H:mm:ss" (24-hour) to { h, m, s }, or null when it is not a valid time. */
const parse = (v) => {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(v ?? "");
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const s = m[3] === undefined ? 0 : Number(m[3]);
  return h < 24 && min < 60 && s < 60 ? { h, m: min, s } : null;
};

/** Whole number between 1 and max; anything else (0, NaN, -5) falls back. */
const toStep = (value, fallback, max) => {
  const n = Math.round(value);
  return n >= 1 ? Math.min(max, n) : fallback;
};

/** 0, step, 2 * step ... below max. */
const range = (max, step) =>
  Array.from({ length: Math.ceil(max / step) }, (_, i) => i * step);

const cellClass = (active) =>
  cn(
    "m-0 flex max-sm:h-7 max-sm:w-11 shrink-0 cursor-pointer items-center justify-center rounded-[0.3125rem] border-0 font-[inherit] max-sm:text-xs tabular-nums transition-colors sm:h-8 sm:w-12 sm:text-sm",
    "focus-visible:outline-2 focus-visible:outline-offset-[-0.125rem] focus-visible:outline-(--ui-primary)",
    "disabled:cursor-not-allowed disabled:opacity-40",
    active
      ? "bg-(--ui-primary) font-semibold text-(--ui-primary-fg)"
      : "bg-transparent text-(--ui-fg) enabled:hover:bg-(--ui-bg-subtle)",
  );

/**
 * One scrollable column of buttons. items: { value, label, disabled? }[].
 * resetKey: the column scrolls its selected item back to the middle when it changes.
 */
function Column({ label, items, selected, onPick, autoFocus, resetKey }) {
  const ref = useRef(null);

  const selectedButton = () =>
    ref.current?.querySelector('[aria-pressed="true"]') ??
    ref.current?.firstElementChild;

  useEffect(() => {
    const list = ref.current;
    const el = selectedButton();
    if (!el) return;
    // Scroll only this column (scrollIntoView would also scroll the page).
    list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
  }, [resetKey]);

  useEffect(() => {
    if (autoFocus) selectedButton()?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onKeyDown(e) {
    const next = {
      ArrowDown: "nextElementSibling",
      ArrowUp: "previousElementSibling",
    }[e.key];
    if (!next) return;
    e.preventDefault();
    // Skip disabled buttons: they cannot take focus.
    let target = e.target[next];
    while (target?.disabled) target = target[next];
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "nearest" });
  }

  return (
    <div
      role="group"
      aria-label={label}
      ref={ref}
      onKeyDown={onKeyDown}
      className="ui-scroll relative flex max-h-56 flex-col gap-0.5 overflow-y-auto px-1"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          disabled={item.disabled}
          aria-pressed={item.value === selected}
          onClick={() => onPick(item.value)}
          data-selected={item.value === selected ? "" : undefined}
          data-disabled={item.disabled ? "" : undefined}
          className={cellClass(item.value === selected)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

const DEFAULT_LABELS = {
  placeholder: "Select time",
  popoverLabel: "Choose time",
  clearLabel: "Clear",
  hoursLabel: "Hours",
  minutesLabel: "Minutes",
  secondsLabel: "Seconds",
  periodLabel: "AM / PM",
  am: "AM",
  pm: "PM",
  nowText: "Now",
};

/**
 * Time picker with hour, minute and optional second columns, in 24-hour or
 * 12-hour (AM / PM) display. The value is always a 24-hour string, "HH:mm"
 * (or "HH:mm:ss" with precision="second"), or null.
 * Value-based → use with React Hook Form's <Controller>.
 *
 * State attributes: `data-open` (frame, control),
 * `data-invalid` / `data-disabled` (root, frame, control), `data-placeholder`
 * (value), `data-selected` / `data-disabled` (item).
 */
const TimePicker = /* @__PURE__ */ forwardRef(function TimePicker(
  {
    value,
    defaultValue = null,
    onChange,
    name,
    placeholder,
    clearable = true,
    precision = "minute",
    hour12 = false,
    hourStep = 1,
    minuteStep = 5,
    secondStep = 5,

    ...props
  },
  ref,
) {
  const [time, setTime] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const t = useLabels("TimePicker", DEFAULT_LABELS, { placeholder });
  // AM / PM picked before any time exists (nothing to derive it from yet).
  const [draftPeriod, setDraftPeriod] = useState(null);
  const parsed = parse(time);

  const withSeconds = precision === "second";
  const withMinutes = precision !== "hour";
  const stepH = toStep(hourStep, 1, 24);
  const stepM = toStep(minuteStep, 5, 60);
  const stepS = toStep(secondStep, 5, 60);
  const hours = range(24, stepH);

  const period = parsed ? periodOf(parsed.h) : (draftPeriod ?? "AM");
  // 12-hour mode lists only the hours of the shown period (12, 1 ... 11).
  const hourItems = hours
    .filter((h) => !hour12 || periodOf(h) === period)
    .map((h) => ({ value: h, label: pad(hour12 ? hour12Of(h) : h) }));
  const minuteItems = range(60, stepM).map((m) => ({
    value: m,
    label: pad(m),
  }));
  const secondItems = range(60, stepS).map((s) => ({
    value: s,
    label: pad(s),
  }));
  const periodItems = ["AM", "PM"].map((p) => ({
    value: p,
    label: p === "AM" ? t.am : t.pm,
    disabled: !hours.some((h) => periodOf(h) === p),
  }));

  // Units the picker does not show are written as 0.
  const keepM = withMinutes ? (parsed?.m ?? 0) : 0;
  const keepS = withSeconds ? (parsed?.s ?? 0) : 0;
  const baseHour = parsed?.h ?? hourItems[0]?.value ?? 0;
  const commit = (h, m, s) =>
    setTime(`${pad(h)}:${pad(m)}${withSeconds ? `:${pad(s)}` : ""}`);

  function pickPeriod(p, close) {
    if (!parsed) {
      setDraftPeriod(p);
      return;
    }
    if (p !== period) {
      // Same hour in the other half of the day, or the nearest listed one.
      const pool = hours.filter((h) => periodOf(h) === p);
      const same = (parsed.h + 12) % 24;
      const target = pool.includes(same)
        ? same
        : pool.reduce(
            (best, h) =>
              Math.abs((h % 12) - (parsed.h % 12)) <
              Math.abs((best % 12) - (parsed.h % 12))
                ? h
                : best,
            pool[0],
          );
      if (target === undefined) return;
      commit(target, keepM, keepS);
    }
    close();
  }

  let display = "";
  if (parsed) {
    const hh = pad(hour12 ? hour12Of(parsed.h) : parsed.h);
    const rest = `:${pad(parsed.m)}${withSeconds ? `:${pad(parsed.s)}` : ""}`;
    const half = periodOf(parsed.h) === "AM" ? t.am : t.pm;
    display = `${hh}${rest}${hour12 ? ` ${half}` : ""}`;
  }

  return (
    <PickerShell
      ref={ref}
      icon={<ClockIcon />}
      display={display}
      placeholder={t.placeholder}
      clearLabel={t.clearLabel}
      clearable={clearable}
      onClear={() => {
        setTime(null);
        setDraftPeriod(null);
      }}
      popoverLabel={t.popoverLabel}

      hidden={name && <input type="hidden" name={name} value={time ?? ""} />}
      {...props}
    >
      {(close) => (
        <div className="w-max">
          <div className="flex gap-1 divide-x divide-(--ui-border-subtle)">
            {/* The last column closes the popover. In 12-hour mode that is AM / PM. */}
            <Column
              label={t.hoursLabel}
              items={hourItems}
              selected={parsed?.h}
              resetKey={period}

              onPick={(h) => {
                commit(h, keepM, keepS);
                if (!hour12 && !withMinutes) close();
              }}
              autoFocus
            />
            {withMinutes && (
              <Column
                label={t.minutesLabel}
                items={minuteItems}
                selected={parsed?.m}

                onPick={(m) => {
                  commit(baseHour, m, keepS);
                  if (!hour12 && !withSeconds) close();
                }}
              />
            )}
            {withSeconds && (
              <Column
                label={t.secondsLabel}
                items={secondItems}
                selected={parsed?.s}

                onPick={(s) => {
                  commit(baseHour, keepM, s);
                  if (!hour12) close();
                }}
              />
            )}
            {hour12 && (
              <Column
                label={t.periodLabel}
                items={periodItems}
                selected={parsed ? period : draftPeriod}

                onPick={(p) => pickPeriod(p, close)}
              />
            )}
          </div>
          <div className="mt-2 flex justify-end border-0 border-t border-solid border-(--ui-border-subtle) pt-2">
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const floor = (v, step) => Math.floor(v / step) * step;
                commit(
                  floor(now.getHours(), stepH),
                  withMinutes ? floor(now.getMinutes(), stepM) : 0,
                  withSeconds ? floor(now.getSeconds(), stepS) : 0,
                );
                close();
              }}
              className="m-0 cursor-pointer rounded-[0.25rem] border-0 bg-transparent px-2 py-1 font-[inherit] text-xs font-medium text-(--ui-primary) hover:bg-(--ui-bg-subtle)"
            >
              {t.nowText}
            </button>
          </div>
        </div>
      )}
    </PickerShell>
  );
});

export default TimePicker;
