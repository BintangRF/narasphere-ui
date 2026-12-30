import {
  Fragment,
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { accent } from "../../lib/accent";
import { useMediaQuery } from "../../lib/hooks";
import { cn } from "../../lib/cn";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  ColumnsIcon,
  DensityIcon,
  FilterIcon,
  GripIcon,
  GroupIcon,
} from "../../lib/icons";
import Button from "../Button";
import Checkbox from "../Checkbox";
import DropdownMenu from "../DropdownMenu";
import EmptyState from "../EmptyState";
import Pagination from "../Pagination";
import SearchInput from "../SearchInput";
import Skeleton from "../Skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFoot,
  TableHead,
  TableHeader,
  TableRow,
} from "../Table/Table";
import { clampPage, pageAfterResize, pagesFor } from "../Pagination/range.js";
import {
  buildSearchIndex,
  cardCap,
  cardLayout,
  cleanFilters,
  createDefaultState,
  filterRows,
  groupRows,
  clampWidth,
  makeCollator,
  moveKey,
  orderColumns,
  pageSlice,
  pinLayout,
  resolveColumns,
  runsOf,
  selectionState,
  setAllVisibility,
  sortRows,
  stepKey,
  toggleIds,
  toggleSort,
  viewPatch,
  widthRem,
  MAX_WIDTH,
  MIN_WIDTH,
} from "./core.js";
import { isDev, resolveFilter } from "./filterDefs.js";
import { ActiveFilters, FilterDialog } from "./Filters";
import { normalizeUrlOptions } from "./urlState.js";
import { useTableState } from "./useTableState.js";
import { CardGroup, CardItem, CardTools } from "./Cards.jsx";
import { ViewsMenu } from "./Views";
import {
  INTERACTIVE,
  RowActions,
  groupName,
  iconButton,
  nameOf,
  plain,
} from "./shared.jsx";
import { mergeLabels, useLocale, useSharedLabels } from "../../lib/labels";

const DEFAULT_LABELS = {
  search: "Search",
  searchPlaceholder: "Search…",
  filters: "Filters",
  columns: "Columns",
  selectAllColumns: "Select all",
  deselectAllColumns: "Deselect all",
  views: "Views",
  noViews: "No saved views",
  saveView: "Save current view",
  deleteView: "Delete a view",
  viewName: "Name",
  save: "Save",
  compactRows: "Compact rows",
  sortLabel: "Sort:",
  sortDefault: "Default",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  moreFields: (n) => `+${n}`,
  lessFields: "−",
  moreFieldsAriaLabel: (n) => `Show ${n} more`,
  lessFieldsAriaLabel: "Show less",
  groupBy: "Group by",
  collapseAllGroups: "Collapse all groups",
  expandAllGroups: "Expand all groups",
  emptyGroup: "No value",
  collapseGroup: (name) => `Collapse ${name}`,
  expandGroup: (name) => `Expand ${name}`,
  selectGroup: (name) => `Select all rows of ${name}`,
  selecting: "Selecting…",
  selectAllFailed: "Could not select all the rows",
  moveColumn: (name) => `Move column ${name}`,
  columnMoved: (name, place, count) =>
    `${name} moved to place ${place} of ${count}`,
  resizeColumn: (name) => `Resize column ${name}`,
  apply: "Apply filters",
  clearAll: "Clear all",
  remove: "Remove",
  activeFilters: "Active filters",
  emptyTitle: "No data",
  emptyFilteredTitle: "No results",
  emptyFilteredText: "Nothing matches your search or filters.",
  clearFilters: "Clear filters",
  errorTitle: "Could not load the data",
  retry: "Try again",
  selectRow: "Select row",
  selectPage: "Select all rows on this page",
  selected: (n) => `${n} selected`,
  selectAllRows: (n) => `Select all ${n} rows`,
  clearSelection: "Clear selection",
  expandRow: "Show details",
  collapseRow: "Hide details",
  rowActions: "Row actions",
  sorted: (name, dir) =>
    dir
      ? `Sorted by ${name}, ${dir === "asc" ? "ascending" : "descending"}`
      : "Sort removed",
  yes: "Yes",
  no: "No",
  all: "All",
  min: "Min",
  max: "Max",
  minimum: "minimum",
  maximum: "maximum",
  from: "from",
  to: "to",
};

const align = {
  start: "text-left",
  center: "text-center",
  end: "text-right",
};

const sizeStyle = (col) =>
  col.width || col.minWidth || col.maxWidth
    ? { width: col.width, minWidth: col.minWidth, maxWidth: col.maxWidth }
    : undefined;

// A pinned cell sticks to its edge and needs its own background, so what
// scrolls under it is hidden.
// The colors are the opaque twins of the see-through stripe and hover of a row.
// The resting color is a plain class, so hover and selected win over it.
const stickyData =
  "sticky z-[1] bg-(--ui-bg) group-hover/row:bg-[color-mix(in_oklab,var(--ui-fg)_8%,var(--ui-bg))] group-data-selected/row:bg-(--ui-primary-soft)";
const stripedStickyData = cn(
  stickyData.replace(" bg-(--ui-bg)", ""),
  "bg-[color-mix(in_oklab,var(--ui-fg)_4%,var(--ui-bg))]",
);
// Where a pinned column sticks: `left` or `right`, in rem from that edge. A
// pinned column that has a width in rem is exactly that wide (the others
// stick after it, so it cannot give way to the content or to the table).
const pinStyle = (pin) =>
  pin ? { [pin.side === "end" ? "right" : "left"]: `${pin.offset}rem` } : null;
const pinSize = (pin) =>
  pin?.width
    ? {
        width: `${pin.width}rem`,
        minWidth: `${pin.width}rem`,
        maxWidth: `${pin.width}rem`,
      }
    : null;
const cellStyle = (col, pin, fixed) =>
  fixed
    ? pinStyle(pin)
    : pin
      ? { ...(pinSize(pin) ?? sizeStyle(col)), ...pinStyle(pin) }
      : sizeStyle(col);
const LEAD = "w-12 min-w-12 max-w-12";

/**
 * One row. It is memoized: while the page stays the same, typing in the search
 * box or opening a menu does not render the rows again. Everything that is not
 * a primitive comes in `ctx`, which only changes when the table's props do.
 */
