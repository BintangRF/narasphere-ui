import { useState } from "react";
import { Button, DataTable, Dialog, FileUpload } from "narasphere-ui";
import { downloadFile, parseCsv, toCsv } from "./csv";
import { orders } from "./orders";

/** @type {import("narasphere-ui").DataTableColumn[]} */
const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  { key: "status", header: "Status" },
  { key: "amount", header: "Amount", align: "end" },
];

// The file is read here, in the browser. What the rows mean (checking them,
// sending them to your API) is yours: the table only has the button.
function toRows(text) {
  const { header, rows } = parseCsv(text);
  const at = Object.fromEntries(
    columns.map((c) => [c.key, header.indexOf(String(c.header))]),
  );
  const missing = columns
    .filter((c) => at[c.key] < 0)
    .map((c) => String(c.header));
  if (missing.length) return { error: `Missing column: ${missing.join(", ")}` };
  const list = rows.map((r) => ({
    id: r[at.id],
    customer: r[at.customer],
    status: r[at.status],
    amount: Number(r[at.amount]),
  }));
  const bad = list.findIndex((r) => !r.id || Number.isNaN(r.amount));
  return bad < 0
    ? { rows: list }
    : { error: `Line ${bad + 2} has no invoice or no amount` };
}

export default function DataTableImport() {
  const [data, setData] = useState(() => orders.slice(0, 8));
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState(null);

  const actions = [
    { label: "Import", onClick: () => setOpen(true) },
    {
      label: "Download template",
      onClick: ({ columns }) =>
        downloadFile("orders-template.csv", toCsv([], columns)),
    },
  ];

  const read = async ([file]) => {
    setResult(file ? toRows(await file.text()) : null);
  };
  const close = () => {
    setOpen(false);
    setResult(null);
  };

  return (
    <div className="w-full min-w-0">
      <DataTable
        label="Orders to import into"
        columns={columns}
        data={data}
        getRowId={(row) => row.id}
        actions={actions}
        defaultState={{ pageSize: 5 }}
        pageSizes={[5, 10, 25]}
      />
      <Dialog
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        title="Import orders"
        description="Choose a CSV file with the columns Invoice, Customer, Status and Amount."
        footer={
          <>
            <Button variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              disabled={!result?.rows?.length}
              onClick={() => {
                setData((now) => [...result.rows, ...now]);
                close();
              }}
            >
              Import {result?.rows?.length ?? 0} rows
            </Button>
          </>
        }
      >
        <FileUpload
          label="CSV file"
          accept=".csv,text/csv"
          maxFiles={1}
          onChange={read}
          error={result?.error}
        />
      </Dialog>
    </div>
  );
}
