import Code from "../components/Code";
import CodeBlock from "../components/CodeBlock";
import PropsTable from "../components/PropsTable";
import csvHelpers from "../examples/datatable/csv.js?raw";

// Pages of Table and DataTable. Same page as the other components
// (pages/ComponentDoc.jsx); `extra` is shown after the props table.

const columnRows = [
  {
    name: "key",
    type: "string",
    description:
      'The id of the column. It is also where the value is read from ("customer.name" reads a nested field), unless you give accessor. Used in the state and in the address bar.',
  },
  {
    name: "header",
    type: "ReactNode",
    description: "The title of the column.",
  },
  {
    name: "accessor",
    type: "string | (row) => any",
    description: "Where the value comes from, when it is not row[key].",
  },
  {
    name: "cell",
    type: "(value, row, { index }) => ReactNode",
    description:
      "How to show the value. Keep it outside the component or memoize it, so the rows are not drawn again for nothing.",
  },
  {
    name: "sortable",
    type: "boolean",
    default: "true",
    description:
      "Set false to turn sorting off. Empty values always go last. Text sorts by the browser's collator (case and accents ignored, INV-9 before INV-10).",
  },
  {
    name: "sortFn",
    type: "(a, b, rowA, rowB) => number",
    description:
      "Your own comparison, for two values that are not empty. The direction is applied for you.",
  },
  {
    name: "searchable",
    type: "boolean",
    default: "true",
    description: "Set false to leave the column out of the search.",
  },
  {
    name: "searchText",
    type: "(row) => string",
    description: "The text the search looks at, when it is not the value.",
  },
  {
    name: "filter",
    type: '"text" | "select" | "boolean" | "number" | filter',
    description:
      "Adds the column to the Filters dialog. dateRangeFilter and multiSelectFilter are imported on their own, so apps that do not use them do not carry them.",
  },
  {
    name: "filterOptions",
    type: "{ value, label }[]",
    description: 'The choices of a "select" or multiSelectFilter column.',
  },
  {
    name: "hideable",
    type: "boolean",
    default: "true",
    description: "Set false to keep the column out of the Columns menu.",
  },
  {
    name: "defaultHidden",
    type: "boolean",
    default: "false",
    description: "Starts hidden. The Columns menu shows it again.",
  },
  {
    name: "align",
    type: '"start" | "center" | "end"',
    default: '"start"',
    description: 'Use "end" for numbers.',
  },
  {
    name: "width, minWidth, maxWidth",
    type: "string",
    description:
      'A CSS length such as "10rem" or "20%" for the header and the cells.',
  },
  {
    name: "pin",
    type: '"start" | "end"',
    description:
      "Keeps the column at the start or the end while the table scrolls sideways. Pinned columns always stay at their edge, whatever the order. When more than one column is pinned on a side, give each one except the last a width in rem, so the next one knows where to stick.",
  },
  {
    name: "wrap",
    type: "boolean",
    default: "true",
    description:
      "Set false to keep each cell on one line, cut with an ellipsis (give the column a maxWidth).",
  },
  {
    name: "className",
    type: "string | ((value, row, { index }) => string)",
    description:
      "Extra classes for the cells of the column. A function colors single cells by their value.",
  },
  {
    name: "headerClassName",
    type: "string",
    description: "Extra classes for the header cell.",
  },
  {
    name: "footer",
    type: "({ rows, allRows }) => ReactNode",
    description:
      "Adds a footer row, for a total. rows are the rows of this page; allRows are all the rows after search and filters (client mode only).",
  },
  {
    name: "card",
    type: '"title" | "stack" | "row" | false',
    description:
      'How the column looks in a card (mobile="cards"). "title" is the big heading (the first column, unless another says so), "stack" puts the value under its label (for a badge or a long text), "row" is label and value on one line (the default), false leaves the column out of the cards.',
  },
  {
    name: "groupable",
    type: "boolean",
    default: "the table's groupBy",
    description:
      'Whether the column is in the "Group by" menu. With groupBy on the table every column is; give false to leave one out (an id, an amount). true puts one column in the menu without turning groupBy on for the rest.',
  },
  {
    name: "groupLabel",
    type: "(value, rows) => ReactNode",
    description:
      "How the group is named in its line, when the cell is not what you want there. Without it the group shows the column's cell (so a status Badge stays a Badge), or the text of the value.",
  },
  {
    name: "groupSummary",
    type: "({ rows, value }) => ReactNode",
    description:
      "Fills this column's cell in the line that opens each group, for a subtotal. rows are all the rows of the group (client mode).",
  },
  {
    name: "exportValue",
    type: "(row) => any",
    description:
      "The value an export writes for this column, when it is not the value (toXlsx uses it, and so does the csv.js helper).",
  },
];

