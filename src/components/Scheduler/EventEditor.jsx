import { Fragment, useId, useState } from "react";
import Button from "../Button";
import DatePicker from "../DatePicker";
import Dialog from "../Dialog";
import Input from "../Input";
import Select from "../Select";
import Switch from "../Switch";
import Textarea from "../Textarea";
import TimePicker from "../TimePicker";
import {
  checkDraft,
  draftOf,
  finishDraft,
  moveStart,
  newDraft,
  timeText,
  withDay,
  withTime,
} from "./schedule";

/** The fields of the form when `fields` is not given, in this order. */
export const defaultFields = [
  "title",
  "allDay",
  "start",
  "end",
  "color",
  "notes",
];

const builtIn = new Set(defaultFields);
const COLORS = ["primary", "info", "success", "warning", "danger", "neutral"];

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `ev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const isEmpty = (v) => v === undefined || v === null || v === "";

/** The two lines of "date" and "time" that one end of an event needs. */
const dateTimeCols = (timed) => ({
  gridTemplateColumns: timed
    ? "minmax(0, 1fr) minmax(0, 8.5rem)"
    : "minmax(0, 1fr)",
});

/**
 * The form inside the Scheduler dialog: it adds an event or changes one. It
 * keeps its own draft, and only calls `onSave(event)` once the draft is valid,
 * so the events of the page do not change while the form is open.
 *
 * It is made again (a new `key`) each time it opens, so the draft always starts
 * from the event that was pressed.
 */
export default function EventEditor({
  open,
  onOpenChange,
  event,
  isNew,
  at,
  fields = defaultFields,
  text,
  locale,
  weekStartsOn,
  slotMinutes,
  validate,
  renderForm,
  onSave,
  onDelete,
  color,
}) {
  const formId = useId();
  const list = (Array.isArray(fields) ? fields : defaultFields).filter((f) =>
    typeof f === "string" ? builtIn.has(f) : f && f.name,
  );
  const [draft, setDraft] = useState(() => {
    const base = isNew
      ? { ...event, ...newDraft(at?.date, { timed: at?.timed, slotMinutes }) }
      : draftOf(event);
    for (const f of list) {
      if (typeof f !== "object" || !isEmpty(base[f.name])) continue;
      if (f.defaultValue !== undefined) base[f.name] = f.defaultValue;
      // A select with no placeholder shows its first option, so that is its value.
      else if (f.type === "select" && !f.placeholder && f.options?.length)
        base[f.name] = f.options[0].value;
    }
    return base;
  });
  const [tried, setTried] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const change = (patch) => setDraft((d) => ({ ...d, ...patch }));

  // What is wrong with the draft, by field name.
  const problems = {};
  for (const f of list) {
    if (f === "title" && isEmpty(draft.title?.toString().trim()))
      problems.title = text.required;
    if (
      typeof f === "object" &&
      f.required &&
      f.type !== "switch" &&
      isEmpty(draft[f.name])
    )
      problems[f.name] = text.required;
  }
  if (checkDraft(draft)) problems.end = text.endError;
  const hasProblems = Object.keys(problems).length > 0;
  const shown = (name) => (tried ? problems[name] : undefined);

  async function submit(e) {
    e.preventDefault();
    if (pending) return;
    setTried(true);
    if (hasProblems) return;
    const saved = finishDraft(draft, makeId());
    const message = validate?.(saved, { isNew });
    if (message) {
      setError(message);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onSave(saved);
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await onDelete(event);
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || String(err));
    } finally {
      setPending(false);
    }
  }

  const timed = !draft.allDay;

  // One end of the event: a day, and a time when it is not an all-day one.
  const endPicker = (which, label) => (
    <div
      role="group"
      aria-label={label}
      className="grid gap-3"
      style={dateTimeCols(timed)}
    >
      <DatePicker
        label={label}
        value={draft[which]}
        locale={locale}
        weekStartsOn={weekStartsOn}
        clearable={false}
        error={which === "end" ? shown("end") : undefined}
        onChange={(day) => {
          if (!day) return;
          setDraft((d) =>
            which === "start"
              ? moveStart(d, withDay(d.start, day))
              : { ...d, end: withDay(d.end, day) },
          );
        }}
      />
      {timed && (
        <TimePicker
          label={text.time}
          value={timeText(draft[which])}
          clearable={false}
          error={which === "end" && shown("end") ? true : undefined}
          onChange={(t) => {
            if (!t) return;
            setDraft((d) =>
              which === "start"
                ? moveStart(d, withTime(d.start, t))
                : { ...d, end: withTime(d.end, t) },
            );
          }}
        />
      )}
    </div>
  );

  const builtInField = {
    title: () => (
      <Input
        label={text.title}
        required
        value={draft.title ?? ""}
        error={shown("title")}
        onChange={(e) => change({ title: e.target.value })}
      />
    ),
    allDay: () => (
      <Switch
        label={text.allDay}
        checked={Boolean(draft.allDay)}
        onChange={(e) => change({ allDay: e.target.checked })}
      />
    ),
    start: () => <div>{endPicker("start", text.starts)}</div>,
    end: () => <div>{endPicker("end", text.ends)}</div>,
    color: () => (
      <Select
        label={text.color}
        value={draft.variant ?? "primary"}
        options={COLORS.map((v) => ({ value: v, label: text.colors[v] ?? v }))}
        onChange={(e) => change({ variant: e.target.value })}
      />
    ),
    notes: () => (
      <Textarea
        label={text.notes}
        rows={3}
        value={draft.notes ?? ""}
        onChange={(e) => change({ notes: e.target.value })}
      />
    ),
  };

  // A field you describe: { name, label, type, options, required, ... }.
  function customField(f) {
    const common = {
      label: f.label ?? f.name,
      hint: f.hint,
      required: f.required && f.type !== "switch",
      error: shown(f.name),
    };
    const value = draft[f.name];
    const set = (v) => change({ [f.name]: v });
    switch (f.type) {
      case "textarea":
        return (
          <Textarea
            {...common}
            rows={3}
            placeholder={f.placeholder}
            value={value ?? ""}
            onChange={(e) => set(e.target.value)}
          />
        );
      case "number":
        return (
          <Input
            {...common}
            type="number"
            placeholder={f.placeholder}
            value={value ?? ""}
            onChange={(e) =>
              set(e.target.value === "" ? undefined : Number(e.target.value))
            }
          />
        );
      case "select":
        return (
          <Select
            {...common}
            placeholder={f.placeholder}
            options={f.options ?? []}
            value={value ?? ""}
            onChange={(e) => set(e.target.value)}
          />
        );
      case "switch":
        return (
          <Switch
            label={f.label ?? f.name}
            description={f.hint}
            checked={Boolean(value)}
            onChange={(e) => set(e.target.checked)}
          />
        );
      case "date":
        return (
          <DatePicker
            {...common}
            placeholder={f.placeholder}
            locale={locale}
            weekStartsOn={weekStartsOn}
            value={value ?? null}
            onChange={(day) => set(day ?? undefined)}
          />
        );
      case "time":
        return (
          <TimePicker
            {...common}
            placeholder={f.placeholder}
            value={value ?? null}
            onChange={(t) => set(t ?? undefined)}
          />
        );
      default:
        return (
          <Input
            {...common}
            placeholder={f.placeholder}
            value={value ?? ""}
            onChange={(e) => set(e.target.value)}
          />
        );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isNew ? text.newEvent : text.editEvent}
      color={color}
      footer={
        <>
          {!isNew && onDelete && (
            <Button
              variant="danger"
              className="mr-auto"
              disabled={pending}
              onClick={remove}
            >
              {text.delete}
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {text.cancel}
          </Button>
          <Button type="submit" form={formId} loading={pending}>
            {text.save}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-4"
      >
        {renderForm
          ? renderForm({ draft, change, isNew, error: problems })
          : list.map((f) => (
              <Fragment key={typeof f === "string" ? f : f.name}>
                {typeof f === "string" ? builtInField[f]() : customField(f)}
              </Fragment>
            ))}
        {renderForm && tried && problems.end && (
          <p role="alert" className="m-0 text-(--ui-danger)">
            {problems.end}
          </p>
        )}
        {error && (
          <p role="alert" className="m-0 text-(--ui-danger)">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}
