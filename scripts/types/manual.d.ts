// ---------------------------------------------------------------------------
// Components and functions that have no row in a docs props table.
// ---------------------------------------------------------------------------

export interface ButtonOwn {
  variant?: "primary" | "secondary" | "outline" | "danger";
  loading?: boolean;
  loadingText?: ReactNode;
  color?: string;
}
export type ButtonProps = ButtonOwn &
  BoundaryProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwn>;
export declare const Button: ForwardRefExoticComponent<
  ButtonProps & RefAttributes<HTMLButtonElement>
>;

export interface CardOwn {
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  color?: string;
}
export type CardProps = CardOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof CardOwn>;
export declare const Card: ForwardRefExoticComponent<
  CardProps & RefAttributes<HTMLElement>
>;

export interface AlertOwn {
  variant?: "info" | "success" | "warning" | "danger";
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  showClose?: boolean;
  closeLabel?: string;
  color?: string;
}
export type AlertProps = AlertOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof AlertOwn>;
export declare const Alert: ForwardRefExoticComponent<
  AlertProps & RefAttributes<HTMLElement>
>;

export interface FieldProps {
  label?: ReactNode;
  labelId?: string;
  htmlFor?: string;
  onLabelClick?: (event: SyntheticEvent) => void;
  labelAside?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode | boolean;
  descId?: string;
  aside?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  role?: string;
  className?: string;
  color?: string;
  children?: ReactNode;
}
/** The label, hint and error frame around a control. */
export declare function Field(props: FieldProps): ReactElement | null;

export interface CalendarOwn {
  mode?: "single" | "range";
  selected?: Date | null | DateRangeValue;
  onSelect?: (value: any) => void;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  labels?: {
    previousMonth?: string;
    nextMonth?: string;
    month?: string;
    year?: string;
  };
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  yearRange?: [number, number];
  autoFocus?: boolean;
  color?: string;
}
export type CalendarProps = CalendarOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof CalendarOwn>;
export declare const Calendar: ForwardRefExoticComponent<
  CalendarProps & RefAttributes<HTMLElement>
>;

export interface AvatarGroupOwn {
  max?: number;
  children?: ReactNode;
}
export type AvatarGroupProps = AvatarGroupOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof AvatarGroupOwn>;
export declare const AvatarGroup: ForwardRefExoticComponent<
  AvatarGroupProps & RefAttributes<HTMLElement>
>;

// ---- Dialog ----
export interface DialogOwn {
  id?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  role?: "dialog" | "alertdialog";
  placement?: "center" | "top" | "left" | "right";
  showClose?: boolean;
  closeLabel?: string;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  container?: Element | null;
  color?: string;
}
export type DialogProps = DialogOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof DialogOwn>;
export declare const Dialog: ForwardRefExoticComponent<
  DialogProps & RefAttributes<HTMLElement>
>;
export interface DialogState {
  open: boolean;
  data?: unknown;
}
export declare const dialog: {
  open(id: string, data?: unknown): void;
  /** Without an id it closes every open dialog. */
  close(id?: string): void;
  toggle(id: string, data?: unknown): void;
  isOpen(id: string): boolean;
};
export declare function useDialog(id: string): {
  isOpen: boolean;
  data: unknown;
  open: (data?: unknown) => void;
  close: () => void;
  toggle: (data?: unknown) => void;
};

// ---- Toast ----
export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
export interface ToastOptions {
  id?: string | number;
  description?: ReactNode;
  duration?: number;
  action?: { label: ReactNode; onClick: () => void };
  closeButton?: boolean;
  timer?: boolean;
  position?: ToastPosition;
  onDismiss?: () => void;
  color?: string;
}
export interface ToasterOwn {
  position?: ToastPosition;
  duration?: number;
  limit?: number;
  closeButton?: boolean;
  closeLabel?: string;
  timer?: boolean;
  label?: string;
}
export type ToasterProps = ToasterOwn &
  BoundaryProps &
  Omit<HTMLAttributes<HTMLElement>, keyof ToasterOwn>;
export declare const Toaster: ForwardRefExoticComponent<
  ToasterProps & RefAttributes<HTMLElement>
>;
type ToastFn = (message: ReactNode, options?: ToastOptions) => string | number;
export declare const toast: ToastFn & {
  info: ToastFn;
  success: ToastFn;
  warning: ToastFn;
  error: ToastFn;
  loading: ToastFn;
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode;
      success: ReactNode | ((value: T) => ReactNode);
      error: ReactNode | ((error: unknown) => ReactNode);
    },
    options?: ToastOptions,
  ) => Promise<T>;
  dismiss: (id?: string | number) => void;
};