const stateRows = [
  {
    name: "page",
    type: "number",
    default: "1",
    description: "The page, from 1.",
  },
  {
    name: "pageSize",
    type: "number",
    default: "first of pageSizes",
    description: "Rows per page.",
  },
  {
    name: "sort",
    type: "{ key, dir: 'asc' | 'desc' }[]",
    default: "[]",
    description: "The sort. More than one entry sorts by the next when equal.",
  },
  {
    name: "search",
    type: "string",
    default: '""',
    description: "The words of the search. Every word has to be found.",
  },
  {
    name: "filters",
    type: "{ [key]: value }",
    default: "{}",
    description:
      "The value of each filter: a string (text, select), true or false (boolean), { min, max } (number), { from, to } (dateRangeFilter), an array (multiSelectFilter).",
  },
  {
    name: "groupBy",
    type: "string",
    default: '""',
    description:
      "The key of the column the rows are grouped by. Empty is no grouping. Set it in defaultState to start grouped.",
  },
  {
    name: "columnVisibility",
    type: "{ [key]: false }",
    default: "{}",
    description: "The hidden columns. A column that is not listed is shown.",
  },
  {
    name: "columnOrder",
    type: "string[]",
    default: "[]",
    description:
      "The keys of the columns in the order the person chose (columnReorder). Empty is the order of columns. Not kept in the address bar.",
  },
  {
    name: "columnWidths",
    type: "{ [key]: number }",
    default: "{}",
    description:
      "The widths in rem the person chose (columnResize). Not kept in the address bar.",
  },
  {
    name: "selection",
    type: "string[]",
    default: "[]",
    description:
      "The ids of the selected rows, as strings. They stay selected on other pages.",
  },
];

const urlRows = [
  { name: "page", type: "?page=3", description: "Left out for page 1." },
  {
    name: "size",
    type: "?size=25",
    description: "Must be one of pageSizes, else the default is used.",
  },
  {
    name: "sort",
    type: "?sort=date.desc,name.asc",
    description: "Column, a dot, the direction. Shift click adds a column.",
  },
  { name: "q", type: "?q=anna", description: "The search." },
  {
    name: "group",
    type: "?group=status",
    description:
      "The column the rows are grouped by. Only a column that is in the Group by menu can be named.",
  },
  {
    name: "hide",
    type: "?hide=email,phone",
    description: "The hidden columns.",
  },
  {
    name: "f.<column>",
    type: "?f.status=open  ?f.amount=100..500  ?f.paid=true  ?f.date=2026-01-01..2026-01-31",
    description:
      "One parameter for each filter. A range can be open: 100.. or ..500. A multiSelectFilter writes its values with commas.",
  },
  {
    name: "sel",
    type: "?sel=a,b",
    description:
      'Only with include: ["selection"]. The selection stays out of the address by default, because a list of ids can be very long.',
  },
];

