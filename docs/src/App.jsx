import { useEffect, useState } from "react";
import { ThemeToggle } from "narasphere-ui";
import { GITHUB_URL, LIBRARY_NAME, PACKAGE_NAME, VERSION } from "./config";
import { redirects, routes, sections } from "./routes";
import { Sidebar } from "./components/Sidebar";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  GitHubIcon,
  MenuIcon,
} from "./components/icons";

// Hash-based routing (#/components/button) works on any static host
// without server rewrites. A second # picks a heading on the page:
// #/theming#status is the page /theming, scrolled to the heading with id "status".
function getPath() {
  const path = window.location.hash.replace(/^#/, "") || "/";
  return redirects[path] ?? path;
}

// The examples that keep their state in the address bar (urlState) leave
// "?orders.page=2" behind. It belongs to that page, so it goes when the page
// changes.
const routeOf = (path) => path.split("#")[0];

function useHashPath() {
  const [path, setPath] = useState(getPath);
  useEffect(() => {
    let route = routeOf(getPath());
    const onChange = () => {
      const next = getPath();
      if (routeOf(next) !== route && window.location.search) {
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.hash,
        );
      }
      route = routeOf(next);
      setPath(next);
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

function splitAnchor(full) {
  const i = full.indexOf("#");
  return i === -1 ? [full, ""] : [full.slice(0, i), full.slice(i + 1)];
}

function navigate(path) {
  window.location.hash = path;
}

function GitHubLink({ className = "" }) {
  if (!GITHUB_URL) {
    return (
      <span
        title="GitHub repository coming soon"
        className={`inline-flex cursor-not-allowed items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-400 dark:text-slate-500 ${className}`}
      >
        <GitHubIcon className="size-5" />
        <span className="hidden sm:inline">GitHub</span>
        <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[0.625rem] font-medium tracking-wide text-slate-500 uppercase">
          Soon
        </span>
      </span>
    );
  }
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-slate-600 dark:text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 ${className}`}
    >
      <GitHubIcon className="size-5" />
      <span className="hidden sm:inline">GitHub</span>
    </a>
  );
}

export default function App() {
  const [path, anchor] = splitAnchor(useHashPath());
  const [menuOpen, setMenuOpen] = useState(false);

  const index = Math.max(
    0,
    routes.findIndex((r) => r.path === path),
  );
  const route = routes[index];
  const prev = routes[index - 1];
  const next = routes[index + 1];
  const Page = route.component;

  useEffect(() => {
    document.title = `${route.title} | ${LIBRARY_NAME}`;
  }, [route]);

  // A new page starts at the top, a link with an anchor goes to its heading.
  useEffect(() => {
    const target = anchor && document.getElementById(anchor);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [route, anchor]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="-ml-1 cursor-pointer rounded-md p-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>
          <a
            href="#/"
            className="flex shrink-0 items-center gap-2 font-semibold whitespace-nowrap text-slate-900 dark:text-slate-100"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-brand text-sm font-bold text-white">
              N
            </span>
            {LIBRARY_NAME}
          </a>
          <a
            href={`https://www.npmjs.com/package/${PACKAGE_NAME}/v/${VERSION}`}
            target="_blank"
            rel="noreferrer"
            title={`${PACKAGE_NAME}@${VERSION} on npm`}
            className="hidden rounded-full border border-slate-200 px-2 py-0.5 font-mono text-xs text-slate-500 transition-colors hover:border-brand/40 hover:text-slate-900 sm:inline-block dark:border-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
          >
            v{VERSION}
          </a>
          <div className="ml-auto flex items-center gap-2">
            <GitHubLink />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-slate-900/30"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white dark:bg-slate-950 p-4 shadow-xl">
            <div className="mb-4 flex shrink-0 items-center justify-between">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {LIBRARY_NAME}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="cursor-pointer rounded-md p-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <Sidebar
                current={route.path}
                onNavigate={() => setMenuOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl gap-10 px-4 sm:px-6">
        {/* Desktop sidebar */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 pt-8 lg:block">
          <Sidebar current={route.path} />
        </aside>

        {/* Content */}
        <main className="min-w-0 flex-1 py-8 lg:py-10">
          <article className="doc mx-auto max-w-3xl">
            <p className="mb-2 text-sm font-medium text-brand dark:text-brand-light">
              {sections.find((s) => s.items.includes(route)).title}
            </p>
            <Page navigate={navigate} />

            {/* Prev / next */}
            <div className="mt-16 flex gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
              {prev && (
                <a
                  href={`#${prev.path}`}
                  className="no-underline group flex flex-1 flex-col items-start rounded-xl border border-slate-200 dark:border-slate-800 p-4 transition-colors hover:border-brand/40 dark:hover:border-brand-light/40"
                >
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <ArrowLeftIcon className="size-3.5" /> Previous
                  </span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-brand dark:group-hover:text-brand-light">
                    {prev.title}
                  </span>
                </a>
              )}
              {next && (
                <a
                  href={`#${next.path}`}
                  className="no-underline group ml-auto flex flex-1 flex-col items-end rounded-xl border border-slate-200 dark:border-slate-800 p-4 transition-colors hover:border-brand/40 dark:hover:border-brand-light/40"
                >
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    Next <ArrowRightIcon className="size-3.5" />
                  </span>
                  <span className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-brand dark:group-hover:text-brand-light">
                    {next.title}
                  </span>
                </a>
              )}
            </div>

            <footer className="mt-10 pb-6 text-sm text-slate-400 dark:text-slate-500">
              {LIBRARY_NAME} v{VERSION} · Built with React, Vite and Tailwind
              CSS.
            </footer>
          </article>
        </main>
      </div>
    </div>
  );
}
