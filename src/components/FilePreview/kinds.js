// What a file is, from its type and its name.

const EXT = {
  image: "png jpg jpeg gif webp avif bmp svg ico apng",
  pdf: "pdf",
  video: "mp4 webm ogv mov m4v",
  audio: "mp3 wav ogg oga m4a aac flac weba",
  csv: "csv tsv",
  json: "json geojson",
  text: "txt md log xml yml yaml ini cfg conf html htm css js jsx ts tsx sql sh env",
  docx: "docx",
  xlsx: "xlsx xlsm",
};

// Built on the first use, so a page that never shows a file does not pay for it.
let byExt;
const kindOfExtension = (ext) => {
  if (!byExt) {
    byExt = {};
    for (const [kind, list] of Object.entries(EXT))
      for (const e of list.split(" ")) byExt[e] = kind;
  }
  return byExt[ext];
};

/** The extension of a name or a URL ("a/b.PDF?x=1" is "pdf"). */
export function extensionOf(name = "") {
  const clean = String(name).split(/[?#]/)[0];
  const dot = clean.lastIndexOf(".");
  const slash = Math.max(clean.lastIndexOf("/"), clean.lastIndexOf("\\"));
  return dot > slash ? clean.slice(dot + 1).toLowerCase() : "";
}

/** The last part of a path or URL, as a file name. */
export function nameFromPath(path = "") {
  const clean = String(path).split(/[?#]/)[0];
  const last = clean.slice(
    Math.max(clean.lastIndexOf("/"), clean.lastIndexOf("\\")) + 1,
  );
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

/**
 * "image", "pdf", "video", "audio", "csv", "json", "text", "docx", "xlsx" or
 * "other". The type is trusted first, then the extension of the name (a file
 * from a server often has no useful type).
 */
export function kindOf({ type = "", name = "" } = {}) {
  const t = String(type).toLowerCase().split(";")[0].trim();
  if (t.startsWith("image/")) return "image";
  if (t === "application/pdf") return "pdf";
  if (t.startsWith("video/")) return "video";
  if (t.startsWith("audio/")) return "audio";
  if (t === "text/csv" || t === "text/tab-separated-values") return "csv";
  if (t === "application/json") return "json";
  if (
    t ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return "docx";
  if (t === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    return "xlsx";
  const byName = kindOfExtension(extensionOf(name));
  if (byName) return byName;
  if (t.startsWith("text/")) return "text";
  return "other";
}
