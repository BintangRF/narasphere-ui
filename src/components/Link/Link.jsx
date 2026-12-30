import { forwardRef } from "react";
import { cn } from "../../lib/cn";
import { accent } from "../../lib/accent";
import { ExternalLinkIcon } from "../../lib/icons";
import { linkRel } from "./rel";
import { useLabels } from "../../lib/labels";

const underlines = {
  hover: "no-underline hover:underline",
  always: "underline",
  none: "no-underline",
};

/**
 * Link: a link with the look of the theme. `className` lands on the <a>.
 *
 * `external` opens the link in a new tab, adds a small arrow icon and a hidden
 * text for screen readers (`externalLabel`). Any link with `target="_blank"`
 * gets `rel="noopener noreferrer"`, with or without `external`. `underline` is
 * "always" (default: in the light theme the color is close to the text color,
 * so the line is what tells a link from text), "hover" or "none". `color` sets
 * the color of this link.
 * `disabled` removes the `href` and the click handler and sets `aria-disabled`.
 *
 * It is a plain <a>: inside a router, wrap your router's link instead and give
 * it this component's classes, or pass the route to `href`.
 *
 * State attributes (on root): data-underline, data-disabled, data-external.
 */
const Link = /* @__PURE__ */ forwardRef(function Link(
  {
    children,
    href,
    external = false,
    externalLabel,
    underline = "always",
    disabled = false,
    target,
    rel,
    onClick,
    className = "",

    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels(
    "Link",
    { externalLabel: "(opens in a new tab)" },
    { externalLabel },
  );
  const look = underlines[underline] ? underline : "always";
  const finalTarget = external ? (target ?? "_blank") : target;

  return (
    <a
      ref={ref}
      href={disabled ? undefined : href}
      target={disabled ? undefined : finalTarget}
      rel={disabled ? undefined : linkRel(finalTarget, rel)}
      onClick={disabled ? undefined : onClick}
      aria-disabled={disabled ? "true" : undefined}
      data-underline={look}
      data-disabled={disabled ? "" : undefined}
      data-external={external ? "" : undefined}
      className={cn(
        "inline-flex max-w-full items-baseline gap-1 rounded-[0.25rem] decoration-1 underline-offset-4 transition-colors wrap-anywhere",
        "text-[color-mix(in_oklab,var(--ui-primary)_75%,var(--ui-fg))] hover:text-(--ui-fg)",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
        underlines[look],
        disabled && "cursor-not-allowed opacity-50 hover:text-inherit",
        className,
      )}
      {...accent(color, style)}
      {...props}
    >
      {children}
      {external && (
        <>
          <ExternalLinkIcon className="size-3.5 shrink-0 self-center" />
          <span className="sr-only">{t.externalLabel}</span>
        </>
      )}
    </a>
  );
});

export default Link;