export const tableDocs = [
  {
    section: "Tables",
    slug: "table",
    title: "Table",
    description:
      "The styled markup of a table, with no behavior. Use it for a small table you fill yourself.",
    hero: "table/TableBasic",
    usage: `<Table aria-label="Order lines">
  <TableHead>
    <TableRow>
      <TableHeader>Item</TableHeader>
      <TableHeader align="end">Qty</TableHeader>
    </TableRow>
  </TableHead>
  <TableBody>
    <TableRow>
      <TableCell>Desk</TableCell>
      <TableCell align="end">2</TableCell>
    </TableRow>
  </TableBody>
</Table>`,
    examples: [
      {
        title: "Height and width",
        description:
          "className lands on the box around the table. Give it a height and the rows scroll while the header stays. A table wider than the box scrolls inside it, the page never does.",
        example: "table/TableScroll",
      },
    ],
    notes: (
      <>
        <p>
          The parts are <Code>Table</Code>, <Code>TableHead</Code>,{" "}
          <Code>TableBody</Code>, <Code>TableFoot</Code>, <Code>TableRow</Code>,{" "}
          <Code>TableHeader</Code> (a <Code>th</Code>), <Code>TableCell</Code> (
          a <Code>td</Code>) and <Code>TableCaption</Code>. They render the
          elements of HTML, so a screen reader reads a real table. Each takes{" "}
          <Code>className</Code> and the props of its element. For sorting,
          filters and pages use <a href="#/components/data-table">DataTable</a>,
          which is made of these.
        </p>
        <CodeBlock
          code={`import {
  Table, TableHead, TableBody, TableFoot,
  TableRow, TableHeader, TableCell, TableCaption,
} from "narasphere-ui";`}
        />
      </>
    ),
    props: [
      {
        name: "tableClassName",
        type: "string",
        description: "Extra classes for the table element itself.",
      },
      {
        name: "striped",
        type: "boolean",
        default: "true",
        description:
          "Shades every other row of the body. The shade is see-through: the background of a col, a row or a cell that you set still shows.",
      },
      {
        name: "TableRow selected",
        type: "boolean",
        default: "false",
        description: "Highlights the row and sets aria-selected.",
      },
      {
        name: "TableHeader align, TableCell align",
        type: '"start" | "center" | "end"',
        default: '"start"',
        description: 'Use "end" for numbers.',
      },
      {
        name: "TableHeader sticky",
        type: "boolean",
        default: "true",
        description:
          "Keeps the header at the top of the box. It only shows when the box has a height and the rows scroll.",
      },
      {
        name: "TableHeader dense, TableCell dense",
        type: "boolean",
        default: "false",
        description: "Less space above and below the text.",
      },
      {
        name: "...props",
        type: "table attributes",
        description: "The other props, and the ref, go to the table element.",
      },
    ],
  },
  {
    section: "Tables",
    slug: "data-table",
    title: "DataTable",
    description:
      "A table with search, filters, sorting, pages, hidden columns, selection and actions of your own (refresh, export, import), for rows in the page or from a server.",
    hero: "datatable/DataTableBasic",
    usage: `const columns = [
  { key: "id", header: "Invoice" },
  { key: "customer", header: "Customer", filter: "text" },
  { key: "amount", header: "Amount", align: "end" },
];

<DataTable label="Orders" columns={columns} data={orders} search />`,
    examples: [
      {
        title: "Everything in the address bar",
        description:
          "urlState is one switch for all of it: page, page size, sort, search, filters and hidden columns. Reload the page or press Back, and the table is as you left it.",
        example: "datatable/DataTableUrl",
      },
      {
        title: "Two tables on one page",
        description:
          "Give each table its own prefix. They then keep separate parameters (?open.page=2&paid.q=anna) and never touch each other or the rest of the address.",
        example: "datatable/DataTableTwo",
      },
      {
        title: "Rows from a server",
        description:
          'mode="server" leaves the work to your API: data is the rows of the current page and rowCount the total. The table keeps the old rows while the next page loads, and shows the skeleton only the first time.',
        example: "datatable/DataTableServer",
      },
      {
        title: "An API without a total",
        description:
          "When the API only says whether there is a next page, give hasNextPage instead of rowCount. The pages are Previous, the page number and Next.",
        example: "datatable/DataTableNextPage",
      },
      {
        title: "Selection, details, actions and totals",
        description:
          "Selection lasts across pages. A row can open a details area, have a menu of actions, and the table can add a total row, keep its first column in view while it scrolls sideways, and have an action that exports a CSV.",
        example: "datatable/DataTableRows",
      },
      {
        title: "Arrange the columns",
        description:
          "Pin a column to the start or the end of the table, drag a column by its handle (or move it with the arrow keys) and drag the edge of a header to resize it. Rows can be made compact, and an action can export to Excel as well as CSV.",
        example: "datatable/DataTableLayout",
      },
      {
        title: "Cards on a phone",
        description:
          'mobile="cards" turns each row into a card on a narrow screen: the first column is the title, a column can be a stack or leave out, and "+N more" opens the other fields. The toolbar buttons show only their icon and a menu sorts. Make the window narrower than 40rem to see it; the table comes back above that.',
        example: "datatable/DataTableCards",
      },
      {
        title: "Your own actions: refresh, export and more",
        description:
          "actions adds buttons and menus to the toolbar. Each one is given the table (its rows, shown columns, selected rows and state), so Export is only a few lines (toXlsx from the library, and a small csv.js file of your own, shown below), and a Refresh button shows its spinner while your fetch runs.",
        example: "datatable/DataTableActions",
      },
      {
        title: "Import a file",
        description:
          "An import is an action that opens your own dialog. parseCsv (from the same csv.js file) reads the file in the browser; checking the rows and sending them to your API is up to you.",
        example: "datatable/DataTableImport",
      },
      {
        title: "Group by a column",
        description:
          "The groupBy prop adds the Group by menu. Each group has a line with its name, the number of rows and (with groupSummary) a subtotal; click it to fold the group, and with selectable its checkbox selects the whole group.",
        example: "datatable/DataTableGroup",
      },
      {
        title: "Saved views",
        description:
          "A view is a set of filters, sort, search and columns that you can come back to. The table shows the menu and tells you when one is saved or deleted; you keep them wherever you like.",
        example: "datatable/DataTableViews",
      },
      {
        title: "20,000 rows",
        description:
          "Client mode keeps up with a big list: search, sort and filter work on all the rows, and only one page is drawn. This is about the limit; past it use server mode.",
        example: "datatable/DataTableLarge",
      },
    ],
    notes: (
      <>
        <p>
          Everything is off until you ask: search with <Code>search</Code>, the
          Filters button (a dialog) appears when a column has a{" "}
          <Code>filter</Code>, the Columns menu (with Select all and Deselect
          all) with <Code>columnToggle</Code>, selection with{" "}
          <Code>selectable</Code>. Sorting is on for every column (click a
          header, Shift click to add a second column).
        </p>
        <p>
          <strong>Actions.</strong> Export, import, refresh and the like are not
          built in: they are <Code>actions</Code>, and the examples above show
          each one. Only <Code>toXlsx</Code> is in the library (writing an Excel
          file is long, and a page carries it only when it imports it). CSV is
          short, so <Code>toCsv</Code>, <Code>parseCsv</Code> and{" "}
          <Code>downloadFile</Code> are a file for you to copy, shown below, and
          you can change them freely. In server mode <Code>rows</Code> are the
          rows loaded, so an export of everything is an <Code>onClick</Code>{" "}
          that asks your API for the file (the state in <Code>ctx.state</Code>{" "}
          says what is searched and filtered). A column can give{" "}
          <Code>exportValue</Code> for what an export writes.
        </p>
        <CodeBlock title="csv.js" code={csvHelpers} />
        <p>
          <strong>Memoize the columns.</strong> Define <Code>columns</Code>{" "}
          outside the component, or in <Code>useMemo</Code>. A new array on
          every render makes the table do its work again.
        </p>
        <p>
          <strong>How many rows.</strong> In client mode (the default) the
          browser searches, filters and sorts <Code>data</Code>. Measured on a
          laptop, one change takes under 10 ms at 10,000 rows and about 100 ms
          at 50,000, and a phone is 3 to 5 times slower. Keep client mode to
          about 20,000 rows; above that use <Code>mode=&quot;server&quot;</Code>
          . Only one page of rows is ever drawn.
        </p>
        <p>
          <strong>Server mode.</strong> The table does not search, filter or
          sort. <Code>onStateChange</Code> is called after the first render and
          after every change with the whole state: ask your API for the page,
          size, sort, search and filters in it, and ignore the selection and the
          hidden columns. Cancel the request that is still running when a new
          one starts (an <Code>AbortController</Code>), or a slow answer can
          replace a newer one. An API that only says whether there is a next
          page can use <Code>hasNextPage</Code> instead of <Code>rowCount</Code>
          : the pages are then Previous, the page number and Next.
        </p>
        <p>
          <strong>Grouping.</strong> The groups are made of all the rows after
          search and filters, then cut into pages, so a group that is longer
          than a page continues on the next one under a new line (the number on
          the line is always the whole group). With no sort the groups come in
          the order of the column; with a sort, in the order of the sorted rows.
          Folding is not kept (it starts open) and a folded group is left out of
          &quot;select this page&quot;. In server mode the table only has one
          page, so it groups that page: have your API sort by{" "}
          <Code>groupBy</Code> (it is in the state) so a group is not split
          between pages.
        </p>
        <p>
          <strong>Rows and ids.</strong> Give <Code>getRowId</Code> (a stable id
          such as a database id), or rows are known by their <Code>id</Code>{" "}
          field. Selection needs it. Ids are handled as strings.
        </p>
        <p>
          <strong>Keyboard.</strong> The headers are buttons, so Tab and Enter
          sort, and Shift+Enter adds a column to the sort. A click on a row (
          <Code>onRowClick</Code>) is for the mouse: put a link or a button in a
          cell as well, so it can be reached with the keyboard.
        </p>
      </>
    ),
    extra: (
      <>
        <h2 id="columns">Columns</h2>
        <p>
          Each entry of <Code>columns</Code> is an object with these fields.
        </p>
        <PropsTable rows={columnRows} nameLabel="Field" />

        <h2 id="state">State</h2>
        <p>
          All the state is one object. Give <Code>state</Code> with{" "}
          <Code>onStateChange</Code> to keep it yourself,{" "}
          <Code>defaultState</Code> to start from other values (only the parts
          you give), or <Code>urlState</Code> to keep it in the address bar.
          Changing the search, a filter, the sort or the page size goes back to
          page 1.
        </p>
        <PropsTable rows={stateRows} nameLabel="Field" />

        <h2 id="url-state">Address bar</h2>
        <p>
          <Code>urlState</Code> is one switch for every feature above. Without
          it the table never touches the address. With{" "}
          <Code>urlState=&quot;orders&quot;</Code> every name starts with{" "}
          <Code>orders.</Code> (<Code>?orders.page=3</Code>), so two tables on
          one page do not mix; without a prefix use it for one table only.
          Values that are the default are left out, and a value that is not
          valid falls back to the default. The page is read on the first render,
          so the first request is already the right one. Search and the hidden
          columns replace the current entry; a page, a sort or a filter adds one
          that Back returns to.
        </p>
        <PropsTable rows={urlRows} nameLabel="Parameter" />
        <p>
          Pass an object for more: <Code>prefix</Code>, <Code>include</Code>,{" "}
          <Code>searchParams</Code> (the address on the server, for server
          rendering) and <Code>adapter</Code>, for a router. A custom filter is
          written to the address only when it has <Code>serialize</Code> and{" "}
          <Code>parse</Code>.
        </p>
        <CodeBlock
          code={`// react-router
const [params, setParams] = useSearchParams();
const adapter = {
  get: () => params.toString(),
  set: (search, { replace }) => setParams(search, { replace }),
};

<DataTable urlState={{ prefix: "orders", adapter }} ... />`}
        />
      </>
    ),
    props: [
      {
        name: "columns",
        type: "DataTableColumn[]",
        description: "The columns. See Columns below.",
      },
      {
        name: "data",
        type: "any[]",
        description: "The rows. In server mode, the rows of the current page.",
      },
      {
        name: "getRowId",
        type: "(row: any) => string | number",
        description:
          "A stable id for a row. Without it the id field of the row is used.",
      },
      {
        name: "label",
        type: "string",
        description: "The accessible name of the table.",
      },
      {
        name: "caption",
        type: "string",
        description: "A caption read by screen readers (not shown).",
      },
      {
        name: "mode",
        type: '"client" | "server"',
        default: '"client"',
        description:
          "client: the table searches, filters, sorts and pages data. server: your API does, and you give one page.",
      },
      {
        name: "rowCount",
        type: "number",
        description: "Server mode: the number of rows in all.",
      },
      {
        name: "hasNextPage",
        type: "boolean",
        description:
          "Server mode, when the API has no total: only Previous and Next are shown.",
      },
      {
        name: "loading",
        type: "boolean",
        default: "false",
        description:
          "Shows a skeleton the first time, and dims the rows (and keeps them) while the next ones load.",
      },
      {
        name: "error",
        type: "ReactNode | Error",
        description: "Shows an error in place of the rows.",
      },
      {
        name: "onRetry",
        type: "() => void",
        description: "Adds a Try again button to the error.",
      },
      {
        name: "state",
        type: "DataTableState",
        description:
          "The whole state, to control it. Use with onStateChange. See State below.",
      },
      {
        name: "defaultState",
        type: "Partial<DataTableState>",
        description: "The state at the start, only the parts you give.",
      },
      {
        name: "onStateChange",
        type: "(state: DataTableState) => void",
        description:
          "Called after the first render and after every change, from a click or from the Back button.",
      },
      {
        name: "urlState",
        type: "boolean | string | DataTableUrlOptions",
        description:
          "Keeps the state in the address bar. true, a prefix, or an object. See Address bar below.",
      },
      {
        name: "pagination",
        type: "boolean",
        default: "true",
        description: "Set false to show every row (client mode).",
      },
      {
        name: "pageSizes",
        type: "number[] | null",
        default: "[10, 25, 50, 100]",
        description:
          "The page sizes to choose from, for example [25, 100, 500]. The first is the default size. null hides the choice (set the size with defaultState).",
      },
      {
        name: "maxPageSize",
        type: "number",
        default: "1000",
        description:
          "The most rows a page can have. A size above it is not offered in pageSizes, is not read from the address, and a state that asks for more is brought down to it. Without pageSizes (null) any size up to it is accepted from the address.",
      },
      {
        name: "search",
        type: "boolean",
        default: "false",
        description: "Shows a search box above the table.",
      },
      {
        name: "columnToggle",
        type: "boolean",
        default: "false",
        description: "Shows the Columns menu, to hide and show columns.",
      },
      {
        name: "mobile",
        type: '"table" | "cards"',
        default: '"table"',
        description:
          'On a phone (under 40rem) "cards" draws each row as a card instead of a table row: the first column is the title, the others are label and value, and cardFields of them show before "+N more". The sort moves to a menu (the headers are not there to click), and the buttons of the toolbar show only their icon (an action needs an icon for that). "table" keeps the table, which scrolls sideways. Wider than a phone it is always the table.',
      },
      {
        name: "cardFields",
        type: "number",
        default: "6",
        description:
          'How many fields a card shows before the "+N more" button that shows the rest. A number under 1 shows all.',
      },
      {
        name: "groupBy",
        type: "boolean",
        default: "false",
        description:
          'Shows the Group by menu: the rows with the same value in a column sit together under a line that names the group. Every column can be chosen; a column says no with groupable: false. To start grouped, give the column in defaultState: { groupBy: "status" }.',
      },
      {
        name: "actions",
        type: "DataTableAction[]",
        description:
          "Buttons and menus of your own in the toolbar: refresh, export, import, anything. { label, onClick(ctx) } is a button and { label, items: [{ label, onSelect(ctx) }] } a menu. ctx is the table: rows (after search and filters), pageRows, columns (the ones shown), selectedRows, state, loading and setState. If onClick returns a promise the button shows its spinner until it ends. Also loading, disabled (a value or a function of ctx), variant, icon and iconOnly.",
      },
      {
        name: "views",
        type: "{ id?, name: string, state: Partial<DataTableState> }[]",
        description:
          "Shows a Views menu with these saved views. A view keeps the sort, search, filters, hidden columns, column order, widths and page size; choosing one goes to page 1. The view that matches the table now has a check.",
      },
      {
        name: "onSaveView",
        type: "({ name: string, state }) => void",
        description:
          'Adds "Save current view" to the Views menu. The table asks for a name and tells you, you store it and give it back in views.',
      },
      {
        name: "onDeleteView",
        type: "(view) => void",
        description:
          "Adds a Delete a view group to the Views menu, with one entry for each view.",
      },
      {
        name: "density",
        type: '"comfortable" | "compact"',
        default: '"comfortable"',
        description: "Compact rows have less space above and below the text.",
      },
      {
        name: "densityToggle",
        type: "boolean",
        default: "false",
        description:
          "Shows a Compact rows button, so the person can switch. The choice is not kept in the state.",
      },
      {
        name: "columnReorder",
        type: "boolean",
        default: "false",
        description:
          "Adds a handle to each header. Drag it, or focus it and press the left and right arrow keys, to move the column. A column moves only among the columns pinned on the same side.",
      },
      {
        name: "columnResize",
        type: "boolean",
        default: "false",
        description:
          "Adds a handle at the edge of each header. Drag it, or focus it and press the arrow keys (Shift for bigger steps); a double click gives the column its own width back. The first change fixes the width of every column, so the table grows (and scrolls) instead of squeezing the others. Widths are between 3 and 80 rem.",
      },
      {
        name: "toolbar",
        type: "ReactNode",
        description: "Your own buttons, at the right of the toolbar.",
      },
      {
        name: "selectable",
        type: "boolean",
        default: "false",
        description:
          "Adds a checkbox to each row and a header checkbox for the rows of the page.",
      },
      {
        name: "isRowSelectable",
        type: "(row: any) => boolean",
        description: "Return false for a row that cannot be selected.",
      },
      {
        name: "onSelectAll",
        type: "(state: DataTableState) => string[] | Promise<string[]>",
        description:
          'Server mode: adds "Select all N rows" (N is rowCount) to the selection bar. Return the ids of every row that matches the current search and filters. If they change while the list loads, the answer is dropped. In client mode this is built in.',
      },
      {
        name: "bulkActions",
        type: "({ ids, rows, clear }) => ReactNode",
        description:
          "Buttons shown with the selection. rows are the selected rows that are in data.",
      },
      {
        name: "renderExpanded",
        type: "(row: any) => ReactNode",
        description: "Adds a button to each row that opens this details area.",
      },
      {
        name: "rowActions",
        type: "(row: any) => DropdownMenuEntry[]",
        description:
          "A menu of actions at the end of each row, in the form of DropdownMenu items.",
      },
      {
        name: "onRowClick",
        type: "(row: any, event, index: number) => void",
        description:
          "Called when a row is clicked, but not a link, button or field inside it.",
      },
      {
        name: "striped",
        type: "boolean",
        default: "true",
        description:
          "Shades every other row of the page. rowClassName and the className of a column still set their own colors. Cards are not striped.",
      },
      {
        name: "rowClassName",
        type: "string | ((row: any, index: number) => string)",
        description: "Extra classes for rows.",
      },
      {
        name: "stickyFirstColumn",
        type: "boolean",
        default: "false",
        description:
          'Keeps the first column in view while the table scrolls sideways. A shorthand for pin: "start" on the first column; use pin on the columns for more control.',
      },
      {
        name: "emptyState",
        type: "ReactNode",
        description: "Replaces the message shown when there are no rows.",
      },
      {
        name: "emptyText",
        type: "ReactNode",
        default: '"\\u2014"',
        description: "What a cell shows when its value is empty.",
      },
      {
        name: "locale",
        type: "string",
        description: "The language used to sort text and write dates.",
      },
      {
        name: "labels",
        type: "DataTableLabels",
        description:
          "The texts of the table, to translate them: search, filters, columns, clearAll, apply, emptyTitle, retry, selected(n) and more.",
      },
      {
        name: "tableClassName",
        type: "string",
        description: "Extra classes for the table element.",
      },
    ],
  },
];
