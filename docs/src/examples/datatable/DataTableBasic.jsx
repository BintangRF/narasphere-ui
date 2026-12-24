import { Badge, DataTable, dateRangeFilter } from "narasphere-ui";
import { orders } from "./orders";

const money = (n) => `$${n.toFixed(2)}`;
const tone = { paid: "success", open: "warning", void: "neutral" };

// Keep `columns` outside the component (or in useMemo): a new array on every
// render makes the table start over.
const columns = [
  { key: "id", header: "Invoice", filter: "text" },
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
  {
    key: "amount",
    header: "Amount",
    align: "end",
    filter: "number",
    cell: money,
  },
  { key: "shipped", header: "Shipped", filter: "boolean", defaultHidden: true },
];

export default function DataTableBasic() {
  return (
    <DataTable
      label="Orders"
      columns={columns}
      data={orders}
      getRowId={(row) => row.id}
      search
      columnToggle
      defaultState={{ sort: [{ key: "date", dir: "desc" }] }}
    />
  );
}
