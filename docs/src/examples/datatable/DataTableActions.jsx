import { useState } from "react";
import { DataTable, toXlsx } from "narasphere-ui";
import { downloadFile, toCsv } from "./csv";
import { orders } from "./orders";

/** @type {import("narasphere-ui").DataTableColumn[]} */
const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  { key: "status", header: "Status" },
  { key: "amount", header: "Amount", align: "end" },
];

// A pause, to look like a request to a server.
const later = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// An action is a button (onClick) or a menu (items). It is given the table:
// the rows after search and filters (rows), the columns that are shown
// (columns), the selected rows, the state and setState. If onClick returns a
// promise, the button shows its spinner until it ends. Export is one of these.
export default function DataTableActions() {
  const [data, setData] = useState(orders);
  const [note, setNote] = useState("");

  /** @type {import("narasphere-ui").DataTableAction[]} */
  const actions = [
    {
      label: "Refresh",
      onClick: async () => {
        await later(800);
        // Your refetch goes here; the table shows what you give it in data.
        setData(orders.map((row) => ({ ...row })));
        setNote(`Refreshed at ${new Date().toLocaleTimeString()}`);
      },
    },
    {
      label: "Export",
      items: [
        {
          label: "CSV",
          onSelect: ({ rows, columns }) =>
            downloadFile("orders.csv", toCsv(rows, columns)),
        },
        {
          label: "Excel",
          onSelect: ({ rows, columns }) =>
            downloadFile("orders.xlsx", toXlsx(rows, columns)),
        },
      ],
    },
    {
      label: "Mark as paid",
      variant: "primary",
      disabled: ({ selectedRows }) => selectedRows.length === 0,
      onClick: ({ selectedRows, setState }) => {
        const ids = new Set(selectedRows.map((r) => r.id));
        setData((rows) =>
          rows.map((r) => (ids.has(r.id) ? { ...r, status: "paid" } : r)),
        );
        setState({ selection: [] });
        setNote(`${ids.size} marked as paid`);
      },
    },
  ];

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <DataTable
        label="Orders with actions"
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        actions={actions}
        selectable
        search
        defaultState={{ pageSize: 5 }}
        pageSizes={[5, 10, 25]}
      />
      <p className="m-0 text-sm text-(--ui-fg-muted)">
        {note || "No action yet"}
      </p>
    </div>
  );
}
