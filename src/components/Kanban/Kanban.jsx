import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { Grip, handleClass } from "../Sortable/Grip";
import { cardContent } from "./cardContent";
import {
  defaultAnnouncements,
  findCard,
  insertIndex,
  isItem,
  moveCard,
  nearestColumn,
} from "../Sortable/order";
import { useLabels, useLocale } from "../../lib/labels";

const cleanColumns = (columns) =>
  (Array.isArray(columns) ? columns : []).filter(isItem).map((col) => ({
    ...col,
    items: Array.isArray(col.items) ? col.items.filter(isItem) : [],
  }));

/**
 * Kanban: columns of cards that you move within a column or to another one by
 * dragging a card's handle, or with the keyboard (a sales pipeline, a
 * production board). `className` lands on the board; `columnClassName` on each
 * column and `cardClassName` on each card.
 *
 * It is controlled: `columns` is an array of { id, title, items } and each item
 * is a card with an `id` (a string or number, unique across the whole board;
 * others are skipped). `onChange(columns)` gets the new board when a card is
 * dropped, so keep it in state. `renderColumnHeader(column)` draws the heading
 * (the `title` and the number of cards by default). `emptyText` shows in an
 * empty column.
 *
 * The card has a design of its own, or yours. Without `renderCard` it shows
 * what the card has: its `title` (or `label`), and, when they are there, a
 * `priority` badge, a `description`, `tags`, a `dueDate` and an `assignee`
 * ({ name, src }); a card with only a label is only that text. With
 * `renderCard(card, { column, dragging, content, handle })` you draw the
 * inside of the standard card (`content` is the built-in design, to use or to
 * add to). With `bareCards` as well, the standard card (border, background,
 * padding and the handle) is gone and `renderCard` draws all of it: put the
 * `handle` it gets in your design, or the card cannot be moved.
 *
 * Mouse, touch and pen: press a handle and drag over any column. Keyboard: Tab
 * to a handle, Space or Enter picks the card up, Arrow Up / Down move it in its
 * column, Arrow Left / Right to the next or previous column, Space or Enter
 * drops it, Escape (or leaving the handle) puts it back. A live region reads
 * out each step (`getLabel(card)`, `handleLabel(card)` and `announcements` can
 * be replaced). The board scrolls sideways when it is wider than the screen;
 * it does not scroll by itself while you drag near the edge.
 *
 * State attributes: data-dragging on the card that is being moved.
 */
