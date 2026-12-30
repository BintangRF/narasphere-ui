import { forwardRef, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { ChevronRightIcon } from "../../lib/icons";
import Checkbox from "../Checkbox";
import {
  addValues,
  movable,
  removeValues,
  splitOptions,
  toggleAll,
} from "./transfer";
import { useLabels } from "../../lib/labels";

const moveButton =
  "m-0 inline-flex cursor-pointer items-center justify-center rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) p-2 text-(--ui-fg) transition-colors hover:bg-(--ui-bg-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-(--ui-bg)";

function Side({ title, list, checked, setChecked, emptyText, listClassName }) {
  const usable = list.filter((o) => !o.disabled);
  const count = checked.filter((v) => list.some((o) => o.value === v)).length;
  return (
    <div className="flex min-w-0 flex-1 flex-col rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg)">
      <div className="flex items-center justify-between gap-2 border-0 border-b border-solid border-(--ui-border-subtle) px-3 py-2 max-sm:text-xs sm:text-sm">
        <Checkbox
          label={title}
          disabled={usable.length === 0}
          checked={usable.length > 0 && count === usable.length}
          indeterminate={count > 0 && count < usable.length}
          onChange={() => setChecked(toggleAll(list, checked))}
        />
        <span className="shrink-0 text-(--ui-fg-muted) tabular-nums">
          {count}/{list.length}
        </span>
      </div>
      <ul
        className={cn(
          "m-0 grid max-h-64 min-h-24 list-none content-start gap-1 overflow-y-auto p-3",
          listClassName,
        )}
      >
        {list.length === 0 && (
          <li className="m-0 list-none py-4 text-center text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
            {emptyText}
          </li>
        )}
        {list.map((o) => (
          <li key={String(o.value)} className="m-0 list-none">
            <Checkbox
              label={o.label}
              disabled={o.disabled}
              checked={checked.includes(o.value)}
              onChange={(e) =>
                setChecked(
                  e.target.checked
                    ? [...checked, o.value]
                    : checked.filter((v) => v !== o.value),
                )
              }
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * TransferList: two lists side by side and buttons to move options from one
 * to the other (give a role the permissions it can have). `className` lands on
 * the root; `listClassName` on each list (to change its height, `max-h-64`).
 *
 * options: [{ value, label, disabled }] (`value` is a string or number,
 * unique). `value` is the array of values on the right side, in the order they
 * were added; control it with `value` + `onChange(values)`, or uncontrolled
 * with `defaultValue`. Tick the options, then press the add or remove button.
 * The checkbox at the top of a list ticks all of its options that can move.
 * Disabled options stay where they are. On a phone the lists stack and the
 * buttons point down and up.
 *
 * Texts: `titles` ([left, right]), `addLabel`, `removeLabel`, `emptyText` and
 * `label` (the name of the whole group), so they can be translated.
 *
 * It is built from Checkbox and two buttons, so it has no state attributes of
 * its own.
 */
const TransferList = /* @__PURE__ */ forwardRef(function TransferList(
  {
    options = [],
    value,
    defaultValue = [],
    onChange,
    titles,
    addLabel,
    removeLabel,
    emptyText,
    label,
    className = "",
    listClassName = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const t = useLabels(
    "TransferList",
    {
      titles: ["Available", "Selected"],
      addLabel: "Add selected",
      removeLabel: "Remove selected",
      emptyText: "Nothing here",
    },
    { titles, addLabel, removeLabel, emptyText },
  );
  const values = Array.isArray(current) ? current : [];
  const { left, right } = splitOptions(options, values);
  const [leftChecked, setLeftChecked] = useState([]);
  const [rightChecked, setRightChecked] = useState([]);

  const toAdd = movable(left, leftChecked);
  const toRemove = movable(right, rightChecked);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      className={cn(
        "gap-3 max-sm:flex max-sm:flex-col sm:flex sm:flex-row sm:items-stretch",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      <Side
        title={t.titles[0]}
        list={left}
        checked={leftChecked}
        setChecked={setLeftChecked}
        emptyText={t.emptyText}
        listClassName={listClassName}
      />
      <div className="items-center justify-center gap-2 max-sm:flex max-sm:flex-row sm:flex sm:flex-col">
        <button
          type="button"
          aria-label={t.addLabel}
          title={t.addLabel}
          disabled={toAdd.length === 0}
          onClick={() => {
            setCurrent(addValues(values, toAdd));
            setLeftChecked([]);
          }}
          className={moveButton}
        >
          <ChevronRightIcon className="size-4 max-sm:rotate-90" />
        </button>
        <button
          type="button"
          aria-label={t.removeLabel}
          title={t.removeLabel}
          disabled={toRemove.length === 0}
          onClick={() => {
            setCurrent(removeValues(values, toRemove));
            setRightChecked([]);
          }}
          className={moveButton}
        >
          <ChevronRightIcon className="size-4 max-sm:-rotate-90 sm:rotate-180" />
        </button>
      </div>
      <Side
        title={t.titles[1]}
        list={right}
        checked={rightChecked}
        setChecked={setRightChecked}
        emptyText={t.emptyText}
        listClassName={listClassName}
      />
    </div>
  );
});

export default TransferList;
