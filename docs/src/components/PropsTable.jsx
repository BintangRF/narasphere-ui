/**
 * rows: [{ name, type, default, description }]
 * nameLabel: the header of the first column ("Prop", or "Variable" for CSS
 * variables).
 *
 * A table from the md breakpoint up; on smaller screens each prop is a card,
 * so nothing has to be scrolled sideways.
 */
export default function PropsTable({ rows, nameLabel = "Prop" }) {
  return (
    <div className="my-6">
      {/* Phones and small tablets: one card per prop */}
      <ul className="m-0 grid list-none gap-3 p-0 md:hidden">
        {rows.map((r) => (
          <li
            key={r.name}
            className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
          >
            <div className="font-mono text-[0.8125rem] font-medium wrap-anywhere text-brand dark:text-brand-light">
              {r.name}
            </div>
            <dl className="m-0 mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              <dt className="text-slate-500 dark:text-slate-400">Type</dt>
              <dd className="m-0 min-w-0 font-mono text-[0.8125rem] wrap-anywhere text-slate-700 dark:text-slate-300">
                {r.type}
              </dd>
              {r.default != null && r.default !== "" && (
                <>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Default
                  </dt>
                  <dd className="m-0 min-w-0 font-mono text-[0.8125rem] wrap-anywhere text-slate-700 dark:text-slate-300">
                    {r.default}
                  </dd>
                </>
              )}
            </dl>
            {r.description && (
              <p className="mb-0 mt-2 text-sm text-slate-600 dark:text-slate-400">
                {r.description}
              </p>
            )}
          </li>
        ))}
      </ul>

      {/* md and up: table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 max-md:hidden dark:border-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            <tr>
              <th className="px-4 py-3 font-semibold">{nameLabel}</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Default</th>
              <th className="px-4 py-3 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.name} className="align-top">
                <td className="px-4 py-3 font-mono text-[0.8125rem] font-medium whitespace-nowrap text-brand dark:text-brand-light">
                  {r.name}
                </td>
                <td className="px-4 py-3 font-mono text-[0.8125rem] text-slate-600 dark:text-slate-400">
                  {r.type}
                </td>
                <td className="px-4 py-3 font-mono text-[0.8125rem] whitespace-nowrap text-slate-600 dark:text-slate-400">
                  {r.default ?? ""}
                </td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                  {r.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
