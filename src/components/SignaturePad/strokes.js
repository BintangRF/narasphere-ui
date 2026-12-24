// The drawing of SignaturePad with no React: strokes are lists of points, each
// point a fraction of the width of the pad, so the signature keeps its shape
// when the pad is resized. Tested in scripts/signature.test.mjs.

/** A point as a fraction of the width, from a pixel position in the pad. */
export const toFraction = (x, y, width) => ({
  x: width > 0 ? x / width : 0,
  y: width > 0 ? y / width : 0,
});

/** True when nothing is drawn: no stroke has a point. */
export const isBlank = (strokes) => !strokes.some((s) => s.length > 0);

/**
 * Draws the strokes on a canvas 2D context of `width` x `height` (in the units
 * of the context). A stroke of one point is a dot; longer ones are smoothed
 * through the middle of each pair of points.
 */
export function drawStrokes(ctx, strokes, width, lineWidth, ink) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    const p = stroke.map((pt) => [pt.x * width, pt.y * width]);
    if (p.length === 1) {
      ctx.beginPath();
      ctx.arc(p[0][0], p[0][1], lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2;
      const my = (p[i][1] + p[i + 1][1]) / 2;
      ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);
    }
    const last = p[p.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.stroke();
  }
}

/** Draws a typed name as a signature, in the middle of the pad. */
export function drawTyped(ctx, text, width, height, ink, fontSize) {
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  let size = fontSize;
  const family = `"Segoe Script", "Snell Roundhand", "Brush Script MT", cursive`;
  ctx.font = `italic ${size}px ${family}`;
  // Shrink a long name until it fits with a margin.
  const room = width * 0.9;
  const w = ctx.measureText(text).width;
  if (w > room) {
    size = Math.max(size * (room / w), 8);
    ctx.font = `italic ${size}px ${family}`;
  }
  ctx.fillText(text, width / 2, height * 0.65, room);
}
