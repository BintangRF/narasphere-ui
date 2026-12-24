import { Badge, DataTable, toXlsx } from "narasphere-ui";
import { downloadFile, toCsv } from "./csv";
import { orders } from "./orders";

const money = (n) => `$${n.toFixed(2)}`;
const tone = { paid: "success", open: "warning", void: "neutral" };

// A pinned column needs a width in rem when another pinned column comes after
// it on the same side, so the next one knows where to stick.
const columns = [
  { key: "id", header: "Invoice", pin: "start", width: "8rem" },
  { key: "customer", header: "Customer", width: "14rem" },
  {
    key: "status",
    header: "Status",
    width: "8rem",
    cell: (value) => <Badge variant={tone[value]}>{value}</Badge>,
  },
  { key: "date", header: "Date", width: "10rem" },
  { key: "shipped", header: "Shipped", width: "8rem" },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    cell: money,
    pin: "end",
    width: "8rem",
    footer: ({ rows }) => money(rows.reduce((sum, r) => sum + r.amount, 0)),
  },
];

export default function DataTableLayout() {
  return (
    <DataTable
      label="Orders, laid out as you like"
      columns={columns}
      data={orders}
      getRowId={(row) => row.id}
      columnToggle
      columnReorder
      columnResize
      densityToggle
      actions={[
        {
          label: "Export",
          items: [
            {
              label: "Export CSV",
              onSelect: ({ rows, columns }) =>
                downloadFile("orders.csv", toCsv(rows, columns)),
            },
            {
              label: "Export Excel",
              onSelect: ({ rows, columns }) =>
                downloadFile("orders.xlsx", toXlsx(rows, columns)),
            },
          ],
        },
      ]}
      defaultState={{ pageSize: 5 }}
      pageSizes={[5, 10, 25]}
      className="max-w-2xl"
    />
  );
}
