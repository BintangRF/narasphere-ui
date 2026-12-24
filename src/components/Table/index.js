import {
  Table as TableBase,
  TableHead as TableHeadBase,
  TableBody as TableBodyBase,
  TableFoot as TableFootBase,
  TableRow as TableRowBase,
  TableHeader as TableHeaderBase,
  TableCell as TableCellBase,
  TableCaption as TableCaptionBase,
} from "./Table";
import { withErrorBoundary } from "../ErrorBoundary/ErrorBoundary";

// Each part gets its own error boundary when you use it on its own. DataTable
// uses the plain parts from ./Table, so a big table does not carry one
// boundary per cell.
export const Table = /* @__PURE__ */ withErrorBoundary(TableBase, "Table");
export const TableHead = /* @__PURE__ */ withErrorBoundary(
  TableHeadBase,
  "TableHead",
);
export const TableBody = /* @__PURE__ */ withErrorBoundary(
  TableBodyBase,
  "TableBody",
);
export const TableFoot = /* @__PURE__ */ withErrorBoundary(
  TableFootBase,
  "TableFoot",
);
export const TableRow = /* @__PURE__ */ withErrorBoundary(
  TableRowBase,
  "TableRow",
);
export const TableHeader = /* @__PURE__ */ withErrorBoundary(
  TableHeaderBase,
  "TableHeader",
);
export const TableCell = /* @__PURE__ */ withErrorBoundary(
  TableCellBase,
  "TableCell",
);
export const TableCaption = /* @__PURE__ */ withErrorBoundary(
  TableCaptionBase,
  "TableCaption",
);
