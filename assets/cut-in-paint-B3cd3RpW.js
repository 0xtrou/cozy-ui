var e=`// The canvas painter of the cut-in band: the band as the 2D box draws it. The band is skewed (skewY, as its rule
// writes it), so it is painted under the skew: the tone's fill, the streaks clipped inside the outline, the outline
// above and below, and the wall under it. The plane is taller than the band by the skew's rise across its width, so
// the skewed ends fit; its ends stay vertical, as skewY keeps them. The colours come in as strings; the streak
// geometry is the speed lines' own (speed-lines-paint.ts).

import { paintStreakLines } from "./speed-lines-paint";
import type { StreakLine } from "./speed-lines-state";

export type CutInBandPaint = {
  /** The band's box, in design px: its width, its height (without the wall), its outline and its wall. */
  width: number;
  height: number;
  border: number;
  wall: number;
  /** tan of the skewY angle (the sheet's: negative from the left). */
  skewTan: number;
  fill: string;
  outline: string;
  wallColour: string;
  streakColour: string;
  streaks: readonly StreakLine[];
};

/** The plane's height in design px: the band, its wall, and the rise of the skew across the band's width. */
export function cutInPlaneHeight(band: Pick<CutInBandPaint, "width" | "height" | "wall" | "skewTan">): number {
  return band.height + band.wall + Math.abs(band.skewTan) * band.width;
}

/** Paints the band at \`k\` canvas px to a design px, its centre where the plane's centre less half the wall is. */
export function paintCutInBand(ctx: CanvasRenderingContext2D, k: number, band: CutInBandPaint) {
  const { width: W, height: H, border, wall, skewTan } = band;
  const cx = (W * k) / 2;
  const cy = (cutInPlaneHeight(band) * k) / 2 - (wall / 2) * k;
  ctx.save();
  // Design px from the band's centre, y down: the skew is x into y, as skewY writes it.
  ctx.setTransform(k, skewTan * k, 0, k, cx, cy);
  ctx.fillStyle = band.fill;
  ctx.fillRect(-W / 2, -H / 2, W, H);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-W / 2, -H / 2 + border, W, H - 2 * border);
  ctx.clip();
  ctx.translate(-W / 2, -H / 2);
  paintStreakLines(ctx, 1, W, H, band.streaks, band.streakColour);
  ctx.restore();
  ctx.fillStyle = band.outline;
  ctx.fillRect(-W / 2, -H / 2, W, border);
  ctx.fillRect(-W / 2, H / 2 - border, W, border);
  ctx.fillStyle = band.wallColour;
  ctx.fillRect(-W / 2, H / 2, W, wall);
  ctx.restore();
}
`;export{e as default};