const Kanban = /* @__PURE__ */ forwardRef(function Kanban(
  {
    columns = [],
    onChange,
    renderCard,
    bareCards = false,
    renderColumnHeader,
    emptyText,
    getLabel = (card) => String(card.title ?? card.label ?? card.id),
    handleLabel,
    announcements,
    className = "",
    columnClassName = "",
    cardClassName = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels(
    "Kanban",
    {
      emptyText: "No cards",
      handleLabel: (card) => `Move ${getLabel(card)}`,
    },
    { emptyText, handleLabel },
  );
  const say = {
    ...defaultAnnouncements,
    ...t.announcements,
    ...announcements,
  };
  const locale = useLocale();
  const clean = useMemo(() => cleanColumns(columns), [columns]);
  const [drag, setDrag] = useState(null); // { id, mode, columns }
  const [message, setMessage] = useState("");
  const lists = useRef(new Map());
  const cards = useRef(new Map());
  const handles = useRef(new Map());

  const board = drag ? drag.columns : clean;

  useLayoutEffect(() => {
    if (drag?.mode === "keyboard") handles.current.get(drag.id)?.focus();
  }, [drag]);

  function labelOf(id, source) {
    const at = findCard(source, id);
    return at ? getLabel(source[at.column].items[at.index]) : "";
  }

  function finish(commit) {
    if (!drag) return;
    const label = labelOf(drag.id, commit ? drag.columns : clean);
    const where = findCard(drag.columns, drag.id);
    const changed = commit && drag.columns !== clean;
    setDrag(null);
    if (changed) onChange?.(drag.columns);
    setMessage(
      commit && where
        ? say.drop(
            label,
            where.index + 1,
            drag.columns[where.column].items.length,
          )
        : say.cancel(label),
    );
  }

  function pickUp(e, card) {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.focus();
    setDrag({ id: card.id, mode: "pointer", columns: clean });
  }

  function onPointerMove(e) {
    if (drag?.mode !== "pointer") return;
    const rects = board.map((col) => {
      const r = lists.current.get(col.id)?.getBoundingClientRect();
      return r ?? { left: Infinity, right: Infinity };
    });
    const column = nearestColumn(rects, e.clientX);
    if (column < 0) return;
    const others = board[column].items.filter((c) => c.id !== drag.id);
    const middles = others.map((c) => {
      const r = cards.current.get(c.id)?.getBoundingClientRect();
      return r ? r.top + r.height / 2 : Infinity;
    });
    const next = moveCard(
      drag.columns,
      drag.id,
      column,
      insertIndex(middles, e.clientY),
    );
    if (next !== drag.columns) setDrag({ ...drag, columns: next });
  }

  // While a pointer drag lasts, follow the pointer on the window: the handle
  // can be rebuilt in another place (another column) and lose its capture.
  const latest = useRef({});
  latest.current = { move: onPointerMove, finish };
  const pointerDragging = drag?.mode === "pointer";
  useEffect(() => {
    if (!pointerDragging) return;
    const move = (e) => latest.current.move(e);
    const up = () => latest.current.finish(true);
    const cancel = () => latest.current.finish(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
    };
  }, [pointerDragging]);

  function onKeyDown(e, card) {
    const label = getLabel(card);
    if (!drag) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        const at = findCard(clean, card.id);
        setDrag({ id: card.id, mode: "keyboard", columns: clean });
        setMessage(
          say.pickUp(label, at.index + 1, clean[at.column].items.length),
        );
      }
      return;
    }
    if (drag.id !== card.id) return;
    const at = findCard(drag.columns, drag.id);
    let next = drag.columns;
    if (e.key === "ArrowUp")
      next = moveCard(next, drag.id, at.column, at.index - 1);
    else if (e.key === "ArrowDown")
      next = moveCard(next, drag.id, at.column, at.index + 1);
    else if (e.key === "ArrowLeft" && at.column > 0)
      next = moveCard(next, drag.id, at.column - 1, at.index);
    else if (e.key === "ArrowRight" && at.column < board.length - 1)
      next = moveCard(next, drag.id, at.column + 1, at.index);
    else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      finish(true);
      return;
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      finish(false);
      return;
    } else return;
    e.preventDefault();
    if (next === drag.columns) return;
    const now = findCard(next, drag.id);
    setDrag({ ...drag, columns: next });
    setMessage(
      now.column !== at.column
        ? say.moveTo(
            label,
            String(next[now.column].title ?? next[now.column].id),
            now.index + 1,
            next[now.column].items.length,
          )
        : say.move(label, now.index + 1, next[now.column].items.length),
    );
  }

  return (
    <>
      <div
        ref={ref}
        className={cn("flex items-start gap-3 overflow-x-auto pb-2", className)}
        {...accent(color, style)}
        {...props}
      >
        {board.map((col) => (
          <section
            key={String(col.id)}
            aria-label={String(col.title ?? col.id)}
            data-column={String(col.id)}
            className={cn(
              "box-border flex w-72 shrink-0 flex-col gap-2 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg-subtle) p-2",
              columnClassName,
            )}
          >
            <h3 className="m-0 flex items-center justify-between gap-2 px-1 max-sm:text-xs sm:text-sm font-semibold text-(--ui-fg)">
              {renderColumnHeader ? (
                renderColumnHeader(col)
              ) : (
                <>
                  <span className="min-w-0 wrap-anywhere">{col.title}</span>
                  <span className="shrink-0 font-normal text-(--ui-fg-muted) tabular-nums">
                    {col.items.length}
                  </span>
                </>
              )}
            </h3>
            <ul
              ref={(node) => {
                if (node) lists.current.set(col.id, node);
                else lists.current.delete(col.id);
              }}
              className="m-0 grid min-h-12 list-none content-start gap-2 p-0"
            >
              {col.items.length === 0 && (
                <li className="m-0 list-none rounded-[0.5rem] border border-dashed border-(--ui-border) py-4 text-center max-sm:text-xs sm:text-sm text-(--ui-fg-muted)">
                  {t.emptyText}
                </li>
              )}
              {col.items.map((card) => {
                const dragging = drag?.id === card.id;
                // `bareCards` only means something when you draw the card.
                const bare = bareCards && typeof renderCard === "function";
                const handle = (
                  <button
                    type="button"
                    ref={(node) => {
                      if (node) handles.current.set(card.id, node);
                      else handles.current.delete(card.id);
                    }}
                    aria-label={t.handleLabel(card)}
                    aria-pressed={dragging ? "true" : "false"}
                    onPointerDown={(e) => pickUp(e, card)}
                    onKeyDown={(e) => onKeyDown(e, card)}
                    onBlur={(e) =>
                      dragging &&
                      drag.mode === "keyboard" &&
                      e.relatedTarget &&
                      finish(false)
                    }
                    className={handleClass}
                  >
                    <Grip className="size-4" />
                  </button>
                );
                const content = cardContent(card, locale);
                const drawn = renderCard
                  ? renderCard(card, {
                      column: col,
                      dragging,
                      content,
                      handle: bare ? handle : null,
                    })
                  : content;
                return (
                  <li
                    key={String(card.id)}
                    ref={(node) => {
                      if (node) cards.current.set(card.id, node);
                      else cards.current.delete(card.id);
                    }}
                    data-dragging={dragging ? "" : undefined}
                    className={cn(
                      "m-0 list-none",
                      !bare &&
                        "box-border flex items-start gap-1 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) px-1.5 py-2 text-(--ui-fg) max-sm:text-xs sm:text-sm",
                      !bare &&
                        dragging &&
                        "shadow-md ring-2 ring-(--ui-primary)",
                      cardClassName,
                    )}
                  >
                    {bare ? (
                      drawn
                    ) : (
                      <>
                        {handle}
                        <div className="min-w-0 flex-1 wrap-anywhere">
                          {drawn}
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div aria-live="assertive" role="status" className="sr-only">
        {message}
      </div>
    </>
  );
});

export default Kanban;
