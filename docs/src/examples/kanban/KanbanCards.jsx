import { useState } from "react";
import { Kanban } from "narasphere-ui";

// The built-in card shows what a card has: title (or label), priority,
// description, tags, dueDate and assignee. Leave out what you do not need.
export default function KanbanCards() {
  const [columns, setColumns] = useState([
    {
      id: "todo",
      title: "To do",
      items: [
        {
          id: 1,
          title: "Send the quotation",
          description: "PT Maju Jaya asked for a price on 40 pallets.",
          priority: "high",
          tags: ["Sales", { label: "Urgent", variant: "danger" }],
          dueDate: "12 Jan",
          assignee: { name: "Anna Wijaya" },
        },
        {
          id: 2,
          title: "Check the stock count",
          tags: ["Warehouse"],
          dueDate: "15 Jan",
        },
      ],
    },
    {
      id: "doing",
      title: "In progress",
      items: [
        {
          id: 3,
          title: "Book the delivery truck",
          priority: "medium",
          assignee: { name: "Budi Santoso" },
        },
      ],
    },
    { id: "done", title: "Done", items: [{ id: 4, label: "Only a label" }] },
  ]);

  return <Kanban columns={columns} onChange={setColumns} />;
}
