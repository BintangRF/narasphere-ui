import { DataTable } from "narasphere-ui";
import { orders } from "./orders";

const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  { key: "amount", header: "Amount", align: "end" },
];

const open = orders.filter((row) => row.status === "open");
const paid = orders.filter((row) => row.status === "paid");

// Each table has its own prefix, so each keeps its own page, sort and search in
// the address: ?open.page=2&paid.q=anna.
export default function DataTableTwo() {
  return (
    <div className="flex w-full flex-col gap-8">
      <DataTable
        label="Open orders"
        columns={columns}
        data={open}
        getRowId={(row) => row.id}
        urlState="open"
        pageSizes={[5, 10]}
        defaultState={{ pageSize: 5 }}
        search
      />
      <DataTable
        label="Paid orders"
        columns={columns}
        data={paid}
        getRowId={(row) => row.id}
        urlState="paid"
        pageSizes={[5, 10]}
        defaultState={{ pageSize: 5 }}
        search
      />
    </div>
  );
}
