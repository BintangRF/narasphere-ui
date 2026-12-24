import { useState } from "react";
import { Pagination } from "narasphere-ui";

const items = Array.from({ length: 47 }, (_, i) => `Invoice INV-${1001 + i}`);
const pageSize = 10;

// The component only knows the number of pages. Slicing the list is yours.
export default function PaginationList() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(items.length / pageSize);
  const from = (page - 1) * pageSize;
  const shown = items.slice(from, from + pageSize);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ul className="m-0 list-none p-0 text-sm text-(--ui-fg)">
        {shown.map((item) => (
          <li
            key={item}
            className="border-b border-(--ui-border-subtle) py-1.5"
          >
            {item}
          </li>
        ))}
      </ul>
      <p className="m-0 text-xs text-(--ui-fg-muted)">
        {from + 1} to {from + shown.length} of {items.length}
      </p>
      <Pagination pageCount={pageCount} page={page} onChange={setPage} />
    </div>
  );
}