const DataRow = /* @__PURE__ */ memo(function DataRow({
  row,
  id,
  index,
  columns,
  selected,
  expanded,
  rowSelectable,
  extraClass,
  stripe,
  ctx,
}) {
  const lead = (ctx.selectable ? 1 : 0) + (ctx.renderExpanded ? 1 : 0);
  const expandedId = `${ctx.uid}-${id}-details`;
  const dense = ctx.dense;
  const pinned = stripe && !selected ? stripedStickyData : stickyData;
  const stuck = ctx.pinnedStart ? pinned : null;
  return (
    <Fragment>
      <TableRow
        selected={selected}
        data-row-id={id}
        onClick={
          ctx.onRowClick ? (e) => ctx.onRowClick(e, row, index) : undefined
        }
        className={cn(
          stripe && !selected && "bg-(--ui-fg)/4",
          ctx.onRowClick && "cursor-pointer",
          extraClass,
        )}
      >
        {ctx.renderExpanded && (
          <TableCell
            dense={dense}
            className={cn(LEAD, stuck)}
            style={ctx.pinnedStart ? { left: 0 } : undefined}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={expanded ? expandedId : undefined}
              aria-label={
                expanded ? ctx.labels.collapseRow : ctx.labels.expandRow
              }
              onClick={() => ctx.toggleExpand(id)}
              className={iconButton}
            >
              {expanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
            </button>
          </TableCell>
        )}
        {ctx.selectable && (
          <TableCell
            dense={dense}
            className={cn(LEAD, stuck)}
            style={
              ctx.pinnedStart
                ? { left: ctx.renderExpanded ? "3rem" : 0 }
                : undefined
            }
          >
            <Checkbox
              aria-label={ctx.labels.selectRow}
              checked={selected}
              disabled={!rowSelectable}
              onChange={() => ctx.toggleSelect(id)}
            />
          </TableCell>
        )}
        {columns.map((col) => {
          const value = col.get(row);
          const pin = ctx.pins[col.key];
          return (
            <TableCell
              key={col.key}
              align={col.align}
              dense={dense}
              style={cellStyle(col, pin, ctx.fixed)}
              className={cn(
                col.wrap === false && "truncate",
                ctx.fixed && "overflow-hidden",
                pin && pinned,
                typeof col.className === "function"
                  ? col.className(value, row, { index })
                  : col.className,
              )}
            >
              {col.cell
                ? col.cell(value, row, { index })
                : plain(value, col, ctx.emptyText, ctx.locale, ctx.labels)}
            </TableCell>
          );
        })}
        {ctx.rowActions && (
          <TableCell
            align="end"
            dense={dense}
            className={cn(LEAD, ctx.pinnedEnd && pinned)}
            style={ctx.pinnedEnd ? { right: 0 } : undefined}
          >
            <RowActions row={row} ctx={ctx} />
          </TableCell>
        )}
      </TableRow>
      {expanded && ctx.renderExpanded && (
        <tr id={expandedId}>
          <TableCell
            colSpan={columns.length + lead + (ctx.rowActions ? 1 : 0)}
            dense={dense}
            className="bg-(--ui-bg-muted)"
          >
            {ctx.renderExpanded(row)}
          </TableCell>
        </tr>
      )}
    </Fragment>
  );
});

/**
 * The buttons of the `actions` prop. An action is a button (`onClick`) or a
 * menu (`items`). While `onClick` returns a promise the button shows its
 * spinner and cannot be pressed again; `loading` and `disabled` can also come
 * from you (a number, or a function of the context).
 */
function Actions({ actions, ctx, iconOnlyOnPhone }) {
  const [pending, setPending] = useState(() => new Set());
  if (!Array.isArray(actions) || actions.length === 0 || !ctx) return null;

  const run = async (key, fn) => {
    const out = fn(ctx);
    if (!out || typeof out.then !== "function") return;
    setPending((set) => new Set(set).add(key));
    try {
      await out;
    } finally {
      setPending((set) => {
        const next = new Set(set);
        next.delete(key);
        return next;
      });
    }
  };
  const value = (v) => (typeof v === "function" ? v(ctx) : v);

  return actions.map((action, i) => {
    if (!action) return null;
    const key = action.id ?? String(i);
    const busy = pending.has(key) || !!value(action.loading);
    const off = !!value(action.disabled) || (busy && !!action.items);
    const content = (
      <>
        {action.icon}
        {!action.iconOnly &&
          (iconOnlyOnPhone && action.icon ? (
            <span className="max-sm:sr-only">{action.label}</span>
          ) : (
            action.label
          ))}
      </>
    );
    const button = (
      <Button
        key={key}
        variant={action.variant ?? "outline"}
        loading={busy && !action.items}
        disabled={off}
        aria-label={action.iconOnly ? action.label : undefined}
        title={action.iconOnly ? action.label : undefined}
        onClick={
          action.items || !action.onClick
            ? undefined
            : () => run(key, action.onClick)
        }
      >
        {content}
      </Button>
    );
    return action.items ? (
      <DropdownMenu
        key={key}
        label={action.label}
        align="end"
        items={action.items.map((entry) =>
          entry && typeof entry.onSelect === "function"
            ? { ...entry, onSelect: () => entry.onSelect(ctx) }
            : entry,
        )}
      >
        {button}
      </DropdownMenu>
    ) : (
      button
    );
  });
}

const stickyGroup = "sticky z-[1] bg-(--ui-bg-subtle)";

/**
 * The line that opens a group: the name and the number of rows, a button to
 * fold the group and (when rows can be selected) a checkbox for all of it.
 * `group` holds every row of the group, `run` the ones on this page. A column
 * with `groupSummary` shows its own cell, so the line reads like a subtotal.
 */
function GroupRow({
  col,
  group,
  run,
  collapsed,
  selection,
  onToggle,
  onSelect,
  columns,
  ctx,
  colCount,
  lead,
}) {
  const { labels, dense } = ctx;
  const { value } = group;
  const { node, name } = groupName(col, group, run.start, labels, ctx.locale);
  const summary = columns.some((c) => typeof c.groupSummary === "function");
  const first = (
    <div className="sticky left-0 z-[1] flex w-fit max-w-full items-center gap-2 bg-(--ui-bg-subtle) pr-2">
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
    </div>
  );
  return (
    <TableRow
      data-group={group.key}
      data-collapsed={collapsed ? "" : undefined}
      onClick={(e) => {
        if (!e.target.closest?.(INTERACTIVE)) onToggle();
      }}
      className="cursor-pointer"
    >
      <TableCell
        dense={dense}
        colSpan={summary ? lead + 1 : colCount}
        className="bg-(--ui-bg-subtle) font-medium"
      >
        {first}
      </TableCell>
      {summary &&
        columns.slice(1).map((c) => {
          const pin = ctx.pins[c.key];
          return (
            <TableCell
              key={c.key}
              align={c.align}
              dense={dense}
              style={cellStyle(c, pin, ctx.fixed)}
              className={cn(
                "bg-(--ui-bg-subtle) font-medium",
                ctx.fixed && "overflow-hidden",
                pin && stickyGroup,
              )}
            >
              {typeof c.groupSummary === "function"
                ? c.groupSummary({ rows: group.rows, value })
                : null}
            </TableCell>
          );
        })}
      {summary && ctx.rowActions && (
        <TableCell
          dense={dense}
          className={cn("bg-(--ui-bg-subtle)", ctx.pinnedEnd && stickyGroup)}
          style={ctx.pinnedEnd ? { right: 0 } : undefined}
        />
      )}
    </TableRow>
  );
}

function SortIcon({ dir }) {
  const Icon =
    dir === "asc"
      ? ArrowUpIcon
      : dir === "desc"
        ? ArrowDownIcon
        : ChevronsUpDownIcon;
  return (
    <Icon
      className={cn(
        "size-3.5 shrink-0",
        dir ? "text-(--ui-fg)" : "text-(--ui-fg-subtle)",
      )}
    />
  );
}

const noRows = [];
const noIndex = [];
const noWidths = {};
const rootRem = () =>
  parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

/**
 * DataTable: a table with search, per-column filters, sorting, pages, hidden
 * columns, selection and more. See the docs for each prop.
 */
const DataTable = /* @__PURE__ */ forwardRef(function DataTable(
  {
    columns,
    data,
    getRowId,
    mode = "client",
    rowCount,
    hasNextPage,
    loading = false,
    error,
    onRetry,

    state: controlledState,
    defaultState,
    onStateChange,
    urlState,

    pagination = true,
    pageSizes = [10, 25, 50, 100],
    maxPageSize = 1000,
    search = false,
    columnToggle = false,
    groupBy = false,
    actions,
    toolbar,
    views,
    onSaveView,
    onDeleteView,
    density = "comfortable",
    densityToggle = false,
    mobile = "table",
    cardFields = 6,
    columnReorder = false,
    columnResize = false,

    selectable = false,
    isRowSelectable,
    onSelectAll,
    bulkActions,
    renderExpanded,
    rowActions,
    onRowClick,
    rowClassName,
    striped = true,

    emptyState,
    emptyText = "—",
    stickyFirstColumn = false,
    label,
    caption,
    locale: localeProp,
    labels: labelOverrides,

    className = "",
    tableClassName,
    wrapperClassName,
    color,
    style,
    ...props
  },
  ref,
) {
  const sharedLabels = useSharedLabels("DataTable");
  const labels = useMemo(
    () => mergeLabels(DEFAULT_LABELS, sharedLabels, labelOverrides),
    [sharedLabels, labelOverrides],
  );
  const locale = useLocale(localeProp);
  const isServer = mode === "server";
  const rows = Array.isArray(data) ? data : noRows;
  const uid = useId();
  // On a phone `mobile="cards"` draws each row as a card, and the buttons of
  // the toolbar show only their icon (their label stays for a screen reader).
  const cardMode = mobile === "cards";
  const cards = useMediaQuery("(max-width: 39.9375rem)") && cardMode;
  const tip = (text) =>
    cardMode ? <span className="max-sm:sr-only">{text}</span> : text;

  const rcols = useMemo(
    () => resolveColumns(columns, resolveFilter, { groupable: !!groupBy }),
    [columns, groupBy],
  );
  const collator = useMemo(() => makeCollator(locale), [locale]);
  // The most rows a page can have: a bigger number is not offered, is not read
  // from the address, and a state that asks for more is brought down to it.
  const maxSize = Math.max(1, Math.trunc(Number(maxPageSize)) || 1000);
  const allowedSizes = Array.isArray(pageSizes)
    ? pageSizes.filter((n) => n >= 1 && n <= maxSize)
    : [];
  const sizeChoices = allowedSizes.length ? allowedSizes : null;
  const urlOptions = normalizeUrlOptions(urlState);

  const defaults = useMemo(
    () => ({
      ...createDefaultState(rcols, {
        pageSize: Math.min(sizeChoices?.[0] ?? 10, maxSize),
      }),
      ...defaultState,
    }),
    [rcols, sizeChoices, maxSize, defaultState],
  );
  const [st, commit] = useTableState({
    columns: rcols,
    defaults,
    pageSizes: sizeChoices ?? undefined,
    maxPageSize: maxSize,
    state: controlledState,
    onStateChange,
    urlOptions,
  });

  // The columns in the order the person chose (pinned ones at their edge),
  // the visible ones of them, and `stickyFirstColumn` as a pin on the first.
  const ordered = useMemo(
    () => orderColumns(rcols, st.columnOrder),
    [rcols, st.columnOrder],
  );
  const visible = useMemo(() => {
    const shown = ordered.filter((c) => st.columnVisibility[c.key] !== false);
    return stickyFirstColumn &&
      shown.length > 0 &&
      !shown.some((c) => c.pin === "start")
      ? shown.map((c, i) => (i === 0 ? { ...c, pin: "start" } : c))
      : shown;
  }, [ordered, st.columnVisibility, stickyFirstColumn]);
  const filterable = useMemo(() => rcols.filter((c) => c.filterDef), [rcols]);

  // ---- the rows: search and filters, then sort, then the page ----
  const deferredSearch = useDeferredValue(st.search);
  const deferredFilters = useDeferredValue(st.filters);
  const wantsIndex = !isServer && deferredSearch.trim() !== "";
  const indexBuilt = useRef(false);
  if (wantsIndex) indexBuilt.current = true;
  const index = useMemo(
    () =>
      !isServer && indexBuilt.current ? buildSearchIndex(rows, rcols) : noIndex,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, rcols, isServer, wantsIndex],
  );
  const filtered = useMemo(
    () =>
      isServer
        ? rows
        : filterRows(rows, rcols, {
            search: deferredSearch,
            filters: deferredFilters,
            index,
          }),
    [isServer, rows, rcols, deferredSearch, deferredFilters, index],
  );
  // Grouping by a column: with no sort of their own the groups come in the
  // order of that column, else in the order of the sorted rows.
  const groupCol = useMemo(
    () =>
      st.groupBy ? (rcols.find((c) => c.key === st.groupBy) ?? null) : null,
    [rcols, st.groupBy],
  );
  const sortNow = useMemo(
    () =>
      st.sort.length === 0 && groupCol
        ? [{ key: groupCol.key, dir: "asc" }]
        : st.sort,
    [st.sort, groupCol],
  );
  const sorted = useMemo(
    () => (isServer ? filtered : sortRows(filtered, sortNow, rcols, collator)),
    [isServer, filtered, sortNow, rcols, collator],
  );
  // The rows with the rows of a group together (a server gives one page, so
  // the groups are made of that page).
  const grouping = useMemo(() => {
    if (!groupCol) return null;
    const groups = groupRows(isServer ? rows : sorted, groupCol);
    return {
      groups,
      flat: groups.flatMap((g) => g.rows),
      byKey: new Map(groups.map((g) => [g.key, g])),
    };
  }, [groupCol, isServer, rows, sorted]);
  const listed = grouping ? grouping.flat : isServer ? rows : sorted;

  const paged = pagination !== false;
  const total = isServer
    ? Number.isFinite(Number(rowCount))
      ? Number(rowCount)
      : null
    : sorted.length;
  const pageCount = total === null ? null : pagesFor(total, st.pageSize);
  const page = pageCount === null ? st.page : clampPage(st.page, pageCount);

  const pageRows = useMemo(
    () => (isServer || !paged ? listed : pageSlice(listed, page, st.pageSize)),
    [isServer, paged, listed, page, st.pageSize],
  );

  useEffect(() => {
    if (st.pageSize > maxSize) commit({ pageSize: maxSize }, { replace: true });
  }, [st.pageSize, maxSize, commit]);

  // A page that does not exist (the address said page 99, or rows were
  // removed) goes to the last one, once the total is known.
  useEffect(() => {
    if (loading || pageCount === null || !paged) return;
    const last = Math.max(1, pageCount);
    if (st.page > last) commit({ page: last }, { replace: true });
  }, [loading, pageCount, paged, st.page, commit]);

  // ---- row ids and selection ----
  const getIdRef = useRef(getRowId);
  getIdRef.current = getRowId;
  // Without getRowId a row is known by its `id`, else by its place in `data`.
  const hasGetId = typeof getRowId === "function";
  const positions = useMemo(
    () => (hasGetId ? null : new Map(rows.map((r, i) => [r, i]))),
    [rows, hasGetId],
  );
  const idOf = useCallback(
    (row) =>
      String(
        getIdRef.current
          ? getIdRef.current(row)
          : (row?.id ?? positions?.get(row)),
      ),
    [positions],
  );
  const ids = useMemo(() => pageRows.map(idOf), [pageRows, idOf]);
  const selectedSet = useMemo(() => new Set(st.selection), [st.selection]);
  const selectableRef = useRef(isRowSelectable);
  selectableRef.current = isRowSelectable;
  const canSelect = useCallback(
    (row) =>
      selectableRef.current ? selectableRef.current(row) !== false : true,
    [],
  );
  // ---- groups: folded ones, and what each group on the page holds ----
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [seenGroup, setSeenGroup] = useState(st.groupBy);
  if (seenGroup !== st.groupBy) {
    setSeenGroup(st.groupBy);
    setCollapsed(new Set());
  }
  const runs = useMemo(
    () => (groupCol ? runsOf(pageRows, groupCol) : null),
    [groupCol, pageRows],
  );
  // A folded group is out of sight, so "select the page" leaves it alone.
  const pageIds = useMemo(() => {
    const out = [];
    if (!runs) {
      ids.forEach((id, i) => {
        if (canSelect(pageRows[i])) out.push(id);
      });
      return out;
    }
    for (const run of runs) {
      if (collapsed.has(run.key)) continue;
      run.rows.forEach((row, j) => {
        if (canSelect(row)) out.push(ids[run.start + j]);
      });
    }
    return out;
  }, [ids, pageRows, canSelect, runs, collapsed]);
  const groupIds = useMemo(() => {
    if (!runs || !grouping) return null;
    const map = new Map();
    for (const run of runs) {
      const g = grouping.byKey.get(run.key);
      map.set(run.key, g.rows.filter(canSelect).map(idOf));
    }
    return map;
  }, [runs, grouping, canSelect, idOf]);
  const toggleGroup = useCallback(
    (key) =>
      setCollapsed((set) => {
        const next = new Set(set);
        if (next.has(key)) next.delete(key);
        else next.add(key);
        return next;
      }),
    [],
  );
  const pageSelection = selectionState(selectedSet, pageIds);

  const toggleSelect = useCallback(
    (id) =>
      commit((s) => ({
        selection: toggleIds(s.selection, [id], !s.selection.includes(id)),
      })),
    [commit],
  );
  const togglePage = () =>
    commit((s) => ({
      selection: toggleIds(s.selection, pageIds, pageSelection !== "all"),
    }));
  const selectEverything = () =>
    commit({
      selection: toggleIds(
        st.selection,
        sorted.filter(canSelect).map(idOf),
        true,
      ),
    });

  const wantsRows =
    typeof bulkActions === "function" && st.selection.length > 0;
  const selectedRows = useMemo(
    () => (wantsRows ? rows.filter((r) => selectedSet.has(idOf(r))) : noRows),
    [wantsRows, rows, selectedSet, idOf],
  );

  // ---- what an action is given ----
  const hasActions = Array.isArray(actions) && actions.length > 0;
  const actionCtx = hasActions
    ? {
        state: st,
        rows: listed,
        pageRows,
        columns: visible,
        loading,
        setState: commit,
        // Read only when asked: it goes through every row.
        get selectedRows() {
          return rows.filter((r) => selectedSet.has(idOf(r)));
        },
      }
    : null;

  // ---- how much room rows take ----
  const [dense, setDense] = useState(density === "compact");
  const [seenDensity, setSeenDensity] = useState(density);
  if (seenDensity !== density) {
    setSeenDensity(density);
    setDense(density === "compact");
  }

  // ---- pinned columns, and the widths the person chose ----
  const lead = (selectable ? 1 : 0) + (renderExpanded ? 1 : 0);
  const widths = st.columnWidths ?? noWidths;
  const [live, setLive] = useState(null);
  const fixed =
    columnResize && (live !== null || Object.keys(widths).length > 0);
  const layout = useMemo(
    () => pinLayout(visible, widths, { lead, actions: !!rowActions }),
    [visible, widths, lead, rowActions],
  );
  const pinnedStart = visible.some((c) => c.pin === "start");
  const pinnedEnd = visible.some((c) => c.pin === "end");
  const missingKey = layout.missing.join();
  useEffect(() => {
    if (isDev && missingKey)
      console.warn(
        `DataTable: more than one column is pinned on the same side, so give each one (but the last) a \`width\` in rem: ${missingKey}.`,
      );
  }, [missingKey]);
  const tableRef = useRef(null);

  const [expanded, setExpanded] = useState(() => new Set());
  const toggleExpand = useCallback(
    (id) =>
      setExpanded((set) => {
        const next = new Set(set);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    [],
  );

  // ---- what the rows need, in one object that rarely changes ----
  const rowClickRef = useRef(onRowClick);
  rowClickRef.current = onRowClick;
  const hasRowClick = typeof onRowClick === "function";
  const onRowClickStable = useCallback((e, row, i) => {
    // A click on a link, a button or a field inside the row is theirs.
    if (
      e.target.closest?.("a,button,input,select,textarea,label,[role=menuitem]")
    )
      return;
    rowClickRef.current?.(row, e, i);
  }, []);
  const ctx = useMemo(
    () => ({
      uid,
      labels,
      locale,
      emptyText,
      selectable,
      renderExpanded,
      rowActions,
      dense,
      fixed,
      pins: layout.map,
      pinnedStart,
      pinnedEnd,
      toggleSelect,
      toggleExpand,
      onRowClick: hasRowClick ? onRowClickStable : null,
    }),
    [
      uid,
      labels,
      locale,
      emptyText,
      selectable,
      renderExpanded,
      rowActions,
      dense,
      fixed,
      layout,
      pinnedStart,
      pinnedEnd,
      toggleSelect,
      toggleExpand,
      hasRowClick,
      onRowClickStable,
    ],
  );

  // ---- the search box: it keeps its own text, and starts over only when the
  // search was changed from outside (the back button, "clear all") ----
  const sent = useRef(st.search);
  const searchKey = useRef(0);
  if (st.search !== sent.current) {
    sent.current = st.search;
    searchKey.current += 1;
  }

  // ---- actions ----
  const hasActive =
    st.search.trim() !== "" ||
    Object.keys(cleanFilters(st.filters, rcols)).length > 0;
  const clearAll = () => commit({ search: "", filters: {} });
  const sortBy = (key, multi) =>
    commit({ sort: toggleSort(st.sort, key, multi) });
  const [announce, setAnnounce] = useState("");

  const hideable = ordered.filter((c) => c.hideable !== false);
  const showViews = Array.isArray(views) || typeof onSaveView === "function";
  const groupable = ordered.filter((c) => c.groupable);
  const showToolbar =
    search ||
    filterable.length > 0 ||
    groupable.length > 0 ||
    columnToggle ||
    (Array.isArray(actions) && actions.length > 0) ||
    showViews ||
    densityToggle ||
    toolbar;

  // ---- select every row of the server's answer ----
  const [selecting, setSelecting] = useState(false);
  const [selectFailed, setSelectFailed] = useState(false);
  const askKey = useRef("");
  askKey.current = JSON.stringify([st.search, st.filters]);
  async function selectAllFromServer() {
    const asked = askKey.current;
    setSelecting(true);
    setSelectFailed(false);
    try {
      const list = await onSelectAll(st);
      // The search or filters changed while it was loading: that is another list.
      if (asked !== askKey.current) return;
      const found = Array.from(list ?? [], String);
      commit((s) => ({ selection: toggleIds(s.selection, found, true) }));
    } catch {
      setSelectFailed(true);
      setAnnounce(labels.selectAllFailed);
    } finally {
      setSelecting(false);
    }
  }

  // ---- moving a column: with the keyboard on its handle, or by dragging it ----
  const allKeys = ordered.map((c) => c.key);
  const shownKeys = visible.map((c) => c.key);
  const pinOf = new Map(rcols.map((c) => [c.key, c.pin ?? ""]));
  const [moving, setMoving] = useState(null);
  const refocus = useRef(null);
  useEffect(() => {
    const key = refocus.current;
    if (key === null) return;
    refocus.current = null;
    tableRef.current
      ?.querySelector(`[data-grip="${CSS.escape(key)}"]`)
      ?.focus();
  });
  function moveTo(key, target, place) {
    commit({ columnOrder: moveKey(allKeys, key, target) });
    const col = visible.find((c) => c.key === key);
    setAnnounce(labels.columnMoved(nameOf(col), place, visible.length));
  }
  function gripKey(e, key) {
    const delta = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!delta) return;
    e.preventDefault();
    const at = shownKeys.indexOf(key);
    const target = shownKeys[at + delta];
    if (target === undefined || pinOf.get(target) !== pinOf.get(key)) return;
    refocus.current = key;
    moveTo(key, target, at + delta + 1);
  }
  function gripMove(e) {
    if (!moving) return;
    const th = document.elementFromPoint(e.clientX, e.clientY)?.closest("th");
    const over = th?.dataset.col;
    if (
      over &&
      over !== moving.over &&
      tableRef.current?.contains(th) &&
      pinOf.get(over) === pinOf.get(moving.key)
    )
      setMoving({ key: moving.key, over });
  }
  function gripEnd(save) {
    const m = moving;
    setMoving(null);
    if (save && m && m.over !== m.key)
      moveTo(m.key, m.over, shownKeys.indexOf(m.over) + 1);
  }

  // ---- resizing a column: by dragging its edge, or with the arrow keys ----
  // The width of every column is read when the first one changes, so the
  // others stay as they are and the table grows, instead of squeezing them.
  const drag = useRef(null);
  function measure() {
    const out = {};
    const root = rootRem();
    tableRef.current?.querySelectorAll("thead th[data-col]").forEach((th) => {
      out[th.dataset.col] = clampWidth(th.getBoundingClientRect().width / root);
    });
    return out;
  }
  function resizeDown(e, key) {
    if (e.button) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const snap = { ...measure(), ...widths };
    drag.current = { key, x: e.clientX, from: snap[key], snap, next: snap };
    setLive(snap);
  }
  function resizeMove(e) {
    const d = drag.current;
    if (!d) return;
    d.next = {
      ...d.snap,
      [d.key]: clampWidth(d.from + (e.clientX - d.x) / rootRem()),
    };
    setLive(d.next);
  }
  function resizeEnd(save) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setLive(null);
    if (save && d.next !== d.snap) commit({ columnWidths: d.next });
  }
  function resizeKey(e, key) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const snap = { ...measure(), ...widths };
    commit({
      columnWidths: {
        ...snap,
        [key]: clampWidth(snap[key] + dir * (e.shiftKey ? 4 : 1)),
      },
    });
  }
  function resizeReset(key) {
    const next = { ...widths };
    delete next[key];
    commit({ columnWidths: next });
  }
  const activeCount = Object.keys(cleanFilters(st.filters, rcols)).length;

  // ---- the body ----
  const colCount = visible.length + lead + (rowActions ? 1 : 0);
  const firstLoad = loading && rows.length === 0;
  const failed = !!error && !loading;
  const hasFooter = visible.some((c) => typeof c.footer === "function");

  // What takes the place of the rows: the error, the skeleton or the empty
  // state. The table puts it in a cell, the cards in a box.
  let message = null;
  if (failed) {
    message = {
      alert: true,
      node: (
        <EmptyState
          title={labels.errorTitle}
          description={
            typeof error === "string"
              ? error
              : error instanceof Error
                ? error.message
                : isValidElement(error)
                  ? error
                  : undefined
          }
          action={
            onRetry ? (
              <Button variant="outline" onClick={onRetry}>
                {labels.retry}
              </Button>
            ) : undefined
          }
        />
      ),
    };
  } else if (firstLoad) {
    message = {
      node: (
        <Skeleton
          columns={Math.min(Math.max(cards ? 2 : colCount, 1), 12)}
          rows={Math.min(st.pageSize, 10)}
        />
      ),
    };
  } else if (pageRows.length === 0) {
    message = {
      node: emptyState ?? (
        <EmptyState
          title={hasActive ? labels.emptyFilteredTitle : labels.emptyTitle}
          description={hasActive ? labels.emptyFilteredText : undefined}
          action={
            hasActive ? (
              <Button variant="outline" onClick={clearAll}>
                {labels.clearFilters}
              </Button>
            ) : undefined
          }
        />
      ),
    };
  }

  let body;
  if (message) {
    body = (
      <tr>
        <TableCell
          colSpan={colCount}
          role={message.alert ? "alert" : undefined}
        >
          {message.node}
        </TableCell>
      </tr>
    );
  } else {
    const rowAt = (row, i) => (
      <DataRow
        key={ids[i]}
        row={row}
        id={ids[i]}
        index={i}
        columns={visible}
        selected={selectedSet.has(ids[i])}
        expanded={expanded.has(ids[i])}
        rowSelectable={canSelect(row)}
        extraClass={
          typeof rowClassName === "function"
            ? rowClassName(row, i)
            : rowClassName
        }
        stripe={striped && i % 2 === 1}
        ctx={ctx}
      />
    );
    body = runs
      ? runs.flatMap((run) => {
          const group = grouping.byKey.get(run.key);
          const folded = collapsed.has(run.key);
          const gids = groupIds.get(run.key);
          return [
            <GroupRow
              key={`g:${run.key}:${run.start}`}
              col={groupCol}
              group={group}
              run={run}
              collapsed={folded}
              selection={gids.length ? selectionState(selectedSet, gids) : null}
              onToggle={() => toggleGroup(run.key)}
              onSelect={() =>
                commit((s) => ({
                  selection: toggleIds(
                    s.selection,
                    gids,
                    selectionState(new Set(s.selection), gids) !== "all",
                  ),
                }))
              }
              columns={visible}
              ctx={ctx}
              colCount={colCount}
              lead={lead}
            />,
            ...(folded
              ? []
              : run.rows.map((row, j) => rowAt(row, run.start + j))),
          ];
        })
      : pageRows.map(rowAt);
  }

  // The same rows as cards, for a phone with mobile="cards".
  const cardFieldList = useMemo(
    () => (cards ? cardLayout(visible) : null),
    [cards, visible],
  );
  const cap = cardFieldList ? cardCap(cardFields, cardFieldList.length) : 0;
  let cardBody = null;
  if (cards && !message) {
    const cardAt = (row, i) => (
      <CardItem
        key={ids[i]}
        row={row}
        id={ids[i]}
        index={i}
        fields={cardFieldList}
        cap={cap}
        selected={selectedSet.has(ids[i])}
        expanded={expanded.has(ids[i])}
        rowSelectable={canSelect(row)}
        extraClass={
          typeof rowClassName === "function"
            ? rowClassName(row, i)
            : rowClassName
        }
        ctx={ctx}
      />
    );
    cardBody = runs
      ? runs.flatMap((run) => {
          const group = grouping.byKey.get(run.key);
          const folded = collapsed.has(run.key);
          const gids = groupIds.get(run.key);
          return [
            <CardGroup
              key={`g:${run.key}:${run.start}`}
              col={groupCol}
              group={group}
              run={run}
              collapsed={folded}
              selection={gids.length ? selectionState(selectedSet, gids) : null}
              onToggle={() => toggleGroup(run.key)}
              onSelect={() =>
                commit((s) => ({
                  selection: toggleIds(
                    s.selection,
                    gids,
                    selectionState(new Set(s.selection), gids) !== "all",
                  ),
                }))
              }
              ctx={ctx}
            />,
            ...(folded
              ? []
              : run.rows.map((row, j) => cardAt(row, run.start + j))),
          ];
        })
      : pageRows.map(cardAt);
  }

  const footerRows = hasFooter && pageRows.length > 0 && !failed && !firstLoad;

  return (
    <div
      ref={ref}
      aria-busy={loading || undefined}
      data-loading={loading ? "" : undefined}
      className={cn(
        "flex w-full min-w-0 max-w-full flex-col gap-3",
        wrapperClassName,
      )}
      {...accent(color, style)}
      {...props}
    >
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2">
          {search && (
            <SearchInput
              key={searchKey.current}
              aria-label={labels.search}
              placeholder={labels.searchPlaceholder}
              defaultValue={st.search}
              onSearch={(text) => {
                const next = text.trim();
                sent.current = next;
                commit({ search: next });
              }}
              wrapperClassName="min-w-0 max-sm:w-full sm:w-72"
            />
          )}
          {filterable.length > 0 && (
            <FilterDialog
              columns={filterable}
              filters={st.filters}
              labels={labels}
              trigger={
                <Button variant="outline">
                  <FilterIcon />
                  {tip(labels.filters)}
                  {activeCount > 0 && (
                    <span className="tabular-nums">({activeCount})</span>
                  )}
                </Button>
              }
              onApply={(draft) => {
                const next = {};
                for (const c of filterable) {
                  const raw = draft[c.key];
                  if (raw === undefined) continue;
                  const v = c.filterDef.normalize
                    ? c.filterDef.normalize(raw)
                    : raw;
                  if (!c.filterDef.isEmpty(v)) next[c.key] = v;
                }
                commit({ filters: next });
              }}
            />
          )}
          {groupable.length > 0 && (
            <DropdownMenu
              label={labels.groupBy}
              items={[
                ...groupable.map((c) => ({
                  type: "checkbox",
                  label: nameOf(c),
                  checked: st.groupBy === c.key,
                  closeOnSelect: true,
                  onCheckedChange: (on) => commit({ groupBy: on ? c.key : "" }),
                })),
                ...(grouping
                  ? [
                      { type: "separator" },
                      {
                        label: labels.collapseAllGroups,
                        onSelect: () =>
                          setCollapsed(
                            new Set(grouping.groups.map((g) => g.key)),
                          ),
                      },
                      {
                        label: labels.expandAllGroups,
                        onSelect: () => setCollapsed(new Set()),
                      },
                    ]
                  : []),
              ]}
            >
              <Button variant="outline">
                <GroupIcon />
                {tip(
                  `${labels.groupBy}${groupCol ? `: ${nameOf(groupCol)}` : ""}`,
                )}
              </Button>
            </DropdownMenu>
          )}
          {columnToggle && (
            <DropdownMenu
              label={labels.columns}
              items={[
                {
                  label: labels.selectAllColumns,
                  disabled: hideable.every(
                    (c) => st.columnVisibility[c.key] !== false,
                  ),
                  closeOnSelect: false,
                  onSelect: () =>
                    commit((s) => ({
                      columnVisibility: setAllVisibility(
                        ordered,
                        s.columnVisibility,
                        true,
                      ),
                    })),
                },
                {
                  label: labels.deselectAllColumns,
                  disabled:
                    ordered.filter(
                      (c) =>
                        setAllVisibility(ordered, st.columnVisibility, false)[
                          c.key
                        ] !== false,
                    ).length === visible.length,
                  closeOnSelect: false,
                  onSelect: () =>
                    commit((s) => ({
                      columnVisibility: setAllVisibility(
                        ordered,
                        s.columnVisibility,
                        false,
                      ),
                    })),
                },
                { type: "separator" },
                ...hideable.map((c) => {
                  const on = st.columnVisibility[c.key] !== false;
                  return {
                    type: "checkbox",
                    label: nameOf(c),
                    checked: on,
                    disabled: on && visible.length <= 1,
                    onCheckedChange: (checked) =>
                      commit((s) => {
                        const next = { ...s.columnVisibility };
                        if (checked) delete next[c.key];
                        else next[c.key] = false;
                        return { columnVisibility: next };
                      }),
                  };
                }),
              ]}
            >
              <Button variant="outline">
                <ColumnsIcon />
                {tip(labels.columns)}
              </Button>
            </DropdownMenu>
          )}
          {showViews && (
            <ViewsMenu
              iconOnly={cardMode}
              views={Array.isArray(views) ? views : noRows}
              state={st}
              columns={rcols}
              labels={labels}
              onApply={(view) => commit(viewPatch(view.state, rcols))}
              onSave={onSaveView}
              onDelete={onDeleteView}
            />
          )}
          {densityToggle && (
            <Button
              variant="outline"
              aria-pressed={dense}
              onClick={() => setDense((d) => !d)}
            >
              <DensityIcon />
              {tip(labels.compactRows)}
            </Button>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Actions
              actions={actions}
              ctx={actionCtx}
              iconOnlyOnPhone={cardMode}
            />
            {toolbar}
          </div>
        </div>
      )}

      <ActiveFilters
        columns={filterable}
        filters={st.filters}
        search={st.search.trim()}
        labels={labels}
        onRemove={(key) =>
          commit((s) => {
            const next = { ...s.filters };
            delete next[key];
            return { filters: next };
          })
        }
        onRemoveSearch={() => commit({ search: "" })}
        onClearAll={clearAll}
      />

      {selectable && st.selection.length > 0 && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[0.5rem] bg-(--ui-primary-soft) px-3 py-2 text-(--ui-fg) max-sm:text-xs sm:text-sm"
        >
          <span className="font-medium tabular-nums">
            {labels.selected(st.selection.length)}
          </span>
          {total !== null &&
            total > pageIds.length &&
            selectedSet.size < total &&
            (isServer ? typeof onSelectAll === "function" : true) && (
              <button
                type="button"
                disabled={selecting}
                onClick={isServer ? selectAllFromServer : selectEverything}
                className="m-0 cursor-pointer border-0 bg-transparent p-0 font-[inherit] font-medium text-(--ui-fg) underline disabled:cursor-wait disabled:no-underline disabled:opacity-60"
              >
                {selecting ? labels.selecting : labels.selectAllRows(total)}
              </button>
            )}
          {selectFailed && (
            <span className="text-(--ui-danger)">{labels.selectAllFailed}</span>
          )}
          <button
            type="button"
            onClick={() => commit({ selection: [] })}
            className="m-0 cursor-pointer border-0 bg-transparent p-0 font-[inherit] font-medium text-(--ui-fg) underline"
          >
            {labels.clearSelection}
          </button>
          {typeof bulkActions === "function" && (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {bulkActions({
                ids: st.selection,
                rows: selectedRows,
                clear: () => commit({ selection: [] }),
              })}
            </div>
          )}
        </div>
      )}

      {cards ? (
        <>
          <CardTools
            columns={visible}
            sort={st.sort}
            labels={labels}
            onSort={(sort) => commit({ sort })}
            selectable={selectable}
            pageSelection={pageSelection}
            pageDisabled={pageIds.length === 0}
            onSelectPage={togglePage}
          />
          {message ? (
            <div
              role={message.alert ? "alert" : undefined}
              className={cn(
                "box-border rounded-[0.75rem] border border-solid border-(--ui-border) bg-(--ui-bg) p-4",
                className,
              )}
            >
              {message.node}
            </div>
          ) : (
            <ul
              aria-label={label}
              className={cn(
                "m-0 flex list-none flex-col gap-3 p-0",
                loading && !firstLoad && "opacity-60 transition-opacity",
                className,
              )}
            >
              {cardBody}
            </ul>
          )}
        </>
      ) : (
        <Table
          striped={false}
          ref={tableRef}
          aria-label={label}
          className={className}
          tableClassName={cn(fixed && "table-fixed", tableClassName)}
        >
          {caption && <caption className="sr-only">{caption}</caption>}
          {fixed && (
            <colgroup>
              {renderExpanded && <col style={{ width: "3rem" }} />}
              {selectable && <col style={{ width: "3rem" }} />}
              {visible.map((col) => {
                const w = widthRem(col, live ?? widths);
                return (
                  <col
                    key={col.key}
                    style={w === null ? undefined : { width: `${w}rem` }}
                  />
                );
              })}
              {rowActions && <col style={{ width: "3rem" }} />}
            </colgroup>
          )}
          <TableHead>
            <tr>
              {renderExpanded && (
                <TableHeader
                  dense={dense}
                  className={cn(LEAD, pinnedStart && "left-0 z-20")}
                >
                  <span className="sr-only">{labels.expandRow}</span>
                </TableHeader>
              )}
              {selectable && (
                <TableHeader
                  dense={dense}
                  className={cn(LEAD, pinnedStart && "z-20")}
                  style={
                    pinnedStart
                      ? { left: renderExpanded ? "3rem" : 0 }
                      : undefined
                  }
                >
                  <Checkbox
                    aria-label={labels.selectPage}
                    checked={pageSelection === "all"}
                    indeterminate={pageSelection === "some"}
                    disabled={pageIds.length === 0}
                    onChange={togglePage}
                  />
                </TableHeader>
              )}
              {visible.map((col) => {
                const sort = st.sort.find((s) => s.key === col.key);
                const sortable = col.sortable !== false;
                const pin = layout.map[col.key];
                const name = nameOf(col);
                const grip = columnReorder && (
                  <button
                    type="button"
                    data-grip={col.key}
                    aria-label={labels.moveColumn(name)}
                    onKeyDown={(e) => gripKey(e, col.key)}
                    onPointerDown={(e) => {
                      if (e.button) return;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      setMoving({ key: col.key, over: col.key });
                    }}
                    onPointerMove={gripMove}
                    onPointerUp={() => gripEnd(true)}
                    onPointerCancel={() => gripEnd(false)}
                    className={cn(
                      iconButton,
                      "size-5 shrink-0 cursor-grab touch-none active:cursor-grabbing",
                    )}
                  >
                    <GripIcon className="size-3.5" />
                  </button>
                );
                return (
                  <TableHeader
                    key={col.key}
                    data-col={col.key}
                    dense={dense}
                    align={col.align}
                    aria-sort={
                      sortable
                        ? sort
                          ? sort.dir === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    style={cellStyle(col, pin, fixed)}
                    className={cn(
                      pin && "z-20",
                      fixed && "overflow-hidden",
                      moving?.key === col.key && "opacity-50",
                      moving &&
                        moving.over === col.key &&
                        moving.key !== col.key &&
                        "outline-2 -outline-offset-2 outline-(--ui-primary)",
                      col.headerClassName,
                    )}
                  >
                    <span
                      className={cn(
                        (grip || columnResize) &&
                          "inline-flex items-center gap-1",
                      )}
                    >
                      {grip}
                      {sortable ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            sortBy(col.key, e.shiftKey);
                            const after = toggleSort(
                              st.sort,
                              col.key,
                              e.shiftKey,
                            ).find((s) => s.key === col.key);
                            setAnnounce(labels.sorted(nameOf(col), after?.dir));
                          }}
                          className={cn(
                            "m-0 inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-[inherit] font-semibold text-(--ui-fg-label) hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
                          )}
                        >
                          {col.header}
                          <SortIcon dir={sort?.dir} />
                          {sort && st.sort.length > 1 && (
                            <span className="text-xs tabular-nums text-(--ui-fg-muted)">
                              {st.sort.indexOf(sort) + 1}
                            </span>
                          )}
                        </button>
                      ) : (
                        col.header
                      )}
                    </span>
                    {columnResize && (
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={labels.resizeColumn(name)}
                        aria-valuemin={MIN_WIDTH}
                        aria-valuemax={MAX_WIDTH}
                        aria-valuenow={(live ?? widths)[col.key] ?? undefined}
                        tabIndex={0}
                        onPointerDown={(e) => resizeDown(e, col.key)}
                        onPointerMove={resizeMove}
                        onPointerUp={() => resizeEnd(true)}
                        onPointerCancel={() => resizeEnd(false)}
                        onKeyDown={(e) => resizeKey(e, col.key)}
                        onDoubleClick={() => resizeReset(col.key)}
                        className="absolute inset-y-0 right-0 z-[1] w-1.5 cursor-col-resize touch-none select-none hover:bg-(--ui-primary-soft) focus-visible:bg-(--ui-primary) focus-visible:outline-hidden"
                      />
                    )}
                  </TableHeader>
                );
              })}
              {rowActions && (
                <TableHeader
                  dense={dense}
                  className={cn(LEAD, pinnedEnd && "z-20")}
                  style={pinnedEnd ? { right: 0 } : undefined}
                >
                  <span className="sr-only">{labels.rowActions}</span>
                </TableHeader>
              )}
            </tr>
          </TableHead>
          <TableBody
            className={cn(
              loading && !firstLoad && "opacity-60 transition-opacity",
            )}
          >
            {body}
          </TableBody>
          {footerRows && (
            <TableFoot>
              <TableRow>
                {Array.from({ length: lead }, (_, i) => (
                  <TableCell key={`lead-${i}`} />
                ))}
                {visible.map((col) => (
                  <TableCell key={col.key} align={col.align}>
                    {typeof col.footer === "function"
                      ? col.footer({
                          rows: pageRows,
                          allRows: isServer ? undefined : sorted,
                        })
                      : null}
                  </TableCell>
                ))}
                {rowActions && <TableCell />}
              </TableRow>
            </TableFoot>
          )}
        </Table>
      )}

      <span role="status" aria-live="polite" className="sr-only">
        {announce}
      </span>

      {paged && (total === null ? hasNextPage !== undefined : total > 0) && (
        <Pagination
          page={page}
          total={total ?? undefined}
          hasNextPage={total === null ? !!hasNextPage : undefined}
          pageSize={st.pageSize}
          pageSizes={sizeChoices ?? undefined}
          showSummary={total !== null}
          onChange={(p) => commit({ page: p })}
          onPageSizeChange={(size) =>
            commit({
              pageSize: size,
              page: pageAfterResize(page, st.pageSize, size),
            })
          }
        />
      )}
    </div>
  );
});

export default DataTable;
