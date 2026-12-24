import { useState } from "react";
import { Button, CommandPalette } from "narasphere-ui";

export default function CommandPaletteBasic() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("nothing yet");
  const run = (name) => () => setLast(name);

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open (or press Ctrl+K)
      </Button>
      <span>Ran: {last}</span>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={[
          {
            label: "New invoice",
            group: "Sales",
            keywords: ["billing"],
            onSelect: run("New invoice"),
          },
          { label: "Invoices", group: "Sales", onSelect: run("Invoices") },
          { label: "Customers", group: "Sales", disabled: true },
          {
            label: "Stock count",
            group: "Stock",
            shortcut: "G S",
            onSelect: run("Stock count"),
          },
          { label: "Settings", onSelect: run("Settings") },
        ]}
      />
    </div>
  );
}
