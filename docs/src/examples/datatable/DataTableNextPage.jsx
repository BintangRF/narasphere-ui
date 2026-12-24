import { useEffect, useState } from "react";
import { DataTable } from "narasphere-ui";
import { orders } from "./orders";

const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  { key: "amount", header: "Amount", align: "end" },
];

// Some APIs only say whether there is a next page. Give hasNextPage instead of
// rowCount: the pages are then Previous, the page number and Next.
export default function DataTableNextPage() {
  const [query, setQuery] = useState(null);
  const [result, setResult] = useState({ rows: [], more: false });
  const [loading, setLoading] = useState(true);

  const page = query?.page;
  const pageSize = query?.pageSize;
  useEffect(() => {
    if (!page) return;
    setLoading(true);
    const timer = setTimeout(() => {
      const from = (page - 1) * pageSize;
      // Ask for one row more than the page: that is how you know.
      const slice = orders.slice(from, from + pageSize + 1);
      setResult({
        rows: slice.slice(0, pageSize),
        more: slice.length > pageSize,
      });
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [page, pageSize]);

  return (
    <DataTable
      label="Orders without a total"
      mode="server"
      columns={columns}
      data={result.rows}
      hasNextPage={result.more}
      loading={loading}
      onStateChange={setQuery}
      getRowId={(row) => row.id}
      pageSizes={[50, 100]}
      defaultState={{ pageSize: 50 }}
    />
  );
}
