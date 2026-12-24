import { useState } from "react";
import { Pagination } from "narasphere-ui";

const items = Array.from({ length: 47 }, (_, i) => `Invoice INV-${1001 + i}`);

// Give total and pageSize and it counts the pages. pageSizes adds the "Rows
// per page" choice, showSummary the "21 to 30 of 47".
export default function PaginationRows() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const from = (page - 1) * size;

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ul className="m-0 list-none p-0 text-sm text-(--ui-fg)">
        {items.slice(from, from + size).map((item) => (
          <li
            key={item}
            className="border-b border-(--ui-border-subtle) py-1.5"
          >
            {item}
          </li>
        ))}
      </ul>
      <Pagination
        total={items.length}
        page={page}
        onChange={setPage}
        pageSize={size}
        onPageSizeChange={setSize}
        pageSizes={[10, 25, 50]}
        showSummary
      />
    </div>
  );
}
