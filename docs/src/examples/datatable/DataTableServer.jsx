import { useEffect, useState } from "react";
import { DataTable, Switch } from "narasphere-ui";
import { orders } from "./orders";

const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer" },
  { key: "status", header: "Status" },
  { key: "amount", header: "Amount", align: "end" },
];

// Stands for your API: it sorts, filters and slices, and says how many rows
// there are in all.
function fakeApi({ page, pageSize, sort, search, fail }, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (fail) return reject(new Error("The server did not answer."));
      let list = orders.filter((o) =>
        `${o.id} ${o.customer}`.toLowerCase().includes(search.toLowerCase()),
      );
      const [first] = sort;
      if (first)
        list = [...list].sort(
          (a, b) =>
            String(a[first.key]).localeCompare(String(b[first.key]), "en", {
              numeric: true,
            }) * (first.dir === "desc" ? -1 : 1),
        );
      const from = (page - 1) * pageSize;
      resolve({ rows: list.slice(from, from + pageSize), total: list.length });
    }, 600);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("aborted", "AbortError"));
    });
  });
}

// The ids of every row that matches the search, not only the page: this is
// what "Select all N rows" asks for in server mode.
function allIds({ search }) {
  return new Promise((resolve) =>
    setTimeout(() => {
      const text = search.toLowerCase();
      resolve(
        orders
          .filter((o) => `${o.id} ${o.customer}`.toLowerCase().includes(text))
          .map((o) => o.id),
      );
    }, 400),
  );
}

// onStateChange is called after the first render and after every change.
// Ask the API only for the parts of the state that mean another request
// (not the selection or the hidden columns), and cancel the request that is
// still running, so a slow answer cannot replace a newer one.
export default function DataTableServer() {
  const [query, setQuery] = useState(null);
  const [result, setResult] = useState({ rows: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [fail, setFail] = useState(false);

  const key = query
    ? JSON.stringify([query.page, query.pageSize, query.sort, query.search])
    : null;

  useEffect(() => {
    if (!key) return;
    const [page, pageSize, sort, search] = JSON.parse(key);
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fakeApi({ page, pageSize, sort, search, fail }, controller.signal)
      .then((r) => {
        setResult(r);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setError(e);
        setLoading(false);
      });
    return () => controller.abort();
  }, [key, attempt, fail]);

  return (
    <div className="flex w-full flex-col gap-3">
      <Switch
        label="Make the API fail"
        checked={fail}
        onChange={(e) => setFail(e.target.checked)}
      />
      <DataTable
        label="Orders from the server"
        mode="server"
        columns={columns}
        data={result.rows}
        rowCount={result.total}
        loading={loading}
        error={error}
        onRetry={() => setAttempt((n) => n + 1)}
        onStateChange={setQuery}
        getRowId={(row) => row.id}
        selectable
        onSelectAll={allIds}
        search
        pageSizes={[5, 10, 25]}
      />
    </div>
  );
}
