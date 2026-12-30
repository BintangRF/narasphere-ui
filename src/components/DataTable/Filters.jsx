import { useId, useState } from "react";
import Button from "../Button";
import Dialog from "../Dialog";
import Input from "../Input";
import Select from "../Select";
import { XIcon } from "../../lib/icons";
import { optionLabel } from "./filterDefs.js";

const asText = (v) => (v === undefined || v === null ? "" : String(v));

/** The control of one column filter. Built-in types are here; others bring theirs. */
function FilterControl({ column, value, onChange, id, labels }) {
  const def = column.filterDef;
  const label = typeof column.header === "string" ? column.header : column.key;

  if (def.Control) {
    const Control = def.Control;
    return (
      <Control
        id={id}
        value={value}
        onChange={onChange}
        column={column}
        label={label}
        labels={labels}
      />
    );
  }
  if (def.type === "select") {
    return (
      <Select
        id={id}
        label={label}
        value={asText(value)}
        onChange={(e) => onChange(e.target.value)}
        options={[
          { value: "", label: column.filterAllLabel ?? labels.all },
          ...(column.filterOptions ?? []).map((o) => ({
            value: String(o.value),
            label: String(o.label ?? o.value),
          })),
        ]}
      />
    );
  }
  if (def.type === "boolean") {
    return (
      <Select
        id={id}
        label={label}
        value={value === true ? "true" : value === false ? "false" : ""}
        onChange={(e) =>
          onChange(
            e.target.value === "" ? undefined : e.target.value === "true",
          )
        }
        options={[
          { value: "", label: column.filterAllLabel ?? labels.all },
          { value: "true", label: column.trueLabel ?? labels.yes },
          { value: "false", label: column.falseLabel ?? labels.no },
        ]}
      />
    );
  }
  if (def.type === "number") {
    const range = value ?? {};
    const set = (key, text) => {
      const next = { ...range, [key]: text };
      onChange(next);
    };
    return (
      <fieldset className="m-0 min-w-0 border-0 p-0 sm:col-span-2">
        <legend className="mb-1.5 p-0 font-medium text-(--ui-fg-label) max-sm:text-xs sm:text-sm">
          {label}
        </legend>
        <div className="grid grid-cols-2 gap-2">
          <Input
            id={id}
            type="number"
            inputMode="decimal"
            aria-label={`${label}, ${column.minLabel ?? labels.minimum}`}
            placeholder={column.minLabel ?? labels.min}
            value={asText(range.min)}
            onChange={(e) => set("min", e.target.value)}
          />
          <Input
            type="number"
            inputMode="decimal"
            aria-label={`${label}, ${column.maxLabel ?? labels.maximum}`}
            placeholder={column.maxLabel ?? labels.max}
            value={asText(range.max)}
            onChange={(e) => set("max", e.target.value)}
          />
        </div>
      </fieldset>
    );
  }
  return (
    <Input
      id={id}
      label={label}
      value={asText(value)}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/**
 * The filters of the table, in a dialog. It keeps its own draft and applies it
 * all at once (the button, or Enter), so one change of the filters is one step
 * in the history, not one per keystroke. Closing it any other way (Escape, the
 * backdrop, the close button) throws the draft away, and it starts again from
 * what is applied each time it opens.
 */
export function FilterDialog({ trigger, columns, filters, onApply, labels }) {
  const uid = useId();
  const formId = `${uid}-form`;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(filters);
  }
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));

  function submit(e) {
    e.preventDefault();
    onApply(draft);
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title={labels.filters}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onApply({});
              setOpen(false);
            }}
          >
            {labels.clearAll}
          </Button>
          <Button type="submit" form={formId}>
            {labels.apply}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={submit}
        className="m-0 grid gap-4 max-sm:grid-cols-1 sm:grid-cols-2"
      >
        {columns.map((col) => (
          <FilterControl
            key={col.key}
            id={`${uid}-${col.key}`}
            column={col}
            value={draft[col.key]}
            onChange={(v) => set(col.key, v)}
            labels={labels}
          />
        ))}
      </form>
    </Dialog>
  );
}

const chip =
  "m-0 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) px-2 py-1 font-[inherit] text-(--ui-fg) transition-colors max-sm:text-xs sm:text-xs hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)";

/** One removable chip for each active filter, and the search. */
export function ActiveFilters({
  columns,
  filters,
  search,
  onRemove,
  onRemoveSearch,
  onClearAll,
  labels,
}) {
  const items = columns
    .filter((c) => filters[c.key] !== undefined)
    .map((c) => {
      const name = typeof c.header === "string" ? c.header : c.key;
      return {
        key: c.key,
        text: `${name}: ${c.filterDef.summary ? c.filterDef.summary(filters[c.key], c, labels) : optionLabel(c, filters[c.key])}`,
      };
    });
  const count = items.length + (search ? 1 : 0);
  if (count === 0) return null;
  return (
    <ul
      aria-label={labels.activeFilters}
      className="m-0 flex list-none flex-wrap items-center gap-2 p-0"
    >
      {search ? (
        <li className="m-0 min-w-0">
          <button type="button" className={chip} onClick={onRemoveSearch}>
            <span className="truncate">{`${labels.search}: ${search}`}</span>
            <XIcon className="size-3 shrink-0" />
            <span className="sr-only">{labels.remove}</span>
          </button>
        </li>
      ) : null}
      {items.map((item) => (
        <li key={item.key} className="m-0 min-w-0">
          <button
            type="button"
            className={chip}
            onClick={() => onRemove(item.key)}
          >
            <span className="truncate">{item.text}</span>
            <XIcon className="size-3 shrink-0" />
            <span className="sr-only">{labels.remove}</span>
          </button>
        </li>
      ))}
      <li className="m-0">
        <button
          type="button"
          onClick={onClearAll}
          className="m-0 cursor-pointer rounded-[0.25rem] border-0 bg-transparent p-1 font-[inherit] font-medium text-(--ui-primary) max-sm:text-xs sm:text-xs hover:underline focus-visible:outline-2 focus-visible:outline-(--ui-primary)"
        >
          {labels.clearAll}
        </button>
      </li>
    </ul>
  );
}
