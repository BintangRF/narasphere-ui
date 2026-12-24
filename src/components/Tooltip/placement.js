const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" };
const sides = ["top", "bottom", "left", "right"];

/**
 * Where a tooltip goes, in CSS pixels read from the DOM.
 *   anchor, panel: { top, left, width, height } (the trigger and the tooltip)
 *   viewport:      { width, height }
 *   margin:        space to keep between the tooltip and the screen edge
 * `side` is the wanted side; the tooltip moves to the opposite side only when
 * it does not fit on the wanted one and does fit (or has more room) on the
 * other. `shift` moves it along the edge, so it never leaves the screen.
 * Returns { side, shift }.
 */
export function placeTooltip({ side, anchor, panel, viewport, margin = 8 }) {
  const wanted = sides.includes(side) ? side : "top";
  const vertical = wanted === "top" || wanted === "bottom";
  const room = {
    top: anchor.top,
    bottom: viewport.height - (anchor.top + anchor.height),
    left: anchor.left,
    right: viewport.width - (anchor.left + anchor.width),
  };
  const need = vertical ? panel.height : panel.width;
  const flip = opposite[wanted];
  const final =
    room[wanted] - margin < need && room[flip] > room[wanted] ? flip : wanted;

  let ideal;
  let size;
  let limit;
  if (vertical) {
    size = panel.width;
    ideal = anchor.left + anchor.width / 2 - size / 2;
    limit = viewport.width;
  } else {
    size = panel.height;
    ideal = anchor.top + anchor.height / 2 - size / 2;
    limit = viewport.height;
  }
  const clamped = Math.max(margin, Math.min(ideal, limit - margin - size));
  // When the tooltip is wider than the screen both limits cross: keep the start visible.
  return { side: final, shift: clamped - ideal };
}
