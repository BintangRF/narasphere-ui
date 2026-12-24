import { useState } from "react";
import { Button, DropdownMenu } from "narasphere-ui";

export default function DropdownMenuBasic() {
  const [last, setLast] = useState("nothing yet");

  return (
    <div className="flex items-center gap-3">
      <DropdownMenu
        items={[
          {
            label: "Edit",
            shortcut: "Ctrl+E",
            onSelect: () => setLast("Edit"),
          },
          { label: "Duplicate", onSelect: () => setLast("Duplicate") },
          { label: "Archive", onSelect: () => setLast("Archive") },
          { type: "separator" },
          {
            label: "Delete",
            variant: "danger",
            onSelect: () => setLast("Delete"),
          },
        ]}
      >
        <Button variant="outline">Actions</Button>
      </DropdownMenu>
      <span>Chose: {last}</span>
    </div>
  );
}
