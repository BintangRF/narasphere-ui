import { useState } from "react";
import { Badge, Kanban } from "narasphere-ui";

// With bareCards the standard card is gone: you draw all of it, and put the
// `handle` where you want it (without it the card cannot be moved).
export default function KanbanCustom() {
  const [columns, setColumns] = useState([
    {
      id: "new",
      title: "New orders",
      items: [
        { id: 1, label: "INV-1001", customer: "Anna Wijaya", amount: 1240 },
        { id: 2, label: "INV-1002", customer: "Budi Santoso", amount: 380 },
      ],
    },
    {
      id: "packed",
      title: "Packed",
      items: [
        { id: 3, label: "INV-1003", customer: "Citra Dewi", amount: 920 },
      ],
    },
    { id: "sent", title: "Sent", items: [] },
  ]);

  return (
    <Kanban
      columns={columns}
      onChange={setColumns}
      bareCards
      renderCard={(card, { dragging, handle }) => (
        <div
          className={`flex items-center gap-2 text-sm rounded-[0.5rem] border-l-4 border-y border-r border-solid border-(--ui-border-subtle) border-l-(--ui-primary) bg-(--ui-bg) p-2 ${
            dragging ? "shadow-md ring-2 ring-(--ui-primary)" : ""
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{card.label}</div>
            <div className="text-xs text-(--ui-fg-muted)">{card.customer}</div>
          </div>
          <Badge variant="primary">${card.amount}</Badge>
          {handle}
        </div>
      )}
    />
  );
}
