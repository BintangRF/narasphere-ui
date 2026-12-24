import { useState } from "react";
import { Kanban } from "narasphere-ui";

export default function KanbanBasic() {
  const [columns, setColumns] = useState([
    {
      id: "lead",
      title: "Lead",
      items: [
        { id: 1, label: "PT Maju Jaya" },
        { id: 2, label: "CV Sinar Baru" },
      ],
    },
    {
      id: "offer",
      title: "Offer sent",
      items: [{ id: 3, label: "Toko Sentosa" }],
    },
    { id: "won", title: "Won", items: [] },
  ]);

  return <Kanban columns={columns} onChange={setColumns} />;
}
