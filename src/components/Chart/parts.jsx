import { useRef, useState } from "react";
import { cn } from "../../lib/cn";

/**
 * One tab stop for a row of marks, moved with the arrow keys (and Home and
 * End), so a chart with twelve bars does not take twelve presses of Tab.
 * `ref(i)` goes on each mark, `tabIndex(i)` and `onKeyDown` too.
 */
export function useRoving(
  count,
  { next = ["ArrowRight", "ArrowDown"], prev = ["ArrowLeft", "ArrowUp"] } = {},
) {
  const [index, setIndex] = useState(0);
  const marks = useRef([]);
  const at = Math.min(index, Math.max(count - 1, 0));
  return {
    ref: (i) => (node) => {
      marks.current[i] = node;
    },
    tabIndex: (i) => (i === at ? 0 : -1),
    onKeyDown(e) {
      let to = null;
      if (next.includes(e.key)) to = Math.min(at + 1, count - 1);
      else if (prev.includes(e.key)) to = Math.max(at - 1, 0);
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = count - 1;
      if (to === null) return;
      e.preventDefault();
      setIndex(to);
      marks.current[to]?.focus();
    },
    onFocus: (i) => () => setIndex(i),
  };
}

/** The names of the series with their colors; shown for two series or more. */
export function Legend({ items, className }) {
  return (
    <ul
      className={cn(
        "m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-(--ui-fg-label)",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item.key} className="m-0 inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-[0.125rem]"
            style={{ background: item.color }}
          />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

/**
 * What a mark says when you point at it or focus it: the title, then each
 * series with a short line in its color, the value first and the name after.
 * It never takes the pointer, so it cannot get in the way.
 */
export function ChartTip({ title, rows, style, className }) {
  return (
    <div
      role="presentation"
      style={style}
      className={cn(
        "pointer-events-none absolute z-10 flex w-max max-w-48 flex-col gap-1 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) px-2.5 py-1.5 text-xs text-(--ui-fg) shadow-md",
        className,
      )}
    >
      {title != null && title !== "" && (
        <span className="text-(--ui-fg-muted) wrap-anywhere">{title}</span>
      )}
      {rows.map((row) => (
        <span key={row.key} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0.5 w-3 shrink-0 rounded-full"
            style={{ background: row.color }}
          />
          <span className="font-semibold tabular-nums">{row.value}</span>
          {row.name ? (
            <span className="text-(--ui-fg-muted) wrap-anywhere">
              {row.name}
            </span>
          ) : null}
        </span>
      ))}
    </div>
  );
}

/**
 * The table that says the same as the chart, for screen readers. It is how a
 * chart is read without seeing it, so it always has every value.
 */
export function DataTableView({ caption, head, rows }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h, i) => (
            <th key={i} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) =>
              j === 0 ? (
                <th key={j} scope="row">
                  {cell}
                </th>
              ) : (
                <td key={j}>{cell}</td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
