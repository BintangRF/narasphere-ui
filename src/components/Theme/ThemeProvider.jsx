import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";

const ThemeContext = /* @__PURE__ */ createContext(null);
const THEMES = ["light", "dark", "system"];
const MEDIA = "(prefers-color-scheme: dark)";
const isBrowser = typeof window !== "undefined";
const useIsoLayoutEffect = isBrowser ? useLayoutEffect : useEffect;

function readStorage(key) {
  try {
    const v = window.localStorage.getItem(key);
    return THEMES.includes(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * Provides light / dark / system theme to the app.
 * Sets `data-theme="light|dark"` (and the `dark` class) on <html>,
 * remembers the choice in localStorage and follows the OS for "system".
 */
export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "narasphere-theme",
  enableStorage = true,
  darkClass = "dark",
}) {
  const [theme, setThemeState] = useState(
    () =>
      (isBrowser && enableStorage && readStorage(storageKey)) || defaultTheme,
  );
  const [systemDark, setSystemDark] = useState(
    () => isBrowser && window.matchMedia?.(MEDIA).matches,
  );

  // Follow OS changes.
  useEffect(() => {
    const mq = window.matchMedia?.(MEDIA);
    if (!mq) return;
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Sync between browser tabs.
  useEffect(() => {
    if (!enableStorage) return;
    const onStorage = (e) => {
      if (e.key === storageKey)
        setThemeState(THEMES.includes(e.newValue) ? e.newValue : defaultTheme);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [enableStorage, storageKey, defaultTheme]);

  const resolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.style.colorScheme = resolvedTheme;
    if (darkClass) root.classList.toggle(darkClass, resolvedTheme === "dark");
  }, [resolvedTheme, darkClass]);

  const setTheme = useCallback(
    (next) => {
      if (!THEMES.includes(next)) return;
      setThemeState(next);
      if (enableStorage) {
        try {
          window.localStorage.setItem(storageKey, next);
        } catch {
          // storage unavailable (private mode), keep in memory only
        }
      }
    },
    [enableStorage, storageKey],
  );

  const toggleTheme = useCallback(
    () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    [resolvedTheme, setTheme],
  );

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme, themes: THEMES }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/** Read and change the current theme. Must be used inside <ThemeProvider>. */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>.");
  return ctx;
}

/**
 * Inline script for <head> that applies the saved theme before React loads,
 * preventing a flash of the wrong theme. Keep `storageKey` in sync.
 */
export function getThemeScript(
  storageKey = "narasphere-theme",
  defaultTheme = "system",
  darkClass = "dark",
) {
  return `(function(){try{var t=localStorage.getItem(${JSON.stringify(storageKey)});if(t!=="light"&&t!=="dark"&&t!=="system")t=${JSON.stringify(defaultTheme)};if(t==="system")t=matchMedia("${MEDIA}").matches?"dark":"light";var r=document.documentElement;r.setAttribute("data-theme",t);r.style.colorScheme=t;${darkClass ? `if(t==="dark")r.classList.add(${JSON.stringify(darkClass)});` : ""}}catch(e){}})();`;
}
