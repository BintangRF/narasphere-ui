import { useState } from "react";
import { Pagination } from "narasphere-ui";

export default function PaginationBasic() {
  const [page, setPage] = useState(1);

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination pageCount={20} page={page} onChange={setPage} />
      <p className="m-0 text-sm text-(--ui-fg-muted)">Page {page} of 20</p>
    </div>
  );
}
