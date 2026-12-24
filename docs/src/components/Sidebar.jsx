import { useEffect, useId, useRef, useState } from "react";
import { sections } from "../routes";
import {
  ChevronDownIcon,
  ChevronsDownUpIcon,
  ChevronsUpDownIcon,
  CloseIcon,
  SearchIcon,
} from "./icons";

// A visible ring for keyboard focus only (the mouse never shows it).
const FOCUS_RING =
  "outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 dark:focus-visible:ring-brand-light/50";

// "Date & Time" and "date time" both match "datetime": compare letters and digits only.
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

function filterSections(query) {
  const q = normalize(query);
  if (!q) return null;
  return sections
    .map((section) => {
      const sectionHit = normalize(section.title).includes(q);
      const items = section.items.filter(
        (item) => sectionHit || normalize(item.title).includes(q),
      );
      return { ...section, items };
    })
    .filter((section) => section.items.length > 0);
}

// Scroll the list (not the page) just enough to show `el`, or center it.
function revealIn(nav, el, center = false) {
  if (!nav || !el) return;
  const n = nav.getBoundingClientRect();
  const l = el.getBoundingClientRect();
  if (l.top >= n.top && l.bottom <= n.bottom) return;
  if (center) nav.scrollTop += l.top - n.top - (n.height - l.height) / 2;
  else if (l.top < n.top) nav.scrollTop -= n.top - l.top;
  else nav.scrollTop += l.bottom - n.bottom;
}

function NavLink({ item, active, highlight, id, onClick }) {
  return (
    <a
      id={id}
      href={`#${item.path}`}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`-ml-px block rounded-r-md border-l-2 py-1.5 pr-3 pl-4 text-sm transition-colors ${FOCUS_RING} ${
        active
          ? "border-brand dark:border-brand-light bg-brand-soft dark:bg-brand/20 font-medium text-brand dark:text-brand-light"
          : "border-transparent text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100"
      } ${
        highlight
          ? active
            ? "ring-1 ring-brand/40 dark:ring-brand-light/40"
            : "bg-slate-100 dark:bg-slate-800/60"
          : ""
      }`}
    >
      {item.title}
    </a>
  );
}

