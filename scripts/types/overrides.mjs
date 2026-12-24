// Types the docs props tables write loosely ("Item[]", "node", "{ value, label }[]").
// The generator takes a docs type as it is when it is valid TypeScript, and
// uses this table for the rest. Keys are "Component.prop".
export const overrides = {
  "Select.options": "SelectNativeOption[] | SelectNativeGroup[]",
  "SelectDropdown.options": "DropdownOption[]",
  "SearchSelect.options": "DropdownOption[]",
  "MultiSelect.options": "DropdownOption[]",
  "SearchSelect.filterOption":
    "(option: DropdownOption, query: string) => boolean",
  "MultiSelect.filterOption":
    "(option: DropdownOption, query: string) => boolean",
  "CheckboxGroup.options": "ChoiceOption[]",
  "RadioGroup.options": "ChoiceOption[]",
  "TransferList.options": "ChoiceOption[]",
  "SegmentedControl.options": "SegmentedOption[]",
  "Checkbox.onChange": "(event: ChangeEvent<HTMLInputElement>) => void",
  "Switch.onChange": "(event: ChangeEvent<HTMLInputElement>) => void",
  "PhoneInput.countries": "PhoneCountry[]",
  "FileUpload.onReject": "(rejections: FileRejection[]) => void",
  "CopyButton.value": "string | (() => string)",
  "DropdownMenu.items": "DropdownMenuEntry[]",
  "Popover.content": "ReactNode | ((api: { close: () => void }) => ReactNode)",
  "CommandPalette.items": "CommandItem[]",
  "CommandPalette.onSelect": "(item: CommandItem) => void",
  "TreeView.items": "TreeNode[]",
  "TreeSelect.items": "TreeNode[]",
  "Tour.steps": "TourStep[]",
  "Scanner.onScan": "(read: ScanRead) => void",
  "Scanner.detector":
    "(source: any) => Promise<{ rawValue?: string; value?: string; format?: string }[]>",
  "Scanner.labels": "Record<string, string>",
  "Scheduler.events": "SchedulerEvent[]",
  "Scheduler.views": "SchedulerView[]",
  "Scheduler.onViewChange": "(view: SchedulerView) => void",
  "Scheduler.view": "SchedulerView",
  "Scheduler.defaultView": "SchedulerView",
  "Scheduler.labels": "SchedulerLabels",
  "Scheduler.fields": "(string | SchedulerField)[]",
  "Scheduler.renderForm":
    "(form: { draft: SchedulerEvent; change: (patch: Partial<SchedulerEvent>) => void; isNew: boolean; error: Record<string, string> }) => ReactNode",
  "Scheduler.validate":
    "(event: SchedulerEvent, state: { isNew: boolean }) => string | void",
  "Tour.labels":
    "{ back?: string; next?: string; skip?: string; done?: string }",
  "TreeSelect.onChange": "(id: any, node: TreeNode | null) => void",
  "TreeView.onSelectedChange": "(id: any, node: TreeNode) => void",
  "TreeView.onExpandedChange": "(ids: Id[]) => void",
  "TransferList.onChange": "(values: any) => void",
  "Carousel.slidesPerView":
    "number | { base?: number; sm?: number; lg?: number }",
  "Carousel.slideLabel": "(index: number, count: number) => string",
  "Carousel.dotLabel": "(index: number) => string",
  "Sortable.items": "SortableItem[]",
  "Sortable.onChange": "(items: any) => void",
  "Sortable.renderItem":
    "(item: SortableItem, state: { index: number; dragging: boolean }) => ReactNode",
  "Sortable.getLabel": "(item: SortableItem) => string",
  "Sortable.handleLabel": "(item: SortableItem) => string",
  "Sortable.announcements": "DragAnnouncements",
  "Kanban.columns": "KanbanColumn[]",
  "Kanban.onChange": "(columns: any) => void",
  "Kanban.renderCard":
    "(card: KanbanCard, state: { column: KanbanColumn; dragging: boolean; content: ReactNode; handle: ReactNode }) => ReactNode",
  "Kanban.renderColumnHeader": "(column: KanbanColumn) => ReactNode",
  "Kanban.getLabel": "(card: KanbanCard) => string",
  "Kanban.handleLabel": "(card: KanbanCard) => string",
  "Kanban.announcements": "DragAnnouncements",
  "Stat.change": "string | number",
  "DescriptionList.items": "DescriptionItem[]",
  "Timeline.items": "TimelineItem[]",
  "Tabs.items": "TabItem[]",
  "Tabs.onChange": "(value: any) => void",
  "Breadcrumb.items": "BreadcrumbItem[]",
  "PageHeader.breadcrumbs": "BreadcrumbItem[]",
  "NavMenu.items": "NavEntry[]",
  "NavMenu.onSelect": "(item: NavItem, event: SyntheticEvent) => void",
  "Stepper.steps": "{ label: ReactNode; description?: ReactNode }[]",
  "Accordion.items": "AccordionItem[]",
  "Accordion.value": "Id | Id[] | null",
  "Accordion.defaultValue": "Id | Id[] | null",
  "Accordion.onChange": "(value: any) => void",
  "Progress.thresholds": "{ at: number; variant: Variant }[]",
  "Spinner.label": "string | null",
  "DateRangePicker.presets": "DateRangePreset[]",
  "DataTable.bulkActions":
    "(api: { ids: string[]; rows: any[]; clear: () => void }) => ReactNode",
  "BarChart.data": "{ label?: string; value?: number; [key: string]: any }[]",
  "BarChart.series": "{ key: string; name?: string; color?: string }[]",
  "DonutChart.data": "{ label: string; value: number; color?: string }[]",
  "DataTable.actions": "(DataTableAction | null | undefined | false)[]",
  "DataTable.density": '"comfortable" | "compact"',
  "DataTable.views": "DataTableView[]",
  "DataTable.onSaveView":
    '(view: { name: string; state: DataTableView["state"] }) => void',
  "DataTable.onDeleteView": "(view: DataTableView) => void",
  "DataTable.onSelectAll":
    "(state: DataTableState) => string[] | Promise<string[]>",
  "DataTable.onRowClick":
    "(row: any, event: SyntheticEvent, index: number) => void",
  "Pagination.getSummary":
    "(range: { from: number; to: number; total: number }) => ReactNode",
  // A pair, but state that starts as [20, 80] is typed number[] in plain JS.
  "RangeSlider.value": "number[]",
  "RangeSlider.defaultValue": "number[]",
  "RangeSlider.onChange": "(value: any) => void",
  "RangeSlider.onChangeEnd": "(value: any) => void",
};

// The element the root is, for the HTML attributes a component passes through.
// Everything not listed is a plain element (HTMLAttributes<HTMLElement>).
export const bases = {
  SignaturePad: ["HTMLAttributes<HTMLDivElement>", "SignaturePadHandle"],
  Input: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  PasswordInput: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  NumberInput: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  CurrencyInput: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  SearchInput: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  PhoneInput: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  Checkbox: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  Switch: ["InputHTMLAttributes<HTMLInputElement>", "HTMLInputElement"],
  Textarea: [
    "TextareaHTMLAttributes<HTMLTextAreaElement>",
    "HTMLTextAreaElement",
  ],
  Select: ["SelectHTMLAttributes<HTMLSelectElement>", "HTMLSelectElement"],
  Link: ["AnchorHTMLAttributes<HTMLAnchorElement>", "HTMLAnchorElement"],
  Table: ["TableHTMLAttributes<HTMLTableElement>", "HTMLTableElement"],
  CopyButton: ["ButtonHTMLAttributes<HTMLButtonElement>", "HTMLButtonElement"],
};
