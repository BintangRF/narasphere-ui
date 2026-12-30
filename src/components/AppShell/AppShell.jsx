import { forwardRef, useId, useRef } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { MenuIcon } from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import Dialog from "../Dialog";
import { useLabels } from "../../lib/labels";

/**
 * AppShell: the frame of an app page: a sidebar on the left, a header on top
 * and the page in the middle. `className` lands on the root.
 *
 * `sidebar` is what goes in the sidebar (usually a NavMenu); `header` is the
 * content of the top bar (a title, a search, a user menu); `children` is the
 * page. From 64rem (the `lg` breakpoint) up the sidebar stays on the left and
 * keeps its place while the page scrolls. Below that it is hidden, the header
 * gets a menu button, and the sidebar opens as a drawer from the left; it
 * closes when a link inside it is followed, with Escape, or on a click outside.
 * The drawer is controlled with `sidebarOpen` + `onSidebarOpenChange`, or
 * uncontrolled with `defaultSidebarOpen`.
 *
 * `menuLabel` names the menu button and the drawer ("Open menu"). A "Skip to
 * content" link (`skipLabel`) is the first thing the keyboard reaches. Without
 * a `sidebar` there is no menu button and no sidebar; without a `header`
 * there is no top bar (the menu button needs the header).
 *
 * Style the parts with `sidebarClassName` (the width is `w-64`), `headerClassName` and
 * `contentClassName` (the <main>).
 *
 * State attributes: data-sidebar-open on the root.
 */
const AppShell = /* @__PURE__ */ forwardRef(function AppShell(
  {
    sidebar,
    header,
    children,
    sidebarOpen,
    defaultSidebarOpen = false,
    onSidebarOpenChange,
    menuLabel,
    skipLabel,
    className = "",
    sidebarClassName = "",
    headerClassName = "",
    contentClassName = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const [open, setOpen] = useControllableState({
    value: sidebarOpen,
    defaultValue: defaultSidebarOpen,
    onChange: onSidebarOpenChange,
  });
  const mainRef = useRef(null);
  const mainId = useId();
  const t = useLabels(
    "AppShell",
    { menuLabel: "Open menu", skipLabel: "Skip to content" },
    { menuLabel, skipLabel },
  );
  const hasSidebar = sidebar != null && sidebar !== false;
  const hasHeader = header != null && header !== false;

  return (
    <div
      ref={ref}
      data-sidebar-open={open && hasSidebar ? "" : undefined}
      className={cn(
        "box-border flex min-h-dvh w-full bg-(--ui-bg) text-(--ui-fg)",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      <button
        type="button"
        onClick={() => mainRef.current?.focus()}
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:top-2 focus-visible:left-2 focus-visible:z-50 focus-visible:rounded-[0.5rem] focus-visible:border-0 focus-visible:bg-(--ui-primary) focus-visible:px-3 focus-visible:py-2 focus-visible:text-(--ui-primary-fg)"
      >
        {t.skipLabel}
      </button>
      {hasSidebar && (
        <aside
          className={cn(
            "sticky top-0 box-border h-dvh w-64 shrink-0 overflow-y-auto border-0 border-r border-solid border-(--ui-border-subtle) bg-(--ui-bg) max-lg:hidden",
            sidebarClassName,
          )}
        >
          {sidebar}
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {hasHeader && (
          <header
            className={cn(
              "sticky top-0 z-10 box-border flex min-h-14 items-center gap-3 border-0 border-b border-solid border-(--ui-border-subtle) bg-(--ui-bg) px-4",
              headerClassName,
            )}
          >
            {hasSidebar && (
              <button
                type="button"
                aria-label={t.menuLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
                className={cn(iconButtonClass, "max-lg:inline-flex lg:hidden")}
              >
                <MenuIcon className="size-5" />
              </button>
            )}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {header}
            </div>
          </header>
        )}
        <main
          ref={mainRef}
          id={mainId}
          tabIndex={-1}
          className={cn(
            "min-w-0 flex-1 outline-hidden max-sm:p-4 sm:p-6",
            contentClassName,
          )}
        >
          {children}
        </main>
      </div>
      {hasSidebar && (
        <Dialog
          open={open}
          onOpenChange={setOpen}
          placement="left"
          aria-label={t.menuLabel}
          showClose={false}
          // No padding, like the desktop sidebar: it is the content's own.
          className="[&>div]:p-0"
        >
          <div
            onClick={(e) => {
              if (e.target.closest?.("a[href]")) setOpen(false);
            }}
          >
            {sidebar}
          </div>
        </Dialog>
      )}
    </div>
  );
});

export default AppShell;
