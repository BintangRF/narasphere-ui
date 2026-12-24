import { useCopy } from "./copy";
import { CheckIcon, CopyIcon } from "./icons";

/**
 * Inline code that copies its content when clicked.
 * Usage: <Code>npm install narasphere-ui</Code>
 *
 * By default a long text may break anywhere, so a path or a command never
 * overflows a narrow screen. Pass `nowrap` for a short name (an attribute, a
 * slot, a prop) that must stay on one line, as in a table cell.
 */
export default function Code({ children, nowrap = false }) {
  const [copied, copy] = useCopy();
  const text = String(children);

  return (
    <button
      type="button"
      onClick={() => copy(text)}
      title={copied ? "Copied!" : "Click to copy"}
      aria-label={`Copy "${text}"`}
      className="group relative inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 align-baseline font-mono text-[0.85em] text-slate-800 dark:text-slate-200 transition-colors hover:border-brand/40 dark:hover:border-brand-light/40 hover:bg-brand-soft dark:hover:bg-brand/30"
    >
      <span className={nowrap ? "whitespace-nowrap" : "break-all text-left"}>
        {text}
      </span>
      {copied ? (
        <CheckIcon className="size-3 shrink-0 text-emerald-600" />
      ) : (
        <CopyIcon className="size-3 shrink-0 text-slate-400 dark:text-slate-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
      )}
      <span
        role="status"
        className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-slate-900 px-2 py-1 font-sans text-xs whitespace-nowrap text-white transition-opacity ${
          copied ? "opacity-100" : "opacity-0"
        }`}
      >
        {copied ? "Copied!" : ""}
      </span>
    </button>
  );
}