export function Sidebar({ current, onNavigate }) {
  const currentSection = sections.find((s) =>
    s.items.some((i) => i.path === current),
  )?.title;

  // Only the group of the open page starts expanded, the others stay closed.
  const [open, setOpen] = useState(() => new Set([currentSection]));
  const [seenPath, setSeenPath] = useState(current);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0); // highlighted search result
  const uid = useId();
  const inputRef = useRef(null);
  const navRef = useRef(null);

  // Moving to another page (links, previous / next, back button) opens its
  // group. Done while rendering instead of in an effect, so no frame shows the
  // new page with its group still closed.
  if (seenPath !== current) {
    setSeenPath(current);
    if (!open.has(currentSection)) setOpen(new Set(open).add(currentSection));
  }

  const results = filterSections(query);
  const flat = results ? results.flatMap((s) => s.items) : [];
  const activeIdx = flat.length ? Math.min(active, flat.length - 1) : -1;
  const resultId = (i) => `${uid}-result-${i}`;
  const currentOpen = open.has(currentSection);
  const canCollapse = open.size > 1;

  // Keep the open page visible inside the scrolling list.
  useEffect(() => {
    const nav = navRef.current;
    revealIn(nav, nav?.querySelector('[aria-current="page"]'), true);
  }, [current, currentOpen]);

  // Keep the highlighted search result visible while moving with the arrows.
  useEffect(() => {
    if (activeIdx >= 0) {
      revealIn(navRef.current, document.getElementById(resultId(activeIdx)));
    }
  }, [activeIdx, query]);

  // "/" jumps to the search box, like on most documentation sites.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) {
        return;
      }
      const input = inputRef.current;
      if (!input || input.offsetParent === null) return; // this copy is hidden
      e.preventDefault();
      input.focus();
      input.select();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggle = (title) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(title)) next.add(title);
      return next;
    });

  // More than one group open: fold back to the current page's group.
  // Otherwise: open everything.
  const toggleAll = () =>
    setOpen(
      canCollapse
        ? new Set([currentSection])
        : new Set(sections.map((s) => s.title)),
    );

  const changeQuery = (value) => {
    setQuery(value);
    setActive(0);
  };

  const handleNavigate = () => {
    changeQuery("");
    onNavigate?.();
  };

  // Rows the arrow keys move through: group headers and links that are shown.
  const navItems = () =>
    [...navRef.current.querySelectorAll("button[aria-expanded], a")].filter(
      (el) => el.offsetParent !== null,
    );

  const focusItem = (el) => {
    if (!el) return;
    el.focus({ preventScroll: true });
    revealIn(navRef.current, el);
  };

  const onSearchKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) {
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((flat.length + activeIdx + step) % flat.length); // wraps
      } else if (!query.trim() && e.key === "ArrowDown") {
        const items = navItems();
        focusItem(
          items.find((el) => el.getAttribute("aria-current") === "page") ??
            items[0],
        );
      }
    } else if (e.key === "Enter" && activeIdx >= 0) {
      window.location.hash = flat[activeIdx].path;
      handleNavigate();
    } else if (e.key === "Escape") {
      if (query) changeQuery("");
      else e.currentTarget.blur();
    }
  };

  const onNavKeyDown = (e) => {
    const items = navItems();
    const i = items.indexOf(document.activeElement);
    if (i === -1) return;
    const el = items[i];
    const isHeader = el.hasAttribute("aria-expanded");
    let handled = true;
    switch (e.key) {
      case "ArrowDown":
        focusItem(items[Math.min(i + 1, items.length - 1)]);
        break;
      case "ArrowUp":
        if (i === 0) inputRef.current.focus();
        else focusItem(items[i - 1]);
        break;
      case "Home":
        focusItem(items[0]);
        break;
      case "End":
        focusItem(items[items.length - 1]);
        break;
      case "ArrowRight":
        if (!isHeader) handled = false;
        else if (el.getAttribute("aria-expanded") === "false") {
          toggle(el.dataset.group);
        } else focusItem(items[i + 1]);
        break;
      case "ArrowLeft": {
        if (isHeader) {
          if (el.getAttribute("aria-expanded") === "true") {
            toggle(el.dataset.group);
          } else handled = false;
        } else {
          const header = el.closest("ul")?.previousElementSibling;
          if (header instanceof HTMLButtonElement) focusItem(header);
          else handled = false;
        }
        break;
      }
      default:
        handled = false;
    }
    if (handled) e.preventDefault();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-4 flex shrink-0 gap-1.5">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            ref={inputRef}
            type="text"
            role="searchbox"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            onKeyDown={onSearchKeyDown}
            aria-activedescendant={
              activeIdx >= 0 ? resultId(activeIdx) : undefined
            }
            placeholder="Search docs"
            aria-label="Search documentation"
            autoComplete="off"
            spellCheck={false}
            className="h-9 w-full rounded-md border border-slate-200 bg-white pr-8 pl-8 text-sm text-slate-900 outline-hidden placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-brand-light dark:focus:ring-brand-light/20"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                changeQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className={`absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 ${FOCUS_RING}`}
            >
              <CloseIcon className="size-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-slate-200 px-1.5 font-sans text-xs text-slate-400 max-lg:hidden dark:border-slate-700 dark:text-slate-500">
              /
            </kbd>
          )}
        </div>
        <button
          type="button"
          onClick={toggleAll}
          disabled={!!results}
          aria-label={canCollapse ? "Collapse all groups" : "Expand all groups"}
          title={canCollapse ? "Collapse all groups" : "Expand all groups"}
          className={`grid size-9 shrink-0 cursor-pointer place-items-center rounded-md border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100 ${FOCUS_RING}`}
        >
          {canCollapse ? (
            <ChevronsDownUpIcon className="size-4" />
          ) : (
            <ChevronsUpDownIcon className="size-4" />
          )}
        </button>
      </div>

      <nav
        ref={navRef}
        aria-label="Documentation"
        onKeyDown={onNavKeyDown}
        className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-8"
      >
        {results ? (
          results.length === 0 ? (
            <p
              role="status"
              className="px-3 text-sm text-slate-500 dark:text-slate-400"
            >
              No results for &ldquo;{query.trim()}&rdquo;
            </p>
          ) : (
            <div className="space-y-5">
              {results.map((section) => (
                <div key={section.title}>
                  <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-slate-900 dark:text-slate-100 uppercase">
                    {section.title}
                  </p>
                  <ul className="ml-3 space-y-0.5 border-l border-slate-200 dark:border-slate-800">
                    {section.items.map((item) => {
                      const i = flat.indexOf(item);
                      return (
                        <li key={item.path}>
                          <NavLink
                            id={resultId(i)}
                            item={item}
                            active={item.path === current}
                            highlight={i === activeIdx}
                            onClick={handleNavigate}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-3">
            {sections.map((section) => {
              const isOpen = open.has(section.title);
              const hasCurrent = section.title === currentSection;
              const listId = `${uid}-${section.title.replace(/[^a-z0-9]/gi, "-")}`;
              return (
                <div key={section.title}>
                  <button
                    type="button"
                    data-group={section.title}
                    onClick={() => toggle(section.title)}
                    aria-expanded={isOpen}
                    aria-controls={listId}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${FOCUS_RING} ${
                      hasCurrent && !isOpen
                        ? "text-brand dark:text-brand-light"
                        : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {section.title}
                    <ChevronDownIcon
                      className={`size-4 text-slate-400 transition-transform dark:text-slate-500 ${
                        isOpen ? "" : "-rotate-90"
                      }`}
                    />
                  </button>
                  <ul
                    id={listId}
                    hidden={!isOpen}
                    className="mt-1 ml-3 space-y-0.5 border-l border-slate-200 dark:border-slate-800"
                  >
                    {section.items.map((item) => (
                      <li key={item.path}>
                        <NavLink
                          item={item}
                          active={item.path === current}
                          onClick={onNavigate}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </nav>
    </div>
  );
}
