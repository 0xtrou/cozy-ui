var e=`// The canvas painter of the victory banner's confetti: each bit, where confettiAt puts it, rotated about its centre,
// in its palette colour, with the rule's outline and corners. The colours come in as strings; the bits and their
// positions are confetti-state.ts's.

import { CONFETTI_BIT, confettiAt, confettiSizeU, type ConfettiBit, type ConfettiOrigin } from "./confetti-state";

/** Paints the bits at \`since\` seconds after the burst, on a box \`width\` by \`height\` design px, \`u\` design px to a unit. */
export function paintConfetti(
  ctx: CanvasRenderingContext2D,
  k: number,
  width: number,
  height: number,
  u: number,
  bits: readonly ConfettiBit[],
  since: number,
  origin: ConfettiOrigin,
  colours: readonly string[],
  outline: string,
) {
  for (let i = 0; i < bits.length; i++) {
    const bit = bits[i];
    const p = confettiAt(bit, since, origin);
    if (!p.visible) continue;
    const size = confettiSizeU(bit);
    const w = size.w * u;
    const h = size.h * u;
    const left = p.x * width;
    const top = p.y * height;
    const rad = (p.rotation * Math.PI) / 180;
    ctx.save();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.translate(left + w / 2, top + h / 2);
    ctx.rotate(rad);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, CONFETTI_BIT.radiusU * u);
    ctx.fillStyle = colours[bit.color % colours.length];
    ctx.fill();
    ctx.lineWidth = Math.min(CONFETTI_BIT.outlinePx, CONFETTI_BIT.outlineU * u);
    ctx.strokeStyle = outline;
    ctx.stroke();
    ctx.restore();
  }
}
`;export{e as default};