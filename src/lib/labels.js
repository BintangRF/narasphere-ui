// The words the components show or read out, and the language they use.
//
// Each component keeps its own defaults. <LabelsProvider> replaces them for a
// whole app, by component name, and a prop on one component wins over both.
import { createContext, useContext } from "react";

export const LabelsContext = /* @__PURE__ */ createContext({ labels: {} });

/** Later sources win; a key that is `undefined` does not replace anything. */
export function mergeLabels(...sources) {
  const out = {};
  for (const source of sources) {
    for (const key in source) {
      if (source[key] !== undefined) out[key] = source[key];
    }
  }
  return out;
}

/** What the provider says for one component: the same object between renders. */
export function useSharedLabels(name) {
  return useContext(LabelsContext).labels[name];
}

/** The texts of one component: its defaults, the provider's, then its props. */
export function useLabels(name, defaults, own) {
  return mergeLabels(defaults, useSharedLabels(name), own);
}

/** The locale: the component's own, else the provider's, else `fallback`. */
export function useLocale(own, fallback) {
  const { locale } = useContext(LabelsContext);
  return own ?? locale ?? fallback;
}
