// The phone layout of DataTable: each row is a card (`mobile="cards"`), the
// groups are headings between them, and a menu replaces the sort of the
// header. Plain parts, with no error boundary of their own.
import { Fragment, memo, useState } from "react";
import { cn } from "../../lib/cn";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
} from "../../lib/icons";
import Checkbox from "../Checkbox";
import Select from "../Select";
import {
  INTERACTIVE,
  RowActions,
  groupName,
  iconButton,
  plain,
} from "./shared.jsx";

const label =
  "text-xs font-medium tracking-wide text-(--ui-fg-muted) uppercase";
const line = "border-0 border-b border-dashed border-(--ui-border-subtle)";
const outline =
  "m-0 inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) font-[inherit] text-(--ui-fg) transition-colors hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50";

/** What one field shows: the column's cell, or the text of the value. */
function show(col, row, index, ctx) {
  const value = col.get(row);
  return col.cell
    ? col.cell(value, row, { index })
    : plain(value, col, ctx.emptyText, ctx.locale, ctx.labels);
}

function Field({ field, row, index, ctx }) {
  const { col, kind } = field;
  const node = show(col, row, index, ctx);
  if (kind === "title")
    return (
      <div className="mb-3">
        <dt className={label}>{col.header}</dt>
        <dd className="m-0 font-semibold wrap-anywhere text-(--ui-primary) max-sm:text-base sm:text-lg">
          {node}
        </dd>
      </div>
    );
  if (kind === "stack")
    return (
      <div className="mb-3">
        <dt className={cn(label, "mb-1")}>{col.header}</dt>
        <dd className="m-0 wrap-anywhere max-sm:text-sm sm:text-base">
          {node}
        </dd>
      </div>
    );
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 py-2 last:border-b-0",
        line,
      )}
    >
      <dt className={cn(label, "pt-0.5")}>{col.header}</dt>
      <dd
        className={cn(
          "m-0 min-w-0 text-right wrap-anywhere max-sm:text-sm sm:text-base",
          col.className,
        )}
      >
        {node}
      </dd>
    </div>
  );
}

/**
 * One row as a card. Like a table row it is memoized, and everything that is
 * not a primitive comes in `ctx`. `fields` come from cardLayout and `cap` is
 * how many show before "+N more".
 */
export const CardItem = /* @__PURE__ */ memo(function CardItem({
  row,
  id,
  index,
  fields,
  cap,
  selected,
  expanded,
  rowSelectable,
  extraClass,
  ctx,
}) {
  const [more, setMore] = useState(false);
  const { labels } = ctx;
  const hidden = fields.length - cap;
  const list = more ? fields : fields.slice(0, cap);
  const detailsId = `${ctx.uid}-${id}-details`;
  const top = ctx.selectable || ctx.renderExpanded || ctx.rowActions;
  return (
    <li
      data-row-id={id}
      data-selected={selected ? "" : undefined}
      onClick={
        ctx.onRowClick ? (e) => ctx.onRowClick(e, row, index) : undefined
      }
      className={cn(
        "m-0 box-border list-none rounded-[0.75rem] border border-solid border-(--ui-border) bg-(--ui-bg) p-4 text-(--ui-fg) transition-colors data-selected:bg-(--ui-primary-soft)",
        ctx.onRowClick && "cursor-pointer",
        extraClass,
      )}
    >
      {top && (
        <div className="mb-3 flex items-center gap-2">
          {ctx.selectable && (
            <Checkbox
              aria-label={labels.selectRow}
              checked={selected}
              disabled={!rowSelectable}
              onChange={() => ctx.toggleSelect(id)}
            />
          )}
          {ctx.renderExpanded && (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? detailsId : undefined}
              aria-label={expanded ? labels.collapseRow : labels.expandRow}
              onClick={() => ctx.toggleExpand(id)}
              className={iconButton}
            >
              {expanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
            </button>
          )}
          {ctx.rowActions && (
            <span className="ml-auto">
              <RowActions row={row} ctx={ctx} />
            </span>
          )}
        </div>
      )}
      <dl className="m-0">
        {list.map((field) => (
          <Field
            key={field.col.key}
            field={field}
            row={row}
            index={index}
            ctx={ctx}
          />
        ))}
      </dl>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={more}
          // The default texts are symbols: give those a name in words.
          aria-label={
            more
              ? labels.lessFields === "−"
                ? labels.lessFieldsAriaLabel
                : undefined
              : labels.moreFields(hidden) === `+${hidden}`
                ? labels.moreFieldsAriaLabel(hidden)
                : undefined
          }
          onClick={() => setMore((on) => !on)}
          className="m-0 mt-2 inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 font-[inherit] font-medium text-(--ui-fg-muted) hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) max-sm:text-xs sm:text-sm"
        >
          {more ? labels.lessFields : labels.moreFields(hidden)}
          {more ? <ChevronUpIcon /> : <ChevronDownIcon />}
        </button>
      )}
      {expanded && ctx.renderExpanded && (
        <div
          id={detailsId}
          className="mt-3 rounded-[0.5rem] bg-(--ui-bg-muted) p-3"
        >
          {ctx.renderExpanded(row)}
        </div>
      )}
    </li>
  );
});

