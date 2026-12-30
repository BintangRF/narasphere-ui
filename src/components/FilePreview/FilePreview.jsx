import { forwardRef, useEffect, useMemo, useState } from "react";
import { cn } from "../../lib/cn";
import { formatBytes } from "../../lib/bytes";
import {
  DownloadIcon,
  ExternalLinkIcon,
  FileIcon,
  MinusIcon,
  PlusIcon,
} from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import Spinner from "../Spinner";
import Tabs from "../Tabs";
import { readDocx } from "./docx";
import { kindOf, nameFromPath } from "./kinds";
import { readCsv, readXlsx } from "./sheets";
import { mergeLabels, useSharedLabels } from "../../lib/labels";

const DEFAULT_LABELS = {
  loading: "Loading preview",
  download: "Download",
  open: "Open in a new tab",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  resetZoom: "Reset zoom",
  noPreview: "There is no preview for this kind of file.",
  noPdf: "This browser cannot show a PDF here.",
  tooLarge: (limit) =>
    `This file is too large to preview (more than ${limit}).`,
  failed: "The file could not be shown.",
  empty: "This file is empty.",
  textCut: (limit) => `Showing the first ${limit} of the file.`,
  rowsCut: (rows) => `Showing the first ${rows} rows.`,
  blocksCut: "Showing the first part of the document.",
  sheet: (n) => `Sheet ${n}`,
};

// Files that are read and drawn here (the others go to the browser as they are).
const PARSED = /* @__PURE__ */ new Set(["text", "json", "csv", "docx", "xlsx"]);
// The most a Word or Excel file may weigh to be read, and the most text shown.
const READ_LIMIT = 25 * 1024 * 1024;
const TEXT_LIMIT = 1024 * 1024;
const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];

const link =
  "box-border inline-flex items-center justify-center gap-2 rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg) font-medium text-(--ui-fg) no-underline transition-colors hover:bg-(--ui-bg-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) max-sm:px-3.5 max-sm:py-1.5 max-sm:text-xs sm:px-4 sm:py-2 sm:text-sm";
const scroller =
  "h-full overflow-auto focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--ui-primary)";

/** Reads a file into what the preview draws. */
async function read(kind, blob) {
  if (kind === "text" || kind === "json") {
    const text = await blob.slice(0, TEXT_LIMIT).text();
    let shown = text;
    if (kind === "json" && blob.size <= TEXT_LIMIT) {
      try {
        shown = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        /* not valid JSON: shown as it is */
      }
    }
    return { text: shown, truncated: blob.size > TEXT_LIMIT };
  }
  if (kind === "csv") {
    const { rows, truncated } = readCsv(await blob.slice(0, TEXT_LIMIT).text());
    return { sheets: [{ name: "", rows, truncated }] };
  }
  if (kind === "xlsx") {
    return readXlsx(await blob.arrayBuffer());
  }
  return readDocx(await blob.arrayBuffer());
}

