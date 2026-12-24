import { useState } from "react";
import { Badge, DataTable } from "narasphere-ui";
import { downloadFile, toCsv } from "./csv";

const partners = [
  "PT. Fillindo Berkah Sawargi",
  "CV Sinar Baru",
  "PT Maju Jaya",
];
const materials = ["SABESS-LOGOFD-ABU", "KAOS-POLOS-HITAM", "JAKET-DENIM-BIRU"];

const orders = Array.from({ length: 14 }, (_, i) => ({
  id: `PO/202612/${String(182 + i).padStart(4, "0")}`,
  status: ["approved", "pending", "rejected"][i % 3],
  partner: partners[i % 3],
  request: `REQ/PO/202612/${String(179 + i).padStart(4, "0")}`,
  material: materials[(i * 2) % 3],
  type: i % 2 ? "Service" : "Material",
  quantity: 100 + ((i * 37) % 300),
  unit: "PCS",
  price: 12 + ((i * 7) % 40),
  warehouse: ["Jakarta", "Bandung", "Surabaya"][i % 3],
  buyer: ["Anna", "Budi", "Citra", "Dewi"][i % 4],
  created: `2026-12-${String((i % 27) + 1).padStart(2, "0")}`,
}));

const tone = { approved: "success", pending: "warning", rejected: "danger" };

// A small icon for a button that shows only the icon on a phone. The label
// stays for a screen reader, and shows in full on a wide screen.
const Icon = ({ d }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="size-4"
  >
    <path d={d} />
  </svg>
);

/** @type {import("narasphere-ui").DataTableColumn[]} */
const columns = [
  { key: "id", header: "Purchase order number" },
  {
    key: "status",
    header: "PO status",
    card: "stack",
    cell: (value) => <Badge variant={tone[value]}>{value}</Badge>,
  },
  { key: "partner", header: "Partner name" },
  { key: "request", header: "Request number" },
  { key: "material", header: "Material" },
  {
    key: "type",
    header: "Purchase type",
    cell: (value) => <Badge appearance="outline">{value}</Badge>,
  },
  {
    key: "quantity",
    header: "Order quantity",
    align: "end",
    cell: (value, row) => `${value} ${row.unit}`,
  },
  { key: "price", header: "Unit price", align: "end", card: false },
  { key: "warehouse", header: "Warehouse" },
  { key: "buyer", header: "Buyer" },
  { key: "created", header: "Created" },
];

// mobile="cards": below 40rem each row is a card, the buttons of the toolbar
// show their icon, and a menu sorts (the headers are not there to click).
// Wider than that, it is the table. cardFields is how many fields a card
// shows before "+N more".
export default function DataTableCards() {
  const [data, setData] = useState(orders);
  /** @type {import("narasphere-ui").DataTableAction[]} */
  const actions = [
    {
      label: "Refresh",
      icon: (
        <Icon d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
      ),
      onClick: async () => {
        await new Promise((resolve) => setTimeout(resolve, 700));
        setData(orders.map((row) => ({ ...row })));
      },
    },
    {
      label: "Export",
      icon: <Icon d="M12 3v12M7 10l5 5 5-5M5 21h14" />,
      onClick: ({ rows, columns }) =>
        downloadFile("purchase-orders.csv", toCsv(rows, columns)),
    },
  ];

  return (
    <div className="w-full min-w-0">
      <DataTable
        label="Purchase orders"
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        mobile="cards"
        cardFields={7}
        actions={actions}
        columnToggle
        selectable
        search
        defaultState={{ pageSize: 5 }}
        pageSizes={[5, 10]}
      />
    </div>
  );
}
