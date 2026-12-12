var e=`// The canvas painters of the speed lines: the 2D component's shapes, drawn in the colour the rule gives, into the
// canvas of one plane. The 2D box is 100 by 100 units, stretched over the plane (preserveAspectRatio none), so a
// unit is width / 100 across and height / 100 down, in canvas px. A painter takes the colour as a string and draws
// nothing else: the lines themselves come from speed-lines-state.ts.

import { drawRoundedRect } from "./paint";
import { SPEED_LINES_VIEW, type RadialLine, type StreakLine } from "./speed-lines-state";

/** Radial rays: each a thin triangle from the rim to a point \`inner\` of the way in, as the 2D polygon is. */
export function paintRadialLines(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, lines: readonly RadialLine[], colour: string) {
  const sx = (width * k) / SPEED_LINES_VIEW;
  const sy = (height * k) / SPEED_LINES_VIEW;
  const cx = SPEED_LINES_VIEW / 2;
  const cy = SPEED_LINES_VIEW / 2;
  const R = SPEED_LINES_VIEW;
  ctx.fillStyle = colour;
  for (const l of lines) {
    const a = l.angle;
    const hw = l.halfWidth;
    ctx.beginPath();
    ctx.moveTo((cx + Math.cos(a - hw) * R) * sx, (cy + Math.sin(a - hw) * R) * sy);
    ctx.lineTo((cx + Math.cos(a) * R * l.inner) * sx, (cy + Math.sin(a) * R * l.inner) * sy);
    ctx.lineTo((cx + Math.cos(a + hw) * R) * sx, (cy + Math.sin(a + hw) * R) * sy);
    ctx.closePath();
    ctx.fill();
  }
}

/** Horizontal streaks: each a rounded bar of the 2D rect (its corner radius is 0.6 units). */
export function paintStreakLines(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, lines: readonly StreakLine[], colour: string) {
  const sx = (width * k) / SPEED_LINES_VIEW;
  const sy = (height * k) / SPEED_LINES_VIEW;
  ctx.fillStyle = colour;
  for (const l of lines) {
    const w = l.length * SPEED_LINES_VIEW * sx;
    const h = l.thickness * SPEED_LINES_VIEW * sy;
    drawRoundedRect(ctx, l.x * SPEED_LINES_VIEW * sx, l.y * SPEED_LINES_VIEW * sy, w, h, 0.6 * Math.min(sx, sy));
    ctx.fill();
  }
}
`;export{e as default};