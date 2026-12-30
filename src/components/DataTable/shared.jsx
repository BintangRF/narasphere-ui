// Small pieces that the table and the cards of DataTable both draw.
import { isValidElement } from "react";
import { MoreIcon } from "../../lib/icons";
import DropdownMenu from "../DropdownMenu";
import { isNil } from "./core.js";

export const nameOf = (col) =>
  typeof col.header === "string" ? col.header : col.key;

/** The text of a cell that has no `cell` function. */
export function plain(value, col, emptyText, locale, labels) {
  if (isNil(value)) return emptyText;
  if (isValidElement(value)) return value;
  if (typeof value === "boolean")
    return value
      ? (col.trueLabel ?? labels?.yes ?? "Yes")
      : (col.falseLabel ?? labels?.no ?? "No");
  if (value instanceof Date) return value.toLocaleDateString(locale);
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

// An icon button for the row: the same as iconButtonClass, with a color that
// reads well on the table (the library one is a placeholder gray).
export const iconButton =
  "relative before:absolute before:-inset-1 m-0 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[0.25rem] border-0 bg-transparent p-0.5 text-(--ui-fg-muted) transition-colors hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-50";

/** A click on one of these inside a row is theirs, not the row's. */
export const INTERACTIVE =
  "a,button,input,select,textarea,label,[role=menuitem]";

/**
 * How a group is named: `node` is what is drawn (the column's `groupLabel`,
 * else its cell, else the text of the value) and `name` the text for a label.
 */
export function groupName(col, group, index, labels, locale) {
  const { value } = group;
  const nil = isNil(value);
  const node = nil
    ? labels.emptyGroup
    : typeof col.groupLabel === "function"
      ? col.groupLabel(value, group.rows)
      : col.cell
        ? col.cell(value, group.rows[0], { index, group: true })
        : plain(value, col, labels.emptyGroup, locale, labels);
  const name =
    typeof node === "string" || typeof node === "number"
      ? String(node)
      : nil
        ? labels.emptyGroup
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);
  return { node, name };
}

/** The "..." menu of a row (`rowActions`). */
export function RowActions({ row, ctx }) {
  const items = ctx.rowActions(row);
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <DropdownMenu items={items} align="end" label={ctx.labels.rowActions}>
      <button
        type="button"
        aria-label={ctx.labels.rowActions}
        className={iconButton}
      >
        <MoreIcon />
      </button>
    </DropdownMenu>
  );
}
