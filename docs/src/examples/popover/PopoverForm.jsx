import { useState } from "react";
import { Button, Input, Popover } from "narasphere-ui";

export default function PopoverForm() {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");

  return (
    <div className="flex items-center gap-3">
      <Popover
        label="Rename the view"
        className="w-64"
        content={({ close }) => (
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(name);
              close();
            }}
          >
            <Input
              autoFocus
              aria-label="View name"
              placeholder="View name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={close}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      >
        <Button variant="outline">Rename</Button>
      </Popover>
      <span>{saved ? `Saved as "${saved}"` : "Not renamed"}</span>
    </div>
  );
}
