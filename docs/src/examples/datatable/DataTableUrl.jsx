import { DataTable } from "narasphere-ui";
import { orders } from "./orders";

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
  },
  { key: "amount", header: "Amount", align: "end", filter: "number" },
];

// One prop keeps the page, the page size, the sort, the search, the filters
// and the hidden columns in the address. Reload the page, or press Back.
export default function DataTableUrl() {
  return (
    <DataTable
      label="Orders (address bar)"
      columns={columns}
      data={orders}
      getRowId={(row) => row.id}
      urlState="orders"
      search
      columnToggle
    />
  );
}
