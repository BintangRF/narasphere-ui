import { forwardRef, useMemo, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { ChartTip, DataTableView, Legend, useRoving } from "./parts";
import {
  MAX_SERIES,
  formatTick,
  niceTicks,
  num,
  seriesColor,
  share,
} from "./scale";
import { useLabels, useLocale } from "../../lib/labels";

const grid = "absolute border-0 border-solid border-(--ui-border-subtle)";
const tickText = "text-xs tabular-nums text-(--ui-fg-muted)";
// Height of a horizontal row with one bar, and the room for each extra bar.
const ROW = 2.25;
const LABELS = "max-sm:grid-cols-[5rem_1fr] sm:grid-cols-[7rem_1fr]";

/**
 * BarChart: bars for comparing amounts. `data` is a list of
 * `{ label, value }`; for more than one series give `series`
 * (`[{ key, name }]`, up to 8) and one field per key in each item
 * (`{ label: "Jan", sales: 12, cost: 8 }`). Bars start at 0 (negative values
 * are drawn as 0). Side by side by default, `stacked` puts them on top of each
 * other. `orientation="horizontal"` makes rows, good for long names and
 * rankings.
 *
 * Meant to be read: a legend (two series or more), clean ticks on one axis,
 * a hairline grid, and a tooltip with every series of the bar you point at or
 * focus. The bars are one tab stop; the arrow keys move between them. A hidden
 * table has every value, for screen readers. `showValues` writes the value
 * at the end of each bar (use it for a few bars), `target` draws a dashed
 * reference line with `targetLabel`.
 *
 * Colors: one series is `--ui-primary` (so `color` changes it); more use
 * `--ui-chart-1` to `--ui-chart-8` in order, or a series' own `color`.
 * `label` names the chart (required for screen readers). `className` lands on
 * the plot (its height: `h-72`), `wrapperClassName` on the whole figure.
 */
const BarChart = /* @__PURE__ */ forwardRef(function BarChart(
  {
    data,
    series,
    orientation = "vertical",
    stacked = false,
    target,
    targetLabel,
    showValues = false,
    locale: localeProp,
    formatValue,
    label,
    className = "",
    wrapperClassName,
    color,
    style,
    ...props
  },
  ref,
) {
  const horizontal = orientation === "horizontal";
  const locale = useLocale(localeProp);
  const { valueLabel } = useLabels("BarChart", { valueLabel: "Value" });
  const fmt = formatValue ?? ((v) => new Intl.NumberFormat(locale).format(v));
  const [active, setActive] = useState(null);

  const defs = useMemo(() => {
    const list =
      Array.isArray(series) && series.length
        ? series.slice(0, MAX_SERIES)
        : [{ key: "value" }];
    const many = list.length > 1;
    return list.map((s, i) => ({
      key: s.key,
      name: series ? (s.name ?? s.key) : undefined,
      color: s.color ?? (many ? seriesColor(i) : "var(--ui-primary)"),
    }));
  }, [series]);

  const rows = useMemo(
    () =>
      (Array.isArray(data) ? data : []).map((d, i) => {
        const values = defs.map((s) => Math.max(num(d?.[s.key]) ?? 0, 0));
        return {
          id: d?.id ?? i,
          label: d?.label ?? String(i + 1),
          values,
          total: values.reduce((a, b) => a + b, 0),
        };
      }),
    [data, defs],
  );
  const goal = num(target);
  const axis = niceTicks(
    Math.max(
      0,
      goal ?? 0,
      ...rows.map((r) => (stacked ? r.total : Math.max(0, ...r.values))),
    ),
  );
  const many = defs.length > 1;
  const rowRem = stacked || !many ? ROW : defs.length * 1.125 + 0.5;
  const roving = useRoving(rows.length);

  const textOf = (row) =>
    many
      ? row.values.map((v, i) => `${defs[i].name} ${fmt(v)}`).join(", ")
      : fmt(row.values[0]);
  const markProps = (row, i) => ({
    ref: roving.ref(i),
    tabIndex: roving.tabIndex(i),
    role: "img",
    "aria-label": `${row.label}: ${textOf(row)}`,
    "data-active": active === i ? "" : undefined,
    onPointerEnter: () => setActive(i),
    onPointerLeave: () => setActive(null),
    onFocus: () => {
      setActive(i);
      roving.onFocus(i)();
    },
    onBlur: () => setActive(null),
    onKeyDown: roving.onKeyDown,
  });
  const markClass =
    "relative min-w-0 outline-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--ui-primary) data-active:bg-(--ui-bg-muted)";

  const tipRow = active === null ? null : rows[active];
  const tip = tipRow && {
    title: tipRow.label,
    rows: defs.map((s, i) => ({
      key: s.key,
      color: s.color,
      name: s.name,
      value: fmt(tipRow.values[i]),
    })),
  };
  const topPercent = tipRow
    ? share(stacked ? tipRow.total : Math.max(...tipRow.values), axis.max)
    : 0;

  // One bar: a share of the plot, rounded at its end, square at the baseline.
  const bar = (value, i, last, extra) => {
    if (value <= 0) return null;
    const size = `${share(value, axis.max)}%`;
    return (
      <span
        key={defs[i].key}
        style={{
          [horizontal ? "width" : "height"]: size,
          background: defs[i].color,
        }}
        className={cn(
          "relative block min-w-0",
          horizontal ? "h-full" : "w-full",
          last && (horizontal ? "rounded-r-[0.25rem]" : "rounded-t-[0.25rem]"),
          extra,
        )}
      />
    );
  };

  const stackOf = (row) => {
    const parts = row.values.map((v, i) => [v, i]).filter(([v]) => v > 0);
    return parts.map(([v, i], n) => {
      const pct = row.total ? (v / row.total) * 100 : 0;
      return (
        <span
          key={defs[i].key}
          style={{
            [horizontal ? "width" : "height"]: `${pct}%`,
            background: defs[i].color,
          }}
          className={cn(
            "block min-w-0",
            horizontal ? "h-full" : "w-full",
            n === parts.length - 1 &&
              (horizontal ? "rounded-r-[0.25rem]" : "rounded-t-[0.25rem]"),
          )}
        />
      );
    });
  };

  const valueText = (row) => (
    <span className={cn(tickText, "whitespace-nowrap text-(--ui-fg)")}>
      {fmt(stacked ? row.total : row.values[0])}
    </span>
  );

  const targetLine = goal !== null && goal >= 0 && (
    <div
      aria-hidden="true"
      style={{ [horizontal ? "left" : "bottom"]: `${share(goal, axis.max)}%` }}
      className={cn(
        "pointer-events-none absolute z-[1] border-dashed border-(--ui-fg-muted)",
        horizontal
          ? "inset-y-0 border-y-0 border-r-0 border-l-2"
          : "inset-x-0 border-x-0 border-b-0 border-t-2",
      )}
    >
      {targetLabel && (
        <span
          className={cn(
            tickText,
            "absolute rounded-[0.25rem] bg-(--ui-bg) px-1 whitespace-nowrap",
            horizontal ? "top-0 left-1" : "right-0 bottom-0.5",
          )}
        >
          {targetLabel} {fmt(goal)}
        </span>
      )}
    </div>
  );

  return (
    <figure
      ref={ref}
      aria-label={label}
      className={cn("m-0 flex min-w-0 flex-col gap-3", wrapperClassName)}
      {...accent(color, style)}
      {...props}
    >
      {many && (
        <Legend
          items={defs.map((s) => ({
            key: s.key,
            name: s.name,
            color: s.color,
          }))}
        />
      )}

      {!horizontal ? (
        <div>
          <div className="flex gap-2 py-2">
            <div aria-hidden="true" className="relative w-10 shrink-0">
              {axis.ticks.map((t) => (
                <span
                  key={t}
                  style={{ bottom: `${share(t, axis.max)}%` }}
                  className={cn(tickText, "absolute right-0 translate-y-1/2")}
                >
                  {formatTick(t, axis.max, locale)}
                </span>
              ))}
            </div>
            <div
              className={cn(
                "relative min-w-0 flex-1 max-sm:h-56 sm:h-64",
                className,
              )}
            >
              {axis.ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden="true"
                  style={{ bottom: `${share(t, axis.max)}%` }}
                  className={cn(
                    grid,
                    "inset-x-0 border-t",
                    t === 0 && "border-(--ui-border)",
                  )}
                />
              ))}
              {targetLine}
              <div className="absolute inset-0 flex">
                {rows.map((row, i) => (
                  <div
                    key={row.id}
                    {...markProps(row, i)}
                    className={cn(
                      markClass,
                      "flex h-full flex-1 items-end justify-center",
                    )}
                  >
                    {stacked ? (
                      <span
                        style={{ height: `${share(row.total, axis.max)}%` }}
                        className="relative flex w-full max-w-6 flex-col-reverse gap-0.5"
                      >
                        {stackOf(row)}
                        {showValues && row.total > 0 && (
                          <span className="absolute bottom-full left-1/2 mb-0.5 -translate-x-1/2">
                            {valueText(row)}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="flex h-full w-full items-end justify-center gap-0.5">
                        {row.values.map((v, k) => (
                          <span
                            key={defs[k].key}
                            className="relative flex h-full w-full max-w-6 min-w-1 flex-1 items-end"
                          >
                            {bar(v, k, true)}
                            {showValues && v > 0 && (
                              <span
                                style={{
                                  bottom: `calc(${share(v, axis.max)}% + 0.125rem)`,
                                }}
                                className="absolute left-1/2 -translate-x-1/2"
                              >
                                {valueText({ values: [v] })}
                              </span>
                            )}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                ))}
                {tip && (
                  <ChartTip
                    title={tip.title}
                    rows={tip.rows}
                    style={{
                      bottom: `${Math.min(topPercent, 80)}%`,
                      left: `${((active + 0.5) / rows.length) * 100}%`,
                      translate:
                        (active + 0.5) / rows.length < 0.2
                          ? "0 -0.5rem"
                          : (active + 0.5) / rows.length > 0.8
                            ? "-100% -0.5rem"
                            : "-50% -0.5rem",
                    }}
                  />
                )}
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="flex gap-2">
            <span className="w-10 shrink-0" />
            <div className="flex min-w-0 flex-1">
              {rows.map((row) => (
                <span
                  key={row.id}
                  title={String(row.label)}
                  className={cn(
                    tickText,
                    "min-w-0 flex-1 truncate px-0.5 text-center",
                  )}
                >
                  {row.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="pr-4">
          <div className={cn("grid gap-x-2", LABELS)}>
            <div aria-hidden="true" className="flex flex-col">
              {rows.map((row) => (
                <span
                  key={row.id}
                  title={String(row.label)}
                  style={{ height: `${rowRem}rem` }}
                  className="flex min-w-0 items-center truncate max-sm:text-xs sm:text-sm text-(--ui-fg-label)"
                >
                  <span className="truncate">{row.label}</span>
                </span>
              ))}
            </div>
            <div className={cn("relative min-w-0", className)}>
              {axis.ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden="true"
                  style={{ left: `${share(t, axis.max)}%` }}
                  className={cn(
                    grid,
                    "inset-y-0 border-l",
                    t === 0 && "border-(--ui-border)",
                  )}
                />
              ))}
              {targetLine}
              <div className="relative flex flex-col">
                {rows.map((row, i) => (
                  <div
                    key={row.id}
                    {...markProps(row, i)}
                    style={{ height: `${rowRem}rem` }}
                    className={cn(markClass, "flex items-center")}
                  >
                    {stacked ? (
                      <span
                        style={{ width: `${share(row.total, axis.max)}%` }}
                        className="flex h-5 items-stretch gap-0.5"
                      >
                        {stackOf(row)}
                      </span>
                    ) : (
                      <span className="flex w-full flex-col gap-0.5">
                        {row.values.map((v, k) => (
                          <span
                            key={defs[k].key}
                            className={cn(
                              "relative flex items-center",
                              many ? "h-4" : "h-5",
                            )}
                          >
                            {bar(v, k, true)}
                            {showValues && (
                              <span
                                style={{
                                  left: `calc(${share(v, axis.max)}% + 0.25rem)`,
                                }}
                                className="absolute"
                              >
                                {valueText({ values: [v] })}
                              </span>
                            )}
                          </span>
                        ))}
                      </span>
                    )}
                    {stacked && showValues && (
                      <span
                        style={{
                          left: `calc(${share(row.total, axis.max)}% + 0.25rem)`,
                        }}
                        className="absolute"
                      >
                        {valueText(row)}
                      </span>
                    )}
                  </div>
                ))}
                {tip && (
                  <ChartTip
                    title={tip.title}
                    rows={tip.rows}
                    style={{
                      top: `${active * rowRem}rem`,
                      left: `calc(${Math.min(topPercent, 65)}% + 0.5rem)`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
          <div aria-hidden="true" className={cn("grid gap-x-2", LABELS)}>
            <span />
            <div className="relative h-5">
              {axis.ticks.map((t) => (
                <span
                  key={t}
                  style={{ left: `${share(t, axis.max)}%` }}
                  className={cn(tickText, "absolute top-1 -translate-x-1/2")}
                >
                  {formatTick(t, axis.max, locale)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <DataTableView
        caption={label}
        head={["", ...defs.map((s) => s.name ?? valueLabel)]}
        rows={rows.map((r) => [r.label, ...r.values.map((v) => fmt(v))])}
      />
    </figure>
  );
});

export default BarChart;
