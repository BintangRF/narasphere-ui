import { useMemo } from "react";
import { DataTable } from "narasphere-ui";

const cities = ["Jakarta", "Bandung", "Surabaya", "Medan", "Makassar"];
const statuses = ["active", "invited", "closed"];

const columns = [
  { key: "id", header: "ID" },
  { key: "name", header: "Name", filter: "text" },
  {
    key: "city",
    header: "City",
    filter: "select",
    filterOptions: cities.map((c) => ({ value: c, label: c })),
  },
  {
    key: "status",
    header: "Status",
    filter: "select",
    filterOptions: statuses.map((s) => ({ value: s, label: s })),
  },
  { key: "visits", header: "Visits", align: "end", filter: "number" },
];

// 20,000 rows in the page. The table works on them in the browser, and only
// draws one page. Past about this many rows, use mode="server".
export default function DataTableLarge() {
  const rows = useMemo(
    () =>
      Array.from({ length: 20000 }, (_, i) => ({
        id: i + 1,
        name: `Customer ${(i * 7919) % 20000}`,
        city: cities[i % cities.length],
        status: statuses[(i * 3) % statuses.length],
        visits: (i * 31) % 997,
      })),
    [],
  );
  return (
    <DataTable
      label="Large list"
      columns={columns}
      data={rows}
      getRowId={(row) => row.id}
      search
      pageSizes={[25, 100, 500]}
      maxPageSize={500}
    />
  );
}
