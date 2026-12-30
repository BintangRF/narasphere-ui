import { forwardRef, useMemo, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { DataTableView, useRoving } from "./parts";
import { MAX_SERIES, donutArcs, foldOther, num, seriesColor } from "./scale";
import { useLabels, useLocale } from "../../lib/labels";

// The ring is drawn in a box of 100 units: radius 40, thickness 14.
const RADIUS = 40;
const CIRCLE = 2 * Math.PI * RADIUS;
const GAP = 1.2;

/**
 * DonutChart: how a whole splits into a few parts. `data` is a list of
 * `{ label, value, color? }` (values of 0 or less are left out). It is for
 * a few parts that differ clearly: for close values or many parts, use
 * BarChart. Past `maxSegments` (6 by default, never more than 8) the smallest
 * at the end are folded into one "Other" (`otherLabel`), so order the list
 * from the largest.
 *
 * The legend lists every part with its value and share, and pointing at a part
 * (or at its row) shows it in the middle of the ring; the arrow keys move
 * between the parts. A hidden table has the numbers for screen readers.
 * `children` is what the middle says when nothing is pointed at (a total, for
 * example). Colors: one part is `--ui-primary`; more use `--ui-chart-1` to
 * `--ui-chart-8` in order. `label` names the chart. `className` lands on the
 * ring (its size, `size-56`, and `[&_circle]:stroke-[10]` makes it thinner);
 * `wrapperClassName` on the whole figure.
 */
const DonutChart = /* @__PURE__ */ forwardRef(function DonutChart(
  {
    data,
    maxSegments = 6,
    otherLabel: otherLabelProp,
    locale: localeProp,
    formatValue,
    label,
    children,
    className = "",
    wrapperClassName,
    color,
    style,
    ...props
  },
  ref,
) {
  const locale = useLocale(localeProp);
  const { otherLabel, valueLabel, shareLabel } = useLabels(
    "DonutChart",
    { otherLabel: "Other", valueLabel: "Value", shareLabel: "Share" },
    { otherLabel: otherLabelProp },
  );
  const fmt = formatValue ?? ((v) => new Intl.NumberFormat(locale).format(v));
  const pct = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const [active, setActive] = useState(null);

  const items = useMemo(() => {
    const limit = Math.min(
      Math.max(Math.trunc(maxSegments) || 6, 2),
      MAX_SERIES,
    );
    const list = (Array.isArray(data) ? data : [])
      .map((d) => ({ ...d, value: num(d?.value) ?? 0 }))
      .filter((d) => d.value > 0);
    return foldOther(list, limit, otherLabel).map((d, i, all) => ({
      ...d,
      color:
        d.color ?? (all.length === 1 ? "var(--ui-primary)" : seriesColor(i)),
    }));
  }, [data, maxSegments, otherLabel]);
  const arcs = donutArcs(
    items.map((i) => i.value),
    CIRCLE,
    GAP,
  );
  const total = items.reduce((sum, i) => sum + i.value, 0);
  const roving = useRoving(items.length);
  const on = active === null ? null : items[active];
  const textOf = (item, arc) =>
    `${item.label}: ${fmt(item.value)}, ${pct.format(arc.percent)}%`;

  return (
    <figure
      ref={ref}
      aria-label={label}
      className={cn(
        "m-0 min-w-0 items-center gap-6 max-sm:flex max-sm:flex-col sm:flex sm:flex-row",
        wrapperClassName,
      )}
      {...accent(color, style)}
      {...props}
    >
      <div
        className={cn("relative shrink-0 max-sm:size-44 sm:size-48", className)}
      >
        <svg
          viewBox="0 0 100 100"
          className="size-full -rotate-90 overflow-visible"
        >
          {total === 0 && (
            <circle
              cx="50"
              cy="50"
              r={RADIUS}
              className="fill-none stroke-(--ui-bg-strong) stroke-[14]"
            />
          )}
          {items.map((item, i) => (
            <circle
              key={`${item.label}-${i}`}
              ref={roving.ref(i)}
              tabIndex={roving.tabIndex(i)}
              role="img"
              aria-label={textOf(item, arcs[i])}
              data-active={active === i ? "" : undefined}
              cx="50"
              cy="50"
              r={RADIUS}
              stroke={item.color}
              strokeDasharray={`${arcs[i].length} ${CIRCLE - arcs[i].length}`}
              strokeDashoffset={-arcs[i].start}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => {
                setActive(i);
                roving.onFocus(i)();
              }}
              onBlur={() => setActive(null)}
              onKeyDown={roving.onKeyDown}
              className={cn(
                "fill-none stroke-[14] outline-hidden transition-[stroke-width,opacity] data-active:stroke-[17]",
                active !== null && active !== i && "opacity-50",
              )}
            />
          ))}
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
        >
          {on ? (
            <>
              <span className="font-semibold tabular-nums text-(--ui-fg) max-sm:text-lg sm:text-xl">
                {fmt(on.value)}
              </span>
              <span className="text-xs text-(--ui-fg-muted) wrap-anywhere">
                {on.label} · {pct.format(arcs[active].percent)}%
              </span>
            </>
          ) : (
            children
          )}
        </div>
      </div>

      <ul className="m-0 grid min-w-0 flex-1 list-none gap-1.5 p-0 max-sm:w-full">
        {items.map((item, i) => (
          <li
            key={`${item.label}-${i}`}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className={cn(
              "m-0 flex items-center gap-2 rounded-[0.25rem] px-1.5 py-1 max-sm:text-xs sm:text-sm",
              active === i && "bg-(--ui-bg-subtle)",
            )}
          >
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-[0.125rem]"
              style={{ background: item.color }}
            />
            <span className="min-w-0 flex-1 text-(--ui-fg-label) wrap-anywhere">
              {item.label}
            </span>
            <span className="font-semibold tabular-nums text-(--ui-fg)">
              {fmt(item.value)}
            </span>
            <span className="w-12 text-right tabular-nums text-(--ui-fg-muted)">
              {pct.format(arcs[i].percent)}%
            </span>
          </li>
        ))}
      </ul>

      <DataTableView
        caption={label}
        head={["", valueLabel, shareLabel]}
        rows={items.map((item, i) => [
          item.label,
          fmt(item.value),
          `${pct.format(arcs[i].percent)}%`,
        ])}
      />
    </figure>
  );
});

export default DonutChart;
