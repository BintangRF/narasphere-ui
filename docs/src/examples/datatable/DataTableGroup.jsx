import { Badge, DataTable } from "narasphere-ui";
import { orders } from "./orders";

const tone = { paid: "success", open: "warning", void: "neutral" };
const money = (n) => `$${n.toLocaleString()}`;
const sum = ({ rows }) => money(rows.reduce((total, r) => total + r.amount, 0));

// `groupBy` on the table adds the "Group by" menu with every column; an id, a
// date or an amount is no use as a group, so those say `groupable: false`. A
// column with `groupSummary` fills its cell in the line that opens each group.
/** @type {import("narasphere-ui").DataTableColumn[]} */
const columns = [
  { key: "id", header: "Invoice", groupable: false },
  { key: "customer", header: "Customer" },
  {
    key: "status",
    header: "Status",
    cell: (value) => <Badge variant={tone[value]}>{value}</Badge>,
  },
  { key: "date", header: "Date", wrap: false, groupable: false },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    groupable: false,
    cell: (value) => money(value),
    groupSummary: sum,
  },
];

export default function DataTableGroup() {
  return (
    <div className="w-full min-w-0">
      <DataTable
        label="Orders by status"
        columns={columns}
        data={orders}
        groupBy
        mobile="cards"
        defaultState={{ groupBy: "status" }}
        pageSizes={[25, 50]}
        selectable
        search
      />
    </div>
  );
}
