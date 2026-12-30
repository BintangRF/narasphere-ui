import { useContext, useMemo } from "react";
import { LabelsContext, mergeLabels } from "../../lib/labels";

/**
 * LabelsProvider: the words and the language of every component under it, set
 * once. `labels` is an object by component name, whose keys are the names of
 * that component's text props or of its `labels` object:
 *
 *   { Pagination: { pageSizeLabel: "Baris per halaman" },
 *     DataTable: { filters: "Saring", emptyTitle: "Belum ada data" } }
 *
 * `locale` is the language of dates and numbers ("id-ID"). A prop on one
 * component wins over the provider. Providers can be nested: the inner one
 * changes only what it names. Keep `labels` outside the component (or
 * memoized), so it is the same object on every render.
 */
export default function LabelsProvider({ labels, locale, children }) {
  const parent = useContext(LabelsContext);
  const value = useMemo(() => {
    const merged = { ...parent.labels };
    for (const name in labels)
      merged[name] = mergeLabels(merged[name], labels[name]);
    return { labels: merged, locale: locale ?? parent.locale };
  }, [parent, labels, locale]);
  return (
    <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
  );
}