/** The heading of a group between cards: fold, select all of it, name, count. */
export function CardGroup({
  col,
  group,
  run,
  collapsed,
  selection,
  onToggle,
  onSelect,
  ctx,
}) {
  const { labels } = ctx;
  const { node, name } = groupName(col, group, run.start, labels, ctx.locale);
  return (
    <li
      data-group={group.key}
      data-collapsed={collapsed ? "" : undefined}
      onClick={(e) => {
        if (!e.target.closest?.(INTERACTIVE)) onToggle();
      }}
      className="m-0 flex cursor-pointer list-none items-center gap-2 px-1 pt-2 font-medium"
    >
      <button
        type="button"
        aria-expanded={!collapsed}
        aria-label={
          collapsed ? labels.expandGroup(name) : labels.collapseGroup(name)
        }
        onClick={onToggle}
        className={iconButton}
      >
        {collapsed ? <ChevronRightIcon /> : <ChevronDownIcon />}
      </button>
      {ctx.selectable && selection !== null && (
        <Checkbox
          aria-label={labels.selectGroup(name)}
          checked={selection === "all"}
          indeterminate={selection === "some"}
          onChange={onSelect}
        />
      )}
      <span className="whitespace-nowrap">{node}</span>
      <span className="text-(--ui-fg-muted) tabular-nums max-sm:text-xs sm:text-sm">
        {group.rows.length}
      </span>
    </li>
  );
}

/**
 * Above the cards: a menu to choose the column to sort by (the headers are
 * not there to click), a button for the direction and, when rows can be
 * selected, a checkbox for the page.
 */
export function CardTools({
  columns,
  sort,
  labels,
  onSort,
  selectable,
  pageSelection,
  pageDisabled,
  onSelectPage,
}) {
  const sortable = columns.filter((c) => c.sortable !== false);
  const current = sort[0] ?? null;
  const pick = (key) =>
    onSort(key ? [{ key, dir: current?.dir ?? "asc" }] : []);
  const flip = () =>
    current &&
    onSort([{ key: current.key, dir: current.dir === "asc" ? "desc" : "asc" }]);
  if (sortable.length === 0 && !selectable) return null;
  return (
    <div className="flex items-center gap-2">
      {selectable && (
        <Checkbox
          aria-label={labels.selectPage}
          checked={pageSelection === "all"}
          indeterminate={pageSelection === "some"}
          disabled={pageDisabled}
          onChange={onSelectPage}
        />
      )}
      {sortable.length > 0 && (
        <Fragment>
          <Select
            aria-label={labels.sortLabel}
            value={current?.key ?? ""}
            onChange={(e) => pick(e.target.value)}
            wrapperClassName="min-w-0 flex-1"
            options={[
              { value: "", label: `${labels.sortLabel} ${labels.sortDefault}` },
              ...sortable.map((c) => ({
                value: c.key,
                label: `${labels.sortLabel} ${typeof c.header === "string" ? c.header : c.key}`,
              })),
            ]}
          />
          <button
            type="button"
            disabled={!current}
            aria-label={
              current?.dir === "desc"
                ? labels.sortAscending
                : labels.sortDescending
            }
            onClick={flip}
            className={cn(outline, "size-9")}
          >
            {current?.dir === "desc" ? <ArrowDownIcon /> : <ArrowUpIcon />}
          </button>
        </Fragment>
      )}
    </div>
  );
}
