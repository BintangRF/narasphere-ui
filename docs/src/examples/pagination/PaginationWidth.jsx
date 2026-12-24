import { Pagination } from "narasphere-ui";

// siblings: pages on each side of the current one. boundaries: pages at each end.
export default function PaginationWidth() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination pageCount={50} defaultPage={25} />
      <Pagination pageCount={50} defaultPage={25} siblings={2} boundaries={2} />
      <Pagination pageCount={50} defaultPage={25} siblings={0} />
    </div>
  );
}