// ---- Error handling ----
export interface ErrorBoundaryProps {
  children?: ReactNode;
  name?: string;
  label?: string;
  fallback?: ReactNode | ((api: ErrorFallbackApi) => ReactNode);
  onError?: (error: Error, info: { componentStack?: string | null }) => void;
  resetKeys?: unknown[];
}
export declare const ErrorBoundary: ForwardRefExoticComponent<ErrorBoundaryProps>;
export declare function withErrorBoundary<P extends object>(
  Component: ComponentType<P>,
  name?: string,
): ForwardRefExoticComponent<P & BoundaryProps>;
export declare function setErrorHandler(
  handler:
    | ((
        error: Error,
        info?: { name?: string; componentStack?: string | null },
      ) => void)
    | null,
): void;

// ---- Theme ----
export type ThemeName = "light" | "dark" | "system";
export interface ThemeProviderProps {
  children?: ReactNode;
  defaultTheme?: ThemeName;
  storageKey?: string;
  enableStorage?: boolean;
  darkClass?: string;
}
export declare function ThemeProvider(props: ThemeProviderProps): ReactElement;
export interface ThemeToggleProps {
  variant?: "icon" | "segmented";
  showLabels?: boolean;
  labels?: {
    light?: string;
    dark?: string;
    system?: string;
    label?: string;
    toLight?: string;
    toDark?: string;
  };
  className?: string;
  color?: string;
}
export declare function ThemeToggle(props: ThemeToggleProps): ReactElement;
export declare function useTheme(): {
  theme: ThemeName;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
  themes: ThemeName[];
};
export interface KeyboardScannerOptions {
  /** @default 4 */
  minLength?: number;
  /** @default 50 */
  maxGap?: number;
  /** @default true */
  enabled?: boolean;
  /** @default false */
  inFields?: boolean;
}
export declare function useKeyboardScanner(
  onScan: (value: string) => void,
  options?: KeyboardScannerOptions,
): void;
export declare function getThemeScript(
  storageKey?: string,
  defaultTheme?: ThemeName,
  darkClass?: string,
): string;

// ---- Helpers ----
export declare function formatCurrency(
  value: number | null | undefined,
  options?: {
    decimals?: number;
    thousandSeparator?: string;
    decimalSeparator?: string;
  },
): string;
export declare const defaultCountries: PhoneCountry[];
/** Today, Yesterday, Last 7 days, Last 30 days, This month, Last month. */
export declare const dateRangePresets: DateRangePreset[];
export declare function formatBytes(bytes: number): string;

// ---- Table and DataTable ----
export type TableHeadProps = HTMLAttributes<HTMLTableSectionElement> &
  BoundaryProps;
export declare const TableHead: ForwardRefExoticComponent<
  TableHeadProps & RefAttributes<HTMLTableSectionElement>
>;
export declare const TableBody: ForwardRefExoticComponent<
  TableHeadProps & RefAttributes<HTMLTableSectionElement>
>;
export declare const TableFoot: ForwardRefExoticComponent<
  TableHeadProps & RefAttributes<HTMLTableSectionElement>
>;
export type TableRowProps = HTMLAttributes<HTMLTableRowElement> &
  BoundaryProps & {
    /** Highlights the row and sets aria-selected. */
    selected?: boolean;
  };
export declare const TableRow: ForwardRefExoticComponent<
  TableRowProps & RefAttributes<HTMLTableRowElement>
>;
export type TableHeaderProps = Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  "align"
> &
  BoundaryProps & {
    /** @default "start" */
    align?: "start" | "center" | "end";
    /** Keeps the header at the top of the box. @default true */
    sticky?: boolean;
    /** Less space above and below the text. @default false */
    dense?: boolean;
  };
export declare const TableHeader: ForwardRefExoticComponent<
  TableHeaderProps & RefAttributes<HTMLTableCellElement>
>;
export type TableCellProps = Omit<
  TdHTMLAttributes<HTMLTableCellElement>,
  "align"
> &
  BoundaryProps & {
    /** @default "start" */
    align?: "start" | "center" | "end";
    /** Less space above and below the text. @default false */
    dense?: boolean;
  };
export declare const TableCell: ForwardRefExoticComponent<
  TableCellProps & RefAttributes<HTMLTableCellElement>
>;
export type TableCaptionProps = HTMLAttributes<HTMLTableCaptionElement> &
  BoundaryProps;
export declare const TableCaption: ForwardRefExoticComponent<
  TableCaptionProps & RefAttributes<HTMLTableCaptionElement>
>;

