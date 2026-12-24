import { useState } from "react";
import { Badge, Button, DataTable, toast } from "narasphere-ui";
import { orders } from "./orders";
import { downloadFile, toCsv } from "./csv";

const money = (n) => `$${n.toFixed(2)}`;
const tone = { paid: "success", open: "warning", void: "neutral" };

const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  {
    key: "status",
    header: "Status",
    cell: (value) => <Badge variant={tone[value]}>{value}</Badge>,
  },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    cell: money,
    // The total of the rows on this page (allRows holds every filtered row).
    footer: ({ rows }) => money(rows.reduce((sum, r) => sum + r.amount, 0)),
  },
];

export default function DataTableRows() {
  const [last, setLast] = useState("");
  return (
    <div className="flex w-full flex-col gap-3">
      <DataTable
        label="Orders with selection"
        columns={columns}
        data={orders}
        getRowId={(row) => row.id}
        selectable
        isRowSelectable={(row) => row.status !== "void"}
        bulkActions={({ ids, clear }) => (
          <Button
            variant="outline"
            onClick={() => {
              toast.success(`${ids.length} invoices sent`);
              clear();
            }}
          >
            Send
          </Button>
        )}
        renderExpanded={(row) => (
          <p className="m-0">
            {row.customer} ordered on {row.date}.{" "}
            {row.shipped ? "Shipped." : "Not shipped yet."}
          </p>
        )}
        rowActions={(row) => [
          { label: "Open", onSelect: () => setLast(`Open ${row.id}`) },
          {
            label: "Duplicate",
            onSelect: () => setLast(`Duplicate ${row.id}`),
          },
          { type: "separator" },
          {
            label: "Delete",
            variant: "danger",
            onSelect: () => setLast(`Delete ${row.id}`),
          },
        ]}
        onRowClick={(row) => setLast(`Clicked ${row.id}`)}
        stickyFirstColumn
        actions={[
          {
            label: "Export CSV",
            onClick: ({ rows, columns }) =>
              downloadFile("orders.csv", toCsv(rows, columns)),
          },
        ]}
        defaultState={{ pageSize: 5 }}
        pageSizes={[5, 10, 25]}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        Last action: {last || "none yet"}
      </p>
    </div>
  );
}
