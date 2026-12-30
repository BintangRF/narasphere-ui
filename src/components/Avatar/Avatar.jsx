import { Children, forwardRef, isValidElement, useState } from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { UserIcon } from "../../lib/icons";
import { initials } from "./initials";
import { useLabels } from "../../lib/labels";

const sizing = "max-sm:size-9 max-sm:text-xs sm:size-10 sm:text-sm";

// The colour of the presence dot.
const presence = {
  online: "bg-(--ui-success)",
  away: "bg-(--ui-warning)",
  busy: "bg-(--ui-danger)",
  offline: "bg-(--ui-fg-subtle)",
};
// The words a screen reader hears.
const presenceLabels = {
  online: "Online",
  away: "Away",
  busy: "Busy",
  offline: "Offline",
};

/**
 * Avatar: a person or an organisation as a picture, with a fallback.
 * `className` lands on the root.
 *
 * The picture is `src`. While there is none, or when it fails to load, the
 * fallback shows: `fallback` when set, else the initials of `name`, else a
 * person icon. `alt` defaults to `name`, and the avatar is decorative (empty
 * alt) without either. `shape` is "circle" (default) or "square". `color`
 * fills the fallback with that color (the text on it is picked for contrast).
 *
 * `status` ("online", "away", "busy" or "offline") adds a small dot at the
 * bottom right, named for screen readers ("Online"; `statusLabel` renames it).
 * Nothing is shown without it.
 *
 * State attributes (on root): data-shape, data-status.
 */
const Avatar = /* @__PURE__ */ forwardRef(function Avatar(
  {
    src,
    alt,
    name,
    fallback,
    shape = "circle",
    status,
    statusLabel,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const dot = Object.hasOwn(presence, status) ? presence[status] : null;
  // The src that failed to load: a new src gets a new try.
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const letters = initials(name);
  const square = shape === "square";
  const accessibleName = alt ?? name;
  const t = useLabels("Avatar", presenceLabels);

  return (
    <span
      ref={ref}
      data-shape={square ? "square" : "circle"}
      data-status={dot ? status : undefined}
      className={cn(
        "relative box-border inline-flex shrink-0 items-center justify-center font-medium select-none",
        // The dot sits on the edge, so the picture is clipped by itself instead.
        dot ? "overflow-visible" : "overflow-hidden",
        color
          ? "bg-(--ui-primary) text-(--ui-primary-fg)"
          : "bg-(--ui-bg-subtle) text-(--ui-fg-label)",
        square ? "rounded-[0.5rem]" : "rounded-full",
        sizing,
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={accessibleName ?? ""}
          onError={() => setFailedSrc(src)}
          className={cn("size-full object-cover", dot && "rounded-[inherit]")}
        />
      ) : (
        <span
          className="inline-flex items-center justify-center"
          {...(accessibleName
            ? { role: "img", "aria-label": accessibleName }
            : {})}
        >
          {fallback ?? (letters || <UserIcon className="size-1/2" />)}
        </span>
      )}
      {dot && (
        <span
          role="img"
          aria-label={statusLabel ?? t[status]}
          className={cn(
            "absolute right-0 bottom-0 box-border size-2.5 rounded-full ring-2 ring-(--ui-bg)",
            dot,
          )}
        />
      )}
    </span>
  );
});

/**
 * AvatarGroup: avatars side by side, overlapping. `max` shows that many and
 * then "+N". `className` lands on the root. To size the whole group, put
 * `[&>*]:size-12 [&>*]:text-base` in it: the "+N" counts as a child.
 *
 */
const AvatarGroup = /* @__PURE__ */ forwardRef(function AvatarGroup(
  { children, max, className = "", ...props },
  ref,
) {
  const all = Children.toArray(children).filter(isValidElement);
  const limit = Number.isFinite(max) && max >= 1 ? Math.trunc(max) : all.length;
  const shown = all.slice(0, limit);
  const hidden = all.length - shown.length;

  return (
    <div
      ref={ref}
      role="group"
      className={cn(
        "flex items-center -space-x-2 [&>*]:ring-2 [&>*]:ring-(--ui-bg)",
        className,
      )}
      {...props}
    >
      {shown}
      {hidden > 0 && (
        <span
          className={cn(
            "box-border inline-flex shrink-0 items-center justify-center rounded-full bg-(--ui-bg-strong) font-medium text-(--ui-fg-label)",
            sizing,
          )}
        >
          +{hidden}
        </span>
      )}
    </div>
  );
});

export { Avatar, AvatarGroup };
