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
import {
  defaultAnnouncements,
  insertIndex,
  isItem,
  moveItem,
  sameOrder,
} from "./order";
import { Grip, handleClass } from "./Grip";
import { useLabels } from "../../lib/labels";

/**
 * Sortable: a list whose items you reorder by dragging their handle, or with
 * the keyboard. `className` lands on the <ul>; `itemClassName` on each row.
 *
 * It is controlled: `items` is an array of objects with an `id` (a string or
 * number, unique; others are skipped) and `onChange(items)` gets the new order
 * when an item is dropped, so keep it in state. `renderItem(item, { index,
 * dragging })` draws the content of a row (the label by default).
 *
 * Mouse, touch and pen: press the handle and drag; the others make room as you
 * pass them. Keyboard: Tab to a handle, Space or Enter picks the item up,
 * Arrow Up / Down move it, Space or Enter drops it, Escape (or leaving the
 * handle) puts it back. A live region reads out each step: `getLabel(item)`
 * names an item (its `label` by default), `handleLabel(item)` names the handle
 * and `announcements` replaces the sentences ({ pickUp, move, drop, cancel }).
 * The list does not scroll by itself while you drag near the edge of the screen.
 *
 * State attributes: data-dragging on the row that is being moved.
 */
const Sortable = /* @__PURE__ */ forwardRef(function Sortable(
  {
    items = [],
    onChange,
    renderItem,
    getLabel = (item) => String(item.label ?? item.id),
    handleLabel,
    announcements,
    className = "",
    itemClassName = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels(
    "Sortable",
    { handleLabel: (item) => `Reorder ${getLabel(item)}` },
    { handleLabel },
  );
  const say = {
    ...defaultAnnouncements,
    ...t.announcements,
    ...announcements,
  };
  const list = useMemo(
    () => (Array.isArray(items) ? items.filter(isItem) : []),
    [items],
  );
  const byId = useMemo(() => new Map(list.map((i) => [i.id, i])), [list]);
  const [drag, setDrag] = useState(null); // { id, mode, order }
  const [message, setMessage] = useState("");
  const rows = useRef(new Map());
  const handles = useRef(new Map());

  const order = drag ? drag.order : list.map((i) => i.id);
  const shown = order.map((id) => byId.get(id)).filter(Boolean);

  // After a keyboard move the row is rebuilt in a new place: keep the focus.
  useLayoutEffect(() => {
    if (drag?.mode === "keyboard") handles.current.get(drag.id)?.focus();
  }, [drag]);

  function finish(commit) {
    if (!drag) return;
    const start = list.map((i) => i.id);
    const item = byId.get(drag.id);
    const label = item ? getLabel(item) : "";
    const final = commit ? drag.order : start;
    setDrag(null);
    if (commit && !sameOrder(final, start))
      onChange?.(final.map((id) => byId.get(id)));
    setMessage(
      commit
        ? say.drop(label, final.indexOf(drag.id) + 1, final.length)
        : say.cancel(label),
    );
  }

  function onPointerDown(e, item) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.currentTarget.focus();
    setDrag({ id: item.id, mode: "pointer", order: list.map((i) => i.id) });
  }

  function onPointerMove(e) {
    if (drag?.mode !== "pointer") return;
    const others = drag.order.filter((id) => id !== drag.id);
    const middles = others.map((id) => {
      const r = rows.current.get(id)?.getBoundingClientRect();
      return r ? r.top + r.height / 2 : Infinity;
    });
    const to = insertIndex(middles, e.clientY);
    const from = drag.order.indexOf(drag.id);
    if (to !== from)
      setDrag({ ...drag, order: moveItem(drag.order, from, to) });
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

  function onKeyDown(e, item) {
    const label = getLabel(item);
    if (!drag) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        const ids = list.map((i) => i.id);
        setDrag({ id: item.id, mode: "keyboard", order: ids });
        setMessage(say.pickUp(label, ids.indexOf(item.id) + 1, ids.length));
      }
      return;
    }
    if (drag.id !== item.id) return;
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const from = drag.order.indexOf(drag.id);
      const next = moveItem(
        drag.order,
        from,
        from + (e.key === "ArrowUp" ? -1 : 1),
      );
      if (next !== drag.order) {
        setDrag({ ...drag, order: next });
        setMessage(say.move(label, next.indexOf(drag.id) + 1, next.length));
      }
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      finish(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      finish(false);
    }
  }

  return (
    <>
      <ul
        ref={ref}
        className={cn("m-0 grid list-none gap-2 p-0", className)}
        {...accent(color, style)}
        {...props}
      >
        {shown.map((item, index) => {
          const dragging = drag?.id === item.id;
          return (
            <li
              key={String(item.id)}
              ref={(node) => {
                if (node) rows.current.set(item.id, node);
                else rows.current.delete(item.id);
              }}
              data-dragging={dragging ? "" : undefined}
              className={cn(
                "m-0 box-border flex list-none items-center gap-2 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) px-2 py-2 text-(--ui-fg) max-sm:text-xs sm:text-sm",
                dragging && "shadow-md ring-2 ring-(--ui-primary)",
                itemClassName,
              )}
            >
              <button
                type="button"
                ref={(node) => {
                  if (node) handles.current.set(item.id, node);
                  else handles.current.delete(item.id);
                }}
                aria-label={t.handleLabel(item)}
                aria-pressed={dragging ? "true" : "false"}
                onPointerDown={(e) => onPointerDown(e, item)}
                onKeyDown={(e) => onKeyDown(e, item)}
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
              <div className="min-w-0 flex-1 wrap-anywhere">
                {renderItem
                  ? renderItem(item, { index, dragging })
                  : getLabel(item)}
              </div>
            </li>
          );
        })}
      </ul>
      <div aria-live="assertive" role="status" className="sr-only">
        {message}
      </div>
    </>
  );
});

export default Sortable;
