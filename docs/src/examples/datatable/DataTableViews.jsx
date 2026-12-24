import { useState } from "react";
import { Badge, DataTable, dateRangeFilter } from "narasphere-ui";
import { orders } from "./orders";

const tone = { paid: "success", open: "warning", void: "neutral" };

const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer", filter: "text" },
  {
    key: "status",
    header: "Status",
    filter: "select",
    filterOptions: [
      { value: "paid", label: "Paid" },
      { value: "open", label: "Open" },
      { value: "void", label: "Void" },
    ],
    cell: (value) => <Badge variant={tone[value]}>{value}</Badge>,
  },
  { key: "date", header: "Date", filter: dateRangeFilter, wrap: false },
  { key: "amount", header: "Amount", align: "end", filter: "number" },
];

const KEY = "narasphere-docs-order-views";
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
};

// The table keeps nothing: you store the views (here in localStorage, it could
// be your API) and give them back in `views`.
export default function DataTableViews() {
  const [views, setViews] = useState(read);
  const change = (next) => {
    setViews(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  return (
    <DataTable
      label="Orders with saved views"
      columns={columns}
      data={orders}
      getRowId={(row) => row.id}
      search
      columnToggle
      views={views}
      onSaveView={({ name, state }) =>
        change([
          ...views.filter((v) => v.name !== name),
          { id: name, name, state },
        ])
      }
      onDeleteView={(view) => change(views.filter((v) => v.id !== view.id))}
      defaultState={{ pageSize: 5 }}
      pageSizes={[5, 10, 25]}
    />
  );
}
