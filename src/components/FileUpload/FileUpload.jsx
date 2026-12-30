import { forwardRef, useEffect, useMemo, useState } from "react";
import Field, { useFieldIds } from "../Field/Field";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import { FileIcon, UploadIcon, XIcon } from "../../lib/icons";
import { iconButtonClass } from "../../lib/styles";
import { formatBytes } from "../../lib/bytes";
import { useLabels } from "../../lib/labels";

export { formatBytes };

/** Does `file` match an accept string like "image/*,.pdf"? */
function matchesAccept(file, accept) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return accept
    .split(",")
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean)
    .some((a) =>
      a.startsWith(".")
        ? name.endsWith(a)
        : a.endsWith("/*")
          ? type.startsWith(a.slice(0, -1))
          : type === a,
    );
}

const DEFAULT_LABELS = {
  title: "Click to upload or drag and drop",
  typeError: (name) => `${name}: file type not allowed`,
  sizeError: (name, size) => `${name}: larger than ${size}`,
  singleError: (name) => `${name}: only one file can be selected`,
  countError: (name, max) => `${name}: maximum ${max} files`,
  maxSizeHint: (size) => `≤ ${size}`,
  maxFilesHint: (max) => `up to ${max} files`,
  removeLabel: (name) => `Remove ${name}`,
};

/**
 * Drag & drop file picker with validation and previews.
 * Value is always an array of File. Value-based → use with <Controller>
 * and e.g. `z.array(z.instanceof(File)).min(1)`.
 *
 * State attributes: data-invalid and data-disabled on root and dropzone;
 * data-dragging on dropzone while a file is dragged over it.
 */
const FileUpload = /* @__PURE__ */ forwardRef(function FileUpload(
  {
    label,
    hint,
    error,
    required,
    labelAside,
    accept,
    multiple = false,
    maxSize,
    maxFiles,
    value,
    defaultValue = [],
    onChange,
    onReject,
    onBlur,
    name,
    disabled,
    showPreview = true,
    title,
    description,
    id,
    className,
    wrapperClassName,
    color,
  },
  ref,
) {
  const { fieldId, descId } = useFieldIds(id, hint, error);
  const [files, setFiles] = useControllableState({
    value,
    defaultValue,
    onChange,
  });
  const t = useLabels("FileUpload", DEFAULT_LABELS, { title });
  const list = files ?? [];
  const [dragging, setDragging] = useState(false);
  const [rejections, setRejections] = useState([]);

  const previews = useMemo(
    () =>
      list.map((f) =>
        showPreview && f.type?.startsWith("image/")
          ? URL.createObjectURL(f)
          : null,
      ),
    [list, showPreview],
  );
  useEffect(
    () => () => previews.forEach((url) => url && URL.revokeObjectURL(url)),
    [previews],
  );

  function addFiles(incoming) {
    if (disabled) return;
    const accepted = [];
    const rejected = [];
    for (const file of incoming) {
      if (!matchesAccept(file, accept))
        rejected.push({
          file,
          reason: "type",
          message: t.typeError(file.name),
        });
      else if (maxSize && file.size > maxSize)
        rejected.push({
          file,
          reason: "size",
          message: t.sizeError(file.name, formatBytes(maxSize)),
        });
      else accepted.push(file);
    }

    if (!multiple && accepted.length > 1) {
      accepted.slice(1).forEach((file) =>
        rejected.push({
          file,
          reason: "count",
          message: t.singleError(file.name),
        }),
      );
    }
    let next = multiple ? [...list, ...accepted] : accepted.slice(0, 1);
    if (multiple && maxFiles && next.length > maxFiles) {
      next.slice(maxFiles).forEach((file) =>
        rejected.push({
          file,
          reason: "count",
          message: t.countError(file.name, maxFiles),
        }),
      );
      next = next.slice(0, maxFiles);
    }

    setRejections(rejected);
    if (rejected.length) onReject?.(rejected);
    if (accepted.length) setFiles(next);
  }

  function removeAt(index) {
    setRejections([]);
    setFiles(list.filter((_, i) => i !== index));
  }

  const autoDescription =
    description ??
    [
      accept && accept.replaceAll(",", ", "),
      maxSize && t.maxSizeHint(formatBytes(maxSize)),
      multiple && maxFiles && t.maxFilesHint(maxFiles),
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <Field
      color={color}
      label={label}
      labelAside={labelAside}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      descId={descId}
      required={required}
      disabled={disabled}
      className={wrapperClassName}
    >
      <label
        htmlFor={fieldId}
        data-invalid={error ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        data-dragging={dragging && !disabled ? "" : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(e) => {
          // Moving over the icon or text inside the zone fires dragleave too.
          if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) addFiles(Array.from(e.dataTransfer.files));
        }}
        className={cn(
          "box-border flex flex-col items-center justify-center gap-2 rounded-[0.5rem] border-2 border-dashed bg-(--ui-bg) px-6 py-8 text-center transition-colors",
          "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--ui-primary)/30",
          disabled
            ? "cursor-not-allowed border-(--ui-border-subtle) opacity-60"
            : dragging
              ? "cursor-copy border-(--ui-primary) bg-(--ui-primary)/5"
              : error
                ? "cursor-pointer border-(--ui-danger)/50 hover:border-(--ui-danger)/70"
                : "cursor-pointer border-(--ui-border) hover:border-(--ui-fg-subtle)",
          className,
        )}
      >
        <span className="flex max-sm:size-9 items-center justify-center rounded-full bg-(--ui-bg-subtle) text-(--ui-fg-muted) sm:size-10">
          <UploadIcon className="max-sm:size-4.5 sm:size-5" />
        </span>
        <span className="max-sm:text-xs font-medium text-(--ui-fg) sm:text-sm">
          {t.title}
        </span>
        {autoDescription && (
          <span className="text-xs text-(--ui-fg-muted)">
            {autoDescription}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          onBlur={onBlur}
          onChange={(e) => {
            addFiles(Array.from(e.target.files ?? []));
            e.target.value = ""; // allow picking the same file again
          }}
          className="absolute size-[0.0625rem] overflow-hidden opacity-0 [clip-path:inset(50%)]"
        />
      </label>

      {rejections.length > 0 && (
        <ul className="m-0 list-none p-0 text-xs text-(--ui-danger)">
          {rejections.map((r, i) => (
            <li key={i}>{r.message}</li>
          ))}
        </ul>
      )}

      {list.length > 0 && (
        <ul className="m-0 grid list-none gap-2 p-0">
          {list.map((file, i) => (
            <li
              key={`${file.name}-${file.size}-${i}`}
              className="box-border flex items-center gap-3 rounded-[0.5rem] border border-solid border-(--ui-border-subtle) bg-(--ui-bg) p-2 pr-3"
            >
              {previews[i] ? (
                <img
                  src={previews[i]}
                  alt=""
                  className="max-sm:size-9 shrink-0 rounded-[0.3125rem] object-cover sm:size-10"
                />
              ) : (
                <span className="flex max-sm:size-9 shrink-0 items-center justify-center rounded-[0.3125rem] bg-(--ui-bg-subtle) text-(--ui-fg-muted) sm:size-10">
                  <FileIcon className="max-sm:size-4.5 sm:size-5" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate max-sm:text-xs font-medium text-(--ui-fg) sm:text-sm">
                  {file.name}
                </span>
                <span className="block text-xs text-(--ui-fg-muted)">
                  {formatBytes(file.size)}
                </span>
              </span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  aria-label={t.removeLabel(file.name)}
                  className={iconButtonClass}
                >
                  <XIcon />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
});

export default FileUpload;
