/**
 * Small reference table. From the md breakpoint up it is a table; on smaller
 * screens each row is a card, so nothing has to be scrolled sideways.
 * columns: string[], rows: ReactNode[][] (the first cell is the row title).
 */
export default function RefTable({ columns, rows }) {
  return (
    <div className="my-6">
      <ul className="m-0 grid list-none gap-3 p-0 md:hidden">
        {rows.map((cells, i) => (
          <li
            key={i}
            className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {cells[0]}
            </div>
            <dl className="m-0 mt-2 grid gap-1 text-sm">
              {cells.slice(1).map((cell, j) => (
                <div key={j}>
                  <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {columns[j + 1]}
                  </dt>
                  <dd className="m-0 text-slate-600 dark:text-slate-400">
                    {cell}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <div className="overflow-x-auto rounded-xl border border-slate-200 max-md:hidden dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-4 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((cells, i) => (
              <tr key={i} className="align-top">
                {cells.map((cell, j) => (
                  <td
                    key={j}
                    className={
                      j === 0
                        ? "px-4 py-3 font-medium text-slate-900 dark:text-slate-100"
                        : "px-4 py-3 text-slate-600 dark:text-slate-400"
                    }
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
