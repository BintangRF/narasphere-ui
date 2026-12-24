// Where the panel of a Tour goes, with no React. Tested in
// scripts/tour.test.mjs. Rectangles are `{ top, left, width, height }` and all
// numbers are in the same unit (CSS pixels from the DOM).

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" };
const SIDES = ["top", "bottom", "left", "right"];

/** `rect` grown by `by` on every side. */
export const grow = (rect, by) => ({
  top: rect.top - by,
  left: rect.left - by,
  width: rect.width + by * 2,
  height: rect.height + by * 2,
});

/** True when the rectangle is fully inside the viewport. */
export const inView = (rect, viewport) =>
  rect.top >= 0 &&
  rect.left >= 0 &&
  rect.top + rect.height <= viewport.height &&
  rect.left + rect.width <= viewport.width;

const clamp = (v, min, max) => Math.max(min, Math.min(v, Math.max(min, max)));

/**
 * The place of a panel of `panel` size next to `target` (or in the middle when
 * there is no target): `{ top, left, side }`. It tries `side` first, then the
 * opposite, then the other two, and takes the first where the panel fits whole
 * on that axis; if none does, it stays on the preferred one, moved to stay on
 * screen. Along the edge it centers on the target and is moved back inside the
 * viewport by `margin`.
 */
export function placePanel({
  target,
  panel,
  viewport,
  side = "bottom",
  gap = 8,
  margin = 8,
}) {
  if (!target) {
    return {
      top: clamp((viewport.height - panel.height) / 2, margin, Infinity),
      left: clamp((viewport.width - panel.width) / 2, margin, Infinity),
      side: "center",
    };
  }
  const first = SIDES.includes(side) ? side : "bottom";
  const order = [
    first,
    OPPOSITE[first],
    ...SIDES.filter((s) => s !== first && s !== OPPOSITE[first]),
  ];
  const at = (s) => {
    if (s === "bottom") {
      return {
        top: target.top + target.height + gap,
        left: target.left + target.width / 2 - panel.width / 2,
      };
    }
    if (s === "top") {
      return {
        top: target.top - gap - panel.height,
        left: target.left + target.width / 2 - panel.width / 2,
      };
    }
    if (s === "right") {
      return {
        top: target.top + target.height / 2 - panel.height / 2,
        left: target.left + target.width + gap,
      };
    }
    return {
      top: target.top + target.height / 2 - panel.height / 2,
      left: target.left - gap - panel.width,
    };
  };
  const fits = (s) => {
    const p = at(s);
    return s === "top" || s === "bottom"
      ? p.top >= margin && p.top + panel.height <= viewport.height - margin
      : p.left >= margin && p.left + panel.width <= viewport.width - margin;
  };
  const chosen = order.find(fits) ?? first;
  const p = at(chosen);
  return {
    side: chosen,
    top: clamp(p.top, margin, viewport.height - panel.height - margin),
    left: clamp(p.left, margin, viewport.width - panel.width - margin),
  };
}