/** A filter of a DataTable column: a built-in name, or an object like this. */
export interface DataTableFilter<V = any> {
  type: string;
  isEmpty: (value: V) => boolean;
  match: (cell: any, value: V, row: any) => boolean;
  /** Needed to keep the filter in the address bar (urlState). */
  serialize?: (value: V) => string;
  parse?: (text: string, column: DataTableColumn) => V | undefined;
  normalize?: (value: any) => V;
  summary?: (value: V, column: DataTableColumn) => string;
  /** The control shown in the Filters panel, for a type the table does not know. */
  Control?: ComponentType<{
    id?: string;
    value: V | undefined;
    onChange: (value: V | undefined) => void;
    column: DataTableColumn;
    label: string;
  }>;
}
export interface DataTableColumn<Row = any> {
  key: string;
  header?: ReactNode;
  accessor?: string | ((row: Row) => any);
  cell?: (value: any, row: Row, info: { index: number }) => ReactNode;
  /** @default true */
  sortable?: boolean;
  sortFn?: (a: any, b: any, rowA: Row, rowB: Row) => number;
  /** @default true */
  searchable?: boolean;
  searchText?: (row: Row) => string;
  filter?: "text" | "select" | "boolean" | "number" | DataTableFilter;
  filterOptions?: { value: string | number; label?: ReactNode }[];
  /** @default true */
  hideable?: boolean;
  defaultHidden?: boolean;
  align?: "start" | "center" | "end";
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  /** Keeps the column at the start or the end while the table scrolls sideways. */
  pin?: "start" | "end";
  /** @default true */
  wrap?: boolean;
  /** Classes of the cells; a function colors single cells by their value. */
  className?:
    string | ((value: any, row: Row, info: { index: number }) => string);
  headerClassName?: string;
  footer?: (info: { rows: Row[]; allRows?: Row[] }) => ReactNode;
  /** Whether the column is in the "Group by" menu; the default follows the table's `groupBy`. */
  /** How the column looks in a card (`mobile="cards"`); `false` leaves it out. @default "row" */
  card?: "title" | "stack" | "row" | false;
  groupable?: boolean;
  /** How a group is named in its line; default is the column's cell. */
  groupLabel?: (value: any, rows: Row[]) => ReactNode;
  /** The cell of this column in the line that opens each group. */
  groupSummary?: (info: { rows: Row[]; value: any }) => ReactNode;
  exportValue?: (row: Row) => any;
  trueLabel?: string;
  falseLabel?: string;
}
export interface DataTableSort {
  key: string;
  dir: "asc" | "desc";
}
export interface DataTableState {
  page: number;
  pageSize: number;
  sort: DataTableSort[];
  search: string;
  filters: Record<string, any>;
  /** The key of the column the rows are grouped by; empty is no grouping. */
  groupBy: string;
  columnVisibility: Record<string, boolean>;
  /** The keys of the columns in the order the person chose; empty is the order of `columns`. */
  columnOrder: string[];
  /** The widths in rem the person chose. */
  columnWidths: Record<string, number>;
  selection: string[];
}
/** A saved view: how the table looks, not where you are in it. */
export interface DataTableView {
  id?: string | number;
  name: string;
  state: Partial<
    Pick<
      DataTableState,
      | "sort"
      | "search"
      | "filters"
      | "columnVisibility"
      | "columnOrder"
      | "columnWidths"
      | "groupBy"
      | "pageSize"
    >
  >;
}
/** The type of the `toXlsx` function. */
export interface XlsxExporter {
  (
    rows: any[],
    columns: DataTableColumn[],
    options?: { sheet?: string },
  ): Uint8Array;
}
export interface DataTableUrlAdapter {
  /** The address as text: "?page=2" or "page=2". */
  get: () => string;
  set: (search: string, options: { replace?: boolean }) => void;
  subscribe?: (callback: () => void) => () => void;
}
export interface DataTableUrlOptions {
  prefix?: string;
  include?: "selection"[];
  /** The address on the server (server rendering). */
  searchParams?: string | URLSearchParams | Record<string, string>;
  adapter?: DataTableUrlAdapter;
}
export interface DataTableLabels {
  search?: string;
  searchPlaceholder?: string;
  filters?: string;
  columns?: string;
  selectAllColumns?: string;
  deselectAllColumns?: string;
  views?: string;
  noViews?: string;
  saveView?: string;
  deleteView?: string;
  viewName?: string;
  save?: string;
  compactRows?: string;
  groupBy?: string;
  sortLabel?: string;
  sortDefault?: string;
  sortAscending?: string;
  sortDescending?: string;
  moreFields?: (count: number) => string;
  lessFields?: string;
  moreFieldsAriaLabel?: (count: number) => string;
  lessFieldsAriaLabel?: string;
  collapseAllGroups?: string;
  expandAllGroups?: string;
  emptyGroup?: string;
  collapseGroup?: (name: string) => string;
  expandGroup?: (name: string) => string;
  selectGroup?: (name: string) => string;
  selecting?: string;
  selectAllFailed?: string;
  moveColumn?: (name: string) => string;
  columnMoved?: (name: string, place: number, count: number) => string;
  resizeColumn?: (name: string) => string;
  apply?: string;
  clearAll?: string;
  remove?: string;
  activeFilters?: string;
  emptyTitle?: string;
  emptyFilteredTitle?: string;
  emptyFilteredText?: string;
  clearFilters?: string;
  errorTitle?: string;
  retry?: string;
  selectRow?: string;
  selectPage?: string;
  selected?: (count: number) => string;
  selectAllRows?: (count: number) => string;
  clearSelection?: string;
  expandRow?: string;
  collapseRow?: string;
  rowActions?: string;
  sorted?: (name: string, dir?: "asc" | "desc") => string;
}
/** Writes the rows as an .xlsx file (the bytes). Use it in an action: hand the bytes to a download (see the Actions examples). */
export declare const toXlsx: XlsxExporter;
/** What an action of a DataTable is given. */
export interface DataTableActionContext {
  /** The state of the table (page, sort, search, filters, selection...). */
  state: DataTableState;
  /** The rows after search and filters, in the order shown (the rows of the page in server mode). */
  rows: any[];
  /** The rows of the page that is on screen. */
  pageRows: any[];
  /** The columns that are shown, ready for `toXlsx`. */
  columns: DataTableColumn[];
  /** Whether the table is loading. */
  loading: boolean;
  /** Changes the state, like a click would: a patch, or a function of the state. */
  setState: (
    change:
      | Partial<DataTableState>
      | ((state: DataTableState) => Partial<DataTableState>),
  ) => void;
  /** The rows of `data` that are selected. */
  readonly selectedRows: any[];
}
/** A button (`onClick`) or a menu (`items`) in the toolbar of a DataTable. */
export interface DataTableAction {
  id?: string;
  label: string;
  icon?: ReactNode;
  /** Shows only the icon; `label` still names the button. */
  iconOnly?: boolean;
  /** @default "outline" */
  variant?: "primary" | "secondary" | "outline" | "danger";
  /** Return a promise and the button shows its spinner until it ends. */
  onClick?: (ctx: DataTableActionContext) => void | Promise<unknown>;
  /** Entries of a menu; each `onSelect` gets the context. */
  items?: (
    | {
        label: string;
        onSelect?: (ctx: DataTableActionContext) => void;
        disabled?: boolean;
        variant?: "danger";
      }
    | { type: "separator" }
  )[];
  loading?: boolean | ((ctx: DataTableActionContext) => boolean);
  disabled?: boolean | ((ctx: DataTableActionContext) => boolean);
}
/** A date range for a column: `{ from, to }` as "YYYY-MM-DD". */
export declare const dateRangeFilter: DataTableFilter<{
  from?: string;
  to?: string;
}>;
/** Several values for a column; the cell must be one of them. */
export declare const multiSelectFilter: DataTableFilter<string[]>;

