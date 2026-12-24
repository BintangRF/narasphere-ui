import { useState } from "react";
import CodeBlock from "./CodeBlock";

/**
 * Example viewer with "Preview" / "Code" tabs.
 * `code` is the raw source of the example file (imported with `?raw`),
 * so what you read is exactly what renders.
 */
export default function Preview({ code, children, align = "center" }) {
  const [tab, setTab] = useState("preview");

  const tabClass = (name) =>
    `relative cursor-pointer px-1 pb-2 text-sm font-medium transition-colors ${
      tab === name
        ? "text-slate-900 dark:text-slate-100 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-brand dark:after:bg-brand-light"
        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
    }`;

  return (
    <div className="my-6">
      <div
        role="tablist"
        className="mb-3 flex gap-5 border-b border-slate-200 dark:border-slate-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "preview"}
          className={tabClass("preview")}
          onClick={() => setTab("preview")}
        >
          Preview
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "code"}
          className={tabClass("code")}
          onClick={() => setTab("code")}
        >
          Code
        </button>
      </div>

      {tab === "preview" ? (
        <div
          className={`flex min-h-40 flex-wrap gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 bg-[radial-gradient(#e2e8f0_0.0625rem,transparent_0.0625rem)] dark:bg-[radial-gradient(#1e293b_0.0625rem,transparent_0.0625rem)] bg-size-[1rem_1rem] p-6 sm:p-10 ${
            align === "center" ? "items-center justify-center" : "items-start"
          }`}
        >
          {children}
        </div>
      ) : (
        <CodeBlock code={code} language="jsx" className="my-0" />
      )}
    </div>
  );
}