/** The state of reading a file: keyed by what is read, so a new file starts again. */
function useParsed(kind, blob, src) {
  const key = PARSED.has(kind) ? `${kind}|${src ?? ""}` : null;
  const [done, setDone] = useState({ key: null, blobKey: null });
  useEffect(() => {
    if (!key) return undefined;
    const control = new AbortController();
    let alive = true;
    (async () => {
      let file = blob;
      if (!file) {
        const res = await fetch(src, { signal: control.signal });
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`.trim());
        file = await res.blob();
      }
      if (
        kind !== "text" &&
        kind !== "json" &&
        kind !== "csv" &&
        file.size > READ_LIMIT
      )
        return { tooLarge: true };
      return { data: await read(kind, file) };
    })().then(
      (result) => alive && setDone({ key, blob, ...result }),
      (error) => alive && setDone({ key, blob, error }),
    );
    return () => {
      alive = false;
      control.abort();
    };
  }, [key, kind, blob, src]);
  if (!key) return null;
  return done.key === key && done.blob === blob ? done : { loading: true };
}

/** An address for a file in the page (made from a Blob, and let go when it changes). */
function useObjectUrl(blob) {
  const [url, setUrl] = useState({ blob: null, href: null });
  useEffect(() => {
    if (!blob) return undefined;
    const href = URL.createObjectURL(blob);
    setUrl({ blob, href });
    return () => URL.revokeObjectURL(href);
  }, [blob]);
  return blob && url.blob === blob ? url.href : null;
}

/** Addresses for the pictures inside a Word file. */
function useImages(images) {
  const [urls, setUrls] = useState({});
  useEffect(() => {
    const made = {};
    for (const [key, { bytes, type }] of Object.entries(images ?? {}))
      made[key] = URL.createObjectURL(new Blob([bytes], { type }));
    setUrls(made);
    return () => Object.values(made).forEach((u) => URL.revokeObjectURL(u));
  }, [images]);
  return urls;
}

const HEADINGS = [
  null,
  ["h1", "text-2xl font-bold"],
  ["h2", "text-xl font-semibold"],
  ["h3", "text-lg font-semibold"],
  ["h4", "text-base font-semibold"],
  ["h5", "text-sm font-semibold"],
  ["h6", "text-sm font-medium"],
];
const ALIGN = {
  center: "text-center",
  right: "text-right",
  end: "text-right",
  both: "text-justify",
};

function Runs({ runs, images }) {
  return runs.map((r, i) => {
    if (r.br) return <br key={i} />;
    if (r.image)
      return images[r.image] ? (
        <img
          key={i}
          src={images[r.image]}
          alt={r.alt ?? ""}
          className="my-2 block h-auto max-w-full"
        />
      ) : null;
    let node = r.text;
    if (r.bold) node = <strong>{node}</strong>;
    if (r.italic) node = <em>{node}</em>;
    if (r.underline) node = <u>{node}</u>;
    if (r.strike) node = <s>{node}</s>;
    if (r.href)
      node = (
        <a href={r.href} target="_blank" rel="noopener noreferrer">
          {node}
        </a>
      );
    return <span key={i}>{node}</span>;
  });
}

function Blocks({ blocks, images }) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "table") {
      out.push(
        <table
          key={i}
          className="mb-3 w-full table-fixed border-collapse text-sm"
        >
          <tbody>
            {b.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td
                    key={c}
                    className="border border-solid border-(--ui-border) p-2 align-top wrap-anywhere [&>p:last-child]:mb-0"
                  >
                    <Blocks blocks={cell} images={images} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      );
    } else if (b.list) {
      const ordered = b.list.ordered;
      const items = [];
      let j = i;
      while (
        j < blocks.length &&
        blocks[j].list &&
        blocks[j].list.ordered === ordered
      )
        items.push(blocks[j++]);
      const List = ordered ? "ol" : "ul";
      out.push(
        <List
          key={i}
          className={cn(
            "m-0 mb-3 pl-6",
            ordered ? "list-decimal" : "list-disc",
          )}
        >
          {items.map((it, k) => (
            <li
              key={k}
              style={{ marginLeft: `${it.list.depth * 1.5}rem` }}
              className="wrap-anywhere"
            >
              <Runs runs={it.runs} images={images} />
            </li>
          ))}
        </List>,
      );
      i = j - 1;
    } else {
      const heading = HEADINGS[b.level];
      const Tag = heading ? heading[0] : "p";
      out.push(
        <Tag
          key={i}
          className={cn(
            "m-0 mb-3 wrap-anywhere whitespace-pre-wrap",
            heading ? `${heading[1]} border-0 p-0` : "min-h-5",
            ALIGN[b.align],
          )}
        >
          <Runs runs={b.runs} images={images} />
        </Tag>,
      );
    }
  }
  return out;
}

function Document({ data, labels, name }) {
  const images = useImages(data.images);
  return (
    <div role="region" aria-label={name} tabIndex={0} className={scroller}>
      <article className="mx-auto box-border max-w-3xl text-(--ui-fg) max-sm:p-4 sm:p-8">
        <Blocks blocks={data.blocks} images={images} />
        {data.truncated && (
          <p className="m-0 text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
            {labels.blocksCut}
          </p>
        )}
      </article>
    </div>
  );
}

const numeric = /^-?[\d.,]+%?$/;

// `inTabs`: the tab panel is the box that scrolls, not the table.
function Grid({ sheet, labels, name, inTabs = false }) {
  const [head, ...body] = sheet.rows;
  const columns = Math.max(0, ...sheet.rows.map((r) => r.length));
  const pad = (row) => Array.from({ length: columns }, (_, i) => row[i] ?? "");
  const cell = "border border-solid border-(--ui-border-subtle) px-3 py-1.5";
  return (
    <div
      {...(inTabs
        ? {}
        : { role: "region", "aria-label": sheet.name || name, tabIndex: 0 })}
      className={inTabs ? undefined : scroller}
    >
      <table className="w-max min-w-full border-collapse text-left max-sm:text-xs sm:text-sm">
        {head && (
          <thead className="sticky top-0 bg-(--ui-bg-muted)">
            <tr>
              {pad(head).map((v, i) => (
                <th key={i} scope="col" className={cn(cell, "font-semibold")}>
                  {v}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {body.map((row, r) => (
            <tr key={r}>
              {pad(row).map((v, i) => (
                <td
                  key={i}
                  className={cn(
                    cell,
                    "max-w-sm align-top wrap-anywhere",
                    numeric.test(v) && "text-right tabular-nums",
                  )}
                >
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sheet.truncated && (
        <p className="m-0 p-3 text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
          {labels.rowsCut(sheet.rows.length)}
        </p>
      )}
    </div>
  );
}

function Sheets({ data, labels, name }) {
  const sheets = data.sheets.filter((s) => s.rows.length);
  if (!sheets.length) return <Notice>{labels.empty}</Notice>;
  if (sheets.length === 1)
    return <Grid sheet={sheets[0]} labels={labels} name={name} />;
  return (
    <Tabs
      label={name}
      variant="pills"
      className="flex h-full flex-col gap-2 p-2 [&>[role=tabpanel]]:min-h-0 [&>[role=tabpanel]]:flex-1 [&>[role=tabpanel]]:overflow-auto [&>[role=tabpanel]]:p-0"
      items={sheets.map((s, i) => ({
        value: String(i),
        label: s.name || labels.sheet(i + 1),
        content: <Grid sheet={s} labels={labels} name={name} inTabs />,
      }))}
    />
  );
}

function Notice({ children, action }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <FileIcon aria-hidden="true" className="size-10 text-(--ui-fg-subtle)" />
      <p className="m-0 max-w-full text-(--ui-fg-muted) wrap-anywhere max-sm:text-xs sm:text-sm">
        {children}
      </p>
      {action}
    </div>
  );
}

/**
 * FilePreview: shows a file where it is, without leaving the page.
 * `className` lands on the box with the file (its height: it is 32rem on a
 * wide screen and 22rem on a phone, and never taller than the window);
 * `wrapperClassName` on the root, the frame with the toolbar and the box.
 *
 * Give it a `file` (a File or a Blob, from an input or a request) or a `src`
 * (an address). It looks at the type and at the extension of the name to see
 * what the file is; `type` or `kind` say it yourself when the address has no
 * extension ("image", "pdf", "video", "audio", "text", "json", "csv", "docx",
 * "xlsx"). `name` is the name shown and used to download (the name of the
 * file, or the end of the address).
 *
 * What it shows: pictures (zoom in the toolbar), PDF (the viewer of the
 * browser), video and audio (its own player), text and JSON, CSV and Excel
 * (.xlsx) as a table (the first 1000 rows, 50 columns; the sheets of a
 * workbook are tabs), and Word (.docx) with its headings, lists, tables,
 * links and pictures. Word and Excel are read in the browser with no library
 * and no server; layout, headers, footnotes and the old .doc and .xls formats
 * are not drawn. Anything else (and a file over 25 MB for Word and Excel)
 * shows a note and a Download link. HTML is shown as text, never run.
 * A `src` from another site must allow it (CORS) to be read as text, CSV,
 * Word or Excel; pictures, PDF, video and audio do not need that.
 *
 * `toolbar` adds a bar with the name, the size of a file, the zoom of a
 * picture and the Open and Download links. It is off until you ask.
 * `fallback` replaces the note for a file that cannot be shown; `labels`
 * translates the texts; `onError(error)` is called when a file fails.
 */
const FilePreview = /* @__PURE__ */ forwardRef(function FilePreview(
  {
    file,
    src,
    name,
    type,
    kind,
    toolbar = false,
    labels: custom,
    fallback,
    onError,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref,
) {
  const shared = useSharedLabels("FilePreview");
  const labels = useMemo(
    () => mergeLabels(DEFAULT_LABELS, shared, custom),
    [shared, custom],
  );
  const blob =
    typeof Blob !== "undefined" && file instanceof Blob ? file : null;
  const shownName = name ?? file?.name ?? nameFromPath(src);
  const mime = type ?? file?.type ?? "";
  const what = kind ?? kindOf({ type: mime, name: shownName });
  const objectUrl = useObjectUrl(blob);
  const url = blob ? objectUrl : src;
  const parsed = useParsed(what, blob, src);

  // A picture or a player that failed, keyed by the address so a new file starts clean.
  const [failed, setFailed] = useState(null);
  const broken = failed === url;
  const [zoomed, setZoomed] = useState({ url: null, step: 3 });
  const step = zoomed.url === url ? zoomed.step : 3;
  const zoom = ZOOM_STEPS[step];

  const error = parsed?.error;
  useEffect(() => {
    if (error) onError?.(error);
  }, [error, onError]);
  const fail = () => {
    setFailed(url);
    onError?.(new Error("The file could not be loaded"));
  };

  const hasAddress = Boolean(url);
  const action = (extra) =>
    hasAddress ? (
      <a href={url} download={shownName} className={cn(link, extra)}>
        <DownloadIcon aria-hidden="true" className="size-4" />
        {labels.download}
      </a>
    ) : null;
  const note = (message) =>
    fallback ?? <Notice action={action()}>{message}</Notice>;

  let body;
  if (!blob && !src) body = <Notice>{labels.empty}</Notice>;
  else if (!hasAddress && !parsed)
    body = <Spinner label={labels.loading} className="m-auto" />;
  else if (parsed?.loading)
    body = (
      <div className="grid h-full place-items-center">
        <Spinner label={labels.loading} />
      </div>
    );
  else if (parsed?.error || broken) body = note(labels.failed);
  else if (parsed?.tooLarge)
    body = note(labels.tooLarge(formatBytes(READ_LIMIT)));
  else if (what === "image")
    body = (
      <div
        className={cn(scroller, "grid")}
        role="region"
        aria-label={shownName}
        tabIndex={0}
      >
        <img
          src={url}
          alt={shownName}
          onError={fail}
          style={
            zoom === 1
              ? undefined
              : { width: `${zoom * 100}%`, maxWidth: "none" }
          }
          className={cn(
            "m-auto block",
            zoom === 1 ? "h-full w-full object-contain" : "h-auto",
          )}
        />
      </div>
    );
  else if (what === "pdf")
    body =
      typeof navigator !== "undefined" &&
      navigator.pdfViewerEnabled === false ? (
        note(labels.noPdf)
      ) : (
        <iframe
          title={shownName}
          src={url}
          onError={fail}
          className="block h-full w-full border-0 bg-white"
        />
      );
  else if (what === "video")
    body = (
      <video
        src={url}
        controls
        playsInline
        preload="metadata"
        onError={fail}
        className="block h-full w-full bg-black"
      />
    );
  else if (what === "audio")
    body = (
      <div className="grid h-full place-items-center gap-3 p-4">
        <audio
          src={url}
          controls
          preload="metadata"
          onError={fail}
          aria-label={shownName}
          className="w-full max-w-md"
        />
      </div>
    );
  else if (what === "text" || what === "json") {
    const { text, truncated } = parsed.data;
    body = text ? (
      <div
        role="region"
        aria-label={shownName}
        tabIndex={0}
        className={scroller}
      >
        <pre className="m-0 box-border border-0 bg-transparent p-4 font-mono leading-5 wrap-anywhere whitespace-pre-wrap text-(--ui-fg) max-sm:text-xs sm:text-sm">
          {text}
        </pre>
        {truncated && (
          <p className="m-0 px-4 pb-4 text-(--ui-fg-muted) max-sm:text-xs sm:text-sm">
            {labels.textCut(formatBytes(TEXT_LIMIT))}
          </p>
        )}
      </div>
    ) : (
      <Notice>{labels.empty}</Notice>
    );
  } else if (what === "csv" || what === "xlsx")
    body = <Sheets data={parsed.data} labels={labels} name={shownName} />;
  else if (what === "docx")
    body = parsed.data.blocks.length ? (
      <Document data={parsed.data} labels={labels} name={shownName} />
    ) : (
      <Notice>{labels.empty}</Notice>
    );
  else body = note(labels.noPreview);

  const meta = blob ? formatBytes(blob.size) : null;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={shownName}
      className={cn(
        "box-border flex min-w-0 max-w-full flex-col overflow-hidden rounded-[0.5rem] border border-solid border-(--ui-border) bg-(--ui-bg)",
        wrapperClassName,
      )}
      {...props}
    >
      {toolbar && (
        <div className="flex items-center gap-2 border-0 border-b border-solid border-(--ui-border-subtle) bg-(--ui-bg-muted) px-3 py-2">
          <FileIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-(--ui-fg-muted)"
          />
          <span className="min-w-0 flex-1 truncate font-medium text-(--ui-fg) max-sm:text-xs sm:text-sm">
            {shownName}
          </span>
          {meta && (
            <span className="shrink-0 text-xs text-(--ui-fg-muted) max-sm:hidden">
              {meta}
            </span>
          )}
          {what === "image" && !broken && (
            <div className="flex shrink-0 items-center gap-1 text-(--ui-fg-muted)">
              <button
                type="button"
                aria-label={labels.zoomOut}
                title={labels.zoomOut}
                disabled={step === 0}
                onClick={() => setZoomed({ url, step: step - 1 })}
                className={iconButtonClass}
              >
                <MinusIcon aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={labels.resetZoom}
                title={labels.resetZoom}
                disabled={zoom === 1}
                onClick={() => setZoomed({ url, step: 3 })}
                className={cn(
                  iconButtonClass,
                  "min-w-[3.5ch] text-xs tabular-nums",
                )}
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                aria-label={labels.zoomIn}
                title={labels.zoomIn}
                disabled={step === ZOOM_STEPS.length - 1}
                onClick={() => setZoomed({ url, step: step + 1 })}
                className={iconButtonClass}
              >
                <PlusIcon aria-hidden="true" className="size-4" />
              </button>
            </div>
          )}
          {hasAddress && (
            <>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={labels.open}
                title={labels.open}
                className={cn(iconButtonClass, "no-underline")}
              >
                <ExternalLinkIcon aria-hidden="true" className="size-4" />
              </a>
              <a
                href={url}
                download={shownName}
                aria-label={labels.download}
                title={labels.download}
                className={cn(iconButtonClass, "no-underline")}
              >
                <DownloadIcon aria-hidden="true" className="size-4" />
              </a>
            </>
          )}
        </div>
      )}
      <div
        className={cn(
          "relative min-h-0 max-h-[80vh] max-sm:h-[22rem] sm:h-[32rem]",
          className,
        )}
      >
        {body}
      </div>
    </div>
  );
});

export default FilePreview;