export type LabelsName =
  | "Alert"
  | "AppShell"
  | "Avatar"
  | "BarChart"
  | "Barcode"
  | "Breadcrumb"
  | "Calendar"
  | "Carousel"
  | "CommandPalette"
  | "CopyButton"
  | "DataTable"
  | "DatePicker"
  | "DateRangePicker"
  | "Dialog"
  | "DonutChart"
  | "ErrorBoundary"
  | "FilePreview"
  | "FileUpload"
  | "Form"
  | "InlineEdit"
  | "Kanban"
  | "Link"
  | "NavMenu"
  | "NumberInput"
  | "Pagination"
  | "PasswordInput"
  | "PhoneInput"
  | "QRCode"
  | "RangeSlider"
  | "Rating"
  | "Scanner"
  | "Scheduler"
  | "SearchInput"
  | "SearchSelect"
  | "SelectDropdown"
  | "SignaturePad"
  | "Sortable"
  | "Sparkline"
  | "Spinner"
  | "Splitter"
  | "TagInput"
  | "ThemeToggle"
  | "TimePicker"
  | "Toaster"
  | "Tour"
  | "TransferList"
  | "TreeSelect";

/** The texts by component name: the keys are on the Language docs page. */
export type Labels = Partial<Record<LabelsName, Record<string, any>>>;

export declare function LabelsProvider(props: {
  labels?: Labels;
  locale?: string;
  children?: ReactNode;
}): ReactElement;
