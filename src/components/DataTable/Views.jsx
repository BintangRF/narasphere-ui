import { useId, useState } from "react";
import Button from "../Button";
import Dialog from "../Dialog";
import DropdownMenu from "../DropdownMenu";
import Input from "../Input";
import { BookmarkIcon, PlusIcon } from "../../lib/icons";
import { isView, viewOf } from "./core.js";

/**
 * Saved views: a menu of the views you were given, with "save the current
 * one". The table does not store anything: it tells you with `onSaveView` and
 * `onDeleteView`, and shows what you give it back in `views`.
 */
export function ViewsMenu({
  iconOnly = false,
  views,
  state,
  columns,
  labels,
  onApply,
  onSave,
  onDelete,
}) {
  const uid = useId();
  const formId = `${uid}-form`;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const items = [];
  if (views.length === 0) {
    items.push({
      type: "label",
      label: labels.noViews,
    });
  }
  for (const view of views) {
    items.push({
      type: "checkbox",
      label: view.name,
      checked: isView(state, view.state, columns),
      closeOnSelect: true,
      onSelect: () => onApply(view),
    });
  }
  if (onSave) {
    items.push(
      { type: "separator" },
      {
        label: labels.saveView,
        icon: <PlusIcon />,
        onSelect: () => {
          setName("");
          setOpen(true);
        },
      },
    );
  }
  if (onDelete && views.length > 0) {
    items.push(
      { type: "separator" },
      { type: "label", label: labels.deleteView },
    );
    for (const view of views) {
      items.push({
        label: view.name,
        variant: "danger",
        onSelect: () => onDelete(view),
      });
    }
  }

  function submit(e) {
    e.preventDefault();
    const text = name.trim();
    if (!text) return;
    onSave({ name: text, state: viewOf(state) });
    setOpen(false);
  }

  return (
    <>
      <DropdownMenu label={labels.views} items={items}>
        <Button variant="outline">
          <BookmarkIcon />
          <span className={iconOnly ? "max-sm:sr-only" : undefined}>
            {labels.views}
          </span>
        </Button>
      </DropdownMenu>
      {onSave && (
        <Dialog
          open={open}
          onOpenChange={setOpen}
          title={labels.saveView}
          footer={
            <Button type="submit" form={formId} disabled={!name.trim()}>
              {labels.save}
            </Button>
          }
        >
          <form id={formId} onSubmit={submit} className="m-0">
            <Input
              label={labels.viewName}
              value={name}
              maxLength={60}
              autoFocus
              onChange={(e) => setName(e.target.value)}
            />
          </form>
        </Dialog>
      )}
    </>
  );
}
