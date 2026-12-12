var e=`// The canvas painter of the skill charge's wash: the rule's radial gradient, painted inside the iris (the 2D
// clip-path circle that opens over the panel) and faded by the close. The gradient is read through the theme, so
// every colour is the palette's own; the painter draws nothing else.

import { paintBackground, type PaintBox } from "./gradient";
import type { CssRead } from "./css";

/** Paints the wash over a panel \`width\` by \`height\` design px, at \`k\` canvas px to a design px. */
export function paintChargeWash(
  ctx: CanvasRenderingContext2D,
  k: number,
  width: number,
  height: number,
  background: string,
  read: CssRead,
  iris: number,
  alpha: number,
) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.beginPath();
  ctx.arc((width * k) / 2, (height * k) / 2, Math.max(0, iris) * k, 0, Math.PI * 2);
  ctx.clip();
  // The background is laid out on the box in canvas px, as the badge lays its own out.
  const box: PaintBox = { x: 0, y: 0, w: width * k, h: height * k };
  paintBackground(ctx, background, read, box, k);
  ctx.restore();
}
`;export{e as default};