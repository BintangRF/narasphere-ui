import { forwardRef } from "react";
import { cn } from "../../lib/cn";

const shape = "bg-(--ui-bg-strong) motion-safe:animate-pulse";

// Does a class string set one of these utilities (h-24, md:h-8, size-12...)?
const sets = (classes, names) =>
  new RegExp(`(?:^|[\\s:])(?:${names})-`).test(classes);

/**
 * Skeleton: a pulsing placeholder for content that is still loading.
 * Hidden from screen readers: put `aria-busy="true"` on the area that loads.
 * `className` lands on the root.
 *
 * By default it is one block, a text line high and as wide as its parent.
 * Size it with a class (`h-24 w-1/2`) or `style`: the default height, width
 * and corner radius are only added when your class does not set them, because
 * two classes for the same property would not be merged. `circle` makes a
 * round one (`size-10` by default, for an avatar), and `lines={n}` makes n
 * lines of text, the last one shorter. `columns` (and `rows`, 1 by default)
 * makes a grid of bars, the shape of a table that is loading.
 *
 */
/** A whole number between 0 and `max`, 0 when it is not a usable number. */
const limit = (n, max) =>
  Math.min(Math.max(Math.trunc(Number(n)) || 0, 0), max);

const Skeleton = /* @__PURE__ */ forwardRef(function Skeleton(
  { lines, rows, columns, circle = false, className = "", style, ...props },
  ref,
) {
  const count = limit(lines, 50);
  const cols = limit(columns, 12);
  const rowCount = rows === undefined ? 1 : limit(rows, 50);

  if (cols > 0 && rowCount > 0 && !circle) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn("grid w-full gap-x-4 gap-y-3", className)}
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          ...style,
        }}
        {...props}
      >
        {Array.from({ length: cols * rowCount }, (_, i) => (
          <span
            key={i}
            className={cn("block max-sm:h-3.5 rounded-[0.5rem] sm:h-4", shape)}
          />
        ))}
      </div>
    );
  }

  if (count > 0 && !circle) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        className={cn("flex w-full flex-col gap-2", className)}
        style={style}
        {...props}
      >
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={cn(
              "block max-sm:h-3.5 rounded-[0.5rem] sm:h-4",
              shape,
              i === count - 1 && count > 1 ? "w-3/5" : "w-full",
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "block",
        shape,
        circle
          ? cn(
              !sets(className, "size|h|w") && "max-sm:size-9 sm:size-10",
              !sets(className, "rounded") && "rounded-full",
            )
          : cn(
              !sets(className, "h|size") && "max-sm:h-3.5 sm:h-4",
              !sets(className, "w|size") && "w-full",
              !sets(className, "rounded") && "rounded-[0.5rem]",
            ),
        className,
      )}
      style={style}
      {...props}
    />
  );
});

export default Skeleton;
