import { Highlight, themes } from "prism-react-renderer";
import { useCopy } from "./copy";
import { CheckIcon, CopyIcon } from "./icons";

export function CopyButton({ text, className = "" }) {
  const [copied, copy] = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={copied ? "Copied" : "Copy code"}
      title={copied ? "Copied!" : "Copy code"}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300 transition-colors hover:bg-white/15 hover:text-white ${className}`}
    >
      {copied ? (
        <>
          <CheckIcon className="size-3.5 text-emerald-400" /> Copied
        </>
      ) : (
        <>
          <CopyIcon className="size-3.5" /> Copy
        </>
      )}
    </button>
  );
}

// prism-react-renderer has no bash grammar; shell snippets render plain.
const PLAIN = new Set(["bash", "sh", "shell", "text"]);

/**
 * Syntax-highlighted code block with a copy button.
 * `title` shows a filename bar above the code.
 */
export default function CodeBlock({
  code,
  language = "jsx",
  title,
  className = "",
}) {
  const source = code.trim();

  return (
    <div
      className={`not-prose my-4 overflow-hidden rounded-xl border border-slate-800 bg-[#282c34] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-2">
        <span className="truncate font-mono text-xs text-slate-400">
          {title ?? language}
        </span>
        <CopyButton text={source} />
      </div>
      {PLAIN.has(language) ? (
        <pre className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-6 text-slate-200">
          {source.split("\n").map((line, i) => (
            <div key={i}>
              {line.startsWith("#") ? (
                <span className="text-slate-500">{line}</span>
              ) : (
                <>
                  <span className="text-slate-500 select-none">$ </span>
                  {line}
                </>
              )}
            </div>
          ))}
        </pre>
      ) : (
        <Highlight theme={themes.oneDark} code={source} language={language}>
          {({ tokens, getLineProps, getTokenProps }) => (
            <pre className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-6">
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      )}
    </div>
  );
}
