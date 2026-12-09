// Canvas painting for Cozy Spatial faces: textures, the kit's gradients and inset shadows, and text.
import * as React from "react";
import * as THREE from "three";
import { fontShorthand, lineHeightPx, wrapLines, type SpatialTextStyle } from "./text-style";
import { colorWithAlpha } from "./material";
import { pathRoundedRect, traceDisc, traceRoundedRect } from "./geometry";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_METERS_PER_PX, parseLinearGradient } from "./units";

/** Rounded rectangle path with circular corners. */
export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** Canvas texture that reads as sRGB and stays sharp at grazing angles. */
export function makeCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** An offscreen canvas, or null where there is no 2D context (SSR, headless). */
export function createCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  return ctx ? { canvas, ctx } : null;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A canvas gradient for a CSS linear-gradient() over `box`. The angle is the CSS one: 180deg runs top to
 * bottom, 90deg left to right. Returns null for a box with no extent along the gradient line.
 */
export function canvasGradient(
  ctx: CanvasRenderingContext2D,
  stops: readonly { at: number; color: string }[],
  angle: number,
  box: { x: number; y: number; w: number; h: number },
): CanvasGradient | null {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);
  const length = Math.abs(box.w * dx) + Math.abs(box.h * dy);
  if (!(length > 0)) return null;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const gradient = ctx.createLinearGradient(cx - (dx * length) / 2, cy - (dy * length) / 2, cx + (dx * length) / 2, cy + (dy * length) / 2);
  for (const stop of stops) gradient.addColorStop(clamp01(stop.at), stop.color);
  return gradient;
}

/** Fills the current path with a --cz-shadow-* style gradient token. */
export function fillGradientToken(ctx: CanvasRenderingContext2D, token: string | null | undefined, box: { x: number; y: number; w: number; h: number }) {
  const gradient = parseLinearGradient(token);
  if (!gradient) return false;
  const fill = canvasGradient(ctx, gradient.stops, gradient.angle, box);
  if (!fill) return false;
  ctx.fillStyle = fill;
  ctx.fill();
  return true;
}

export type InsetShadow = { x: number; y: number; blur: number; color: string; alpha: number };

/** [r, g, b] of a hex or rgb() colour; black for anything else. */
function rgbChannels(color: string): [number, number, number] {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const raw = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
    return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16)) as [number, number, number];
  }
  const rgb = color.match(/[\d.]+/g)?.slice(0, 3).map(Number);
  return rgb?.length === 3 ? (rgb as [number, number, number]) : [0, 0, 0];
}

/**
 * Reads the inset entries of a --cz-shadow-* token ("inset 0 2px 0 rgb(255 255 255 / 0.65), ..."). Entries
 * whose colour carries no alpha (color-mix, a custom property) are skipped; there is nothing to fade.
 */
export function parseInsetShadows(token: string | null | undefined): InsetShadow[] {
  const out: InsetShadow[] = [];
  for (const part of splitTopLevel(token ?? "")) {
    const m = part.match(/^inset\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(?:-?[\d.]+px\s+)?(rgba?\([^)]*\)|#[0-9a-f]{3,8})$/i);
    if (!m) continue;
    const alpha = m[4].match(/\/\s*([\d.]+)\s*\)|,\s*([\d.]+)\s*\)$/);
    out.push({ x: Number(m[1]), y: Number(m[2]), blur: Number(m[3]), color: m[4], alpha: alpha ? Number(alpha[1] ?? alpha[2]) : 1 });
  }
  return out;
}

const splitTopLevel = (text: string) => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
};

/**
 * Paints inset box shadows into the current clip the way they read in 2D: a light or shade along the top or
 * bottom edge. A shadow without blur is a solid band `offset` deep; with blur it fades out over offset + blur.
 */
export function paintInsetShadows(
  ctx: CanvasRenderingContext2D,
  shadows: readonly InsetShadow[],
  box: { x: number; y: number; w: number; h: number },
  scale: number,
) {
  for (const shadow of shadows) {
    if (shadow.y === 0) continue;
    const fromTop = shadow.y > 0;
    const depth = (Math.abs(shadow.y) + (shadow.blur > 0 ? shadow.blur / 2 : 0)) * scale;
    const edge = fromTop ? box.y : box.y + box.h;
    const far = fromTop ? edge + depth : edge - depth;
    const gradient = ctx.createLinearGradient(0, edge, 0, far);
    const rgb = rgbChannels(shadow.color).join(", ");
    gradient.addColorStop(0, `rgba(${rgb}, ${shadow.alpha})`);
    gradient.addColorStop(1, shadow.blur > 0 ? `rgba(${rgb}, 0)` : `rgba(${rgb}, ${shadow.alpha})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(box.x, Math.min(edge, far), box.w, Math.abs(far - edge));
  }
}

/** One inset box shadow of the kit, in design px: as CSS box-shadow writes it. */
export type InsetFrame = { x: number; y: number; spread: number; color: string; alpha: number };

/**
 * An inset box shadow that has no blur, the way the browser draws it: everything of the face its own shape
 * leaves when shrunk by `spread` and moved by the offset (x, y; y down, as in CSS). The kit's frames are of
 * this kind: .cz-dialog and .cz-sheet carry `inset 0 0 0 4px var(--cz-outline-soft)` and a light and a shade
 * band under their top and bottom edges. `box` and `radius` are canvas px; the shadow is design px at `scale`.
 */
export function paintInsetFrame(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  radius: number,
  shadow: InsetFrame,
  scale: number,
) {
  const { x, y, w, h } = box;
  const inset = shadow.spread * scale;
  ctx.save();
  traceRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  traceRoundedRect(ctx, x, y, w, h, radius);
  // The hole: the same shape shrunk and moved. Its corners are rounder by what was taken off each side.
  pathRoundedRect(ctx, x + inset + shadow.x * scale, y + inset + shadow.y * scale, w - 2 * inset, h - 2 * inset, Math.max(0, radius - inset));
  ctx.fillStyle = colorWithAlpha(shadow.color, shadow.alpha);
  ctx.fill("evenodd");
  ctx.restore();
}

/* ------------------------------------------------------------------ text */

/** .cz-status__lamp: the catchlight runs out to 18% of its gradient and the lamp colour starts at 55%; its glow is 8px at 65% of the lamp. */
const LAMP = { highlight: 0.18, lit: 0.55, glow: 8, glowAlpha: 0.65 } as const;

/**
 * The jewel lamp of a status (.cz-status__lamp), `size` design px wide at (x, y) design px: its glow first
 * (box-shadow 0 0 8px), then radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%), then its ring.
 */
export function paintLamp(
  ctx: CanvasRenderingContext2D,
  k: number,
  centre: { x: number; y: number },
  size: number,
  lamp: string,
  ring: { width: number; colour: string },
) {
  const r = (size / 2) * k;
  const cx = centre.x * k;
  const cy = centre.y * k;
  const glow = ctx.createRadialGradient(cx, cy, r, cx, cy, r + LAMP.glow * k);
  glow.addColorStop(0, colorWithAlpha(lamp, LAMP.glowAlpha));
  glow.addColorStop(1, colorWithAlpha(lamp, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r + LAMP.glow * k, 0, Math.PI * 2);
  ctx.fill();

  // The gradient starts at 35% 30% of the lamp box and ends at its farthest corner: 1.3r across, 1.4r down.
  const gx = cx - 0.3 * r;
  const gy = cy - 0.4 * r;
  const jewel = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.hypot(1.3 * r, 1.4 * r));
  jewel.addColorStop(0, "#ffffff");
  jewel.addColorStop(LAMP.highlight, "#ffffff");
  jewel.addColorStop(LAMP.lit, lamp);
  ctx.fillStyle = jewel;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = ring.width * k;
  ctx.strokeStyle = ring.colour;
  ctx.stroke();
}

/* ------------------------------------------------------------------ spinners */

/**
 * The kit's pending ring (.cz-spinner) as a texture: `arc` radians of a circle `diameter` design px across
 * the outside of the line, drawn `border` design px wide in `colour`, for a theme at `scale`. The head of the
 * arc is round and solid; from there the line runs out evenly towards its tail, so the eye is carried round
 * the turn. Where a canvas has no conic gradient the arc is simply solid.
 */
export function makeSpinnerTexture(diameter: number, border: number, arc: number, colour: string, scale = 1): THREE.Texture | null {
  // An empty design px all round, so the round ends and the anti-aliasing are not clipped.
  const margin = 1;
  const k = SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale;
  const side = (diameter + 2 * margin) * k;
  const made = createCanvas(side, side);
  if (!made) return null;
  const { ctx } = made;
  const c = made.canvas.width / 2;
  const r = ((diameter - border) / 2) * k;
  const start = -Math.PI / 2;

  ctx.lineCap = "round";
  ctx.lineWidth = border * k;
  ctx.strokeStyle = colour;
  ctx.beginPath();
  ctx.arc(c, c, r, start, start + arc);
  ctx.stroke();

  // Keep the head, lose the tail: the mask is clear where the arc begins and opaque where it ends. The conic
  // gradient turns the way the arc is drawn, from the same angle.
  if (typeof ctx.createConicGradient === "function") {
    const turn = Math.PI * 2;
    const head = arc / turn;
    // The round head reaches this far past the end of the arc.
    const cap = ((border * k) / 2 / r) / turn;
    const mask = ctx.createConicGradient(start, c, c);
    mask.addColorStop(0, "rgba(0, 0, 0, 0)");
    mask.addColorStop(head, "rgba(0, 0, 0, 1)");
    mask.addColorStop(Math.min(1, head + cap), "rgba(0, 0, 0, 1)");
    mask.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, made.canvas.width, made.canvas.height);
  }
  return makeCanvasTexture(made.canvas);
}

/* ------------------------------------------------------------------ round pieces and shades */

/**
 * A round piece of the kit as its radial gradient (.cz-switch__thumb, .cz-slider__thumb, .cz-radio__dot):
 * a circle `radius` canvas px wide centred at (x, y) canvas px, the light at `jewel.at` of the piece and the
 * gradient running to its farthest corner, as `radial-gradient(circle at x% y%, …)` does. `adjust` is the
 * surface's feedback filter.
 */
export function paintJewel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  jewel: { at: { x: number; y: number }; stops: { at: number; color: string }[] },
  adjust: (color: string) => string,
) {
  const cx = x + (jewel.at.x - 0.5) * 2 * radius;
  const cy = y + (jewel.at.y - 0.5) * 2 * radius;
  const reach = Math.max(...[x - radius, x + radius].flatMap((cornerX) => [y - radius, y + radius].map((cornerY) => Math.hypot(cornerX - cx, cornerY - cy))));
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach);
  for (const stop of jewel.stops) gradient.addColorStop(clamp01(stop.at), adjust(stop.color));
  ctx.fillStyle = gradient;
  traceDisc(ctx, x, y, radius);
  ctx.fill();
}

/** Fills `box`, in canvas px, with one of the kit's shades over whatever is already there. */
export function paintShade(ctx: CanvasRenderingContext2D, shade: { stops: readonly { at: number; color: string }[]; angle: number }, box: { x: number; y: number; w: number; h: number }) {
  const gradient = canvasGradient(ctx, shade.stops, shade.angle, box);
  if (!gradient) return;
  ctx.fillStyle = gradient;
  ctx.fillRect(box.x, box.y, box.w, box.h);
}

/**
 * .cz-slider__range: the filled run of a slider track, from the track's left inner edge as far as the thumb.
 * The track clips what it holds inside its border (overflow: hidden), so the run is painted last, over the well
 * and inside the outline: `box` is the whole track face in canvas px, `inset` its border, `radius` its corner,
 * `width` the run, `colour` --cz-reward (or --cz-danger on its own when the slider is invalid).
 */
export function paintSliderRange(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; w: number; h: number },
  inset: number,
  radius: number,
  width: number,
  colour: string,
  shade: { stops: readonly { at: number; color: string }[]; angle: number } | null,
) {
  if (!(width > 0) || !(box.w > 2 * inset) || !(box.h > 2 * inset)) return;
  ctx.save();
  traceRoundedRect(ctx, box.x + inset, box.y + inset, box.w - 2 * inset, box.h - 2 * inset, Math.max(0, radius - inset));
  ctx.clip();
  ctx.beginPath();
  ctx.rect(box.x, box.y, inset + width, box.h);
  ctx.clip();
  ctx.fillStyle = colour;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (shade) paintShade(ctx, shade, box);
  ctx.restore();
}

/* ------------------------------------------------------------------ glyphs */

/** The kit's glyphs (components/ui/glyphs.tsx): a 24-unit box and a 3.2 wide round stroke, no fill. */
export const GLYPH = { box: 24, stroke: 3.2 } as const;

/** The glyph paths, each a list of strokes, in the kit's 24-unit box. */
export const GLYPH_PATHS = {
  /** CheckGlyph */
  check: [[[5, 12.6], [10, 17.2], [19.2, 7]]],
  /** ChevronGlyph, pointing right */
  chevron: [[[9, 5.5], [15.5, 12], [9, 18.5]]],
  /** CloseGlyph */
  close: [
    [
      [6.5, 6.8],
      [17.3, 17.4],
    ],
    [
      [17.4, 6.6],
      [6.6, 17.2],
    ],
  ],
  /** PlusGlyph */
  plus: [
    [
      [12, 5.5],
      [12, 18.5],
    ],
    [
      [5.5, 12],
      [18.5, 12],
    ],
  ],
} as const;

export type SpatialGlyphName = keyof typeof GLYPH_PATHS;

/**
 * Draws a kit glyph: a box `size` design px across centred on (x, y) design px, the glyph's 24 units in it, as
 * the 2D components place their <svg>. A stroke `stroke` design px wide in `colour`, round caps and joins, turned
 * by `rotation` degrees about its centre (the chevron of a select). `k` is canvas px per design px.
 */
export function paintGlyph(
  ctx: CanvasRenderingContext2D,
  k: number,
  glyph: SpatialGlyphName,
  x: number,
  y: number,
  size: number,
  stroke: number,
  colour: string,
  rotation = 0,
) {
  const unit = (size / GLYPH.box) * k;
  ctx.save();
  ctx.translate(x * k, y * k);
  if (rotation) ctx.rotate((rotation * Math.PI) / 180);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = stroke * k;
  ctx.strokeStyle = colour;
  for (const line of GLYPH_PATHS[glyph]) {
    ctx.beginPath();
    line.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo((px - GLYPH.box / 2) * unit, (py - GLYPH.box / 2) * unit);
      else ctx.lineTo((px - GLYPH.box / 2) * unit, (py - GLYPH.box / 2) * unit);
    });
    ctx.stroke();
  }
  ctx.restore();
}

export type TextBlock = {
  lines: string[];
  /** Advance of the longest line, in design px. */
  width: number;
  /** All line boxes stacked, in design px. */
  height: number;
};

let measuring: CanvasRenderingContext2D | null | undefined;

const measuringContext = () => {
  if (measuring === undefined) measuring = createCanvas(1, 1)?.ctx ?? null;
  return measuring;
};

/** Width of `text` set in `font`, in the same unit as the font size. Falls back to an estimate without a canvas. */
export function measureCanvasText(font: string, text: string): number {
  const ctx = measuringContext();
  if (!ctx) return text.length * 0.6 * Number(font.match(/([\d.]+)px/)?.[1] ?? 16);
  ctx.font = font;
  return ctx.measureText(text).width;
}

/**
 * Measures `text` at its own size. With a `maxWidth` in design px it wraps there; without, each paragraph is
 * one line. Nothing is ever squeezed: a line too wide for its box is scaled down in both directions alike
 * (layout.ts fitText), so the letterforms stay the ones the font drew.
 */
export function measureTextBlock(text: string, style: SpatialTextStyle, family: string, maxWidth?: number): TextBlock {
  const font = fontShorthand(style, family);
  const lines = maxWidth === undefined ? text.split("\n") : wrapLines(text, (line) => measureCanvasText(font, line), maxWidth);
  const width = Math.max(0, ...lines.map((line) => measureCanvasText(font, line)));
  return { lines, width, height: lineHeightPx(style) * lines.length };
}

/** Draws a measured block, its first line box starting at (x, y) canvas px. `scale` is canvas px per design px. */
export function paintTextBlock(
  ctx: CanvasRenderingContext2D,
  block: TextBlock,
  style: SpatialTextStyle,
  family: string,
  color: string,
  box: { x: number; y: number },
  align: "left" | "center" | "right",
  scale: number,
) {
  if (scale <= 0) return;
  ctx.font = fontShorthand({ ...style, size: style.size * scale }, family);
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  const line = lineHeightPx(style) * scale;
  const anchor = align === "center" ? box.x + (block.width * scale) / 2 : align === "right" ? box.x + block.width * scale : box.x;
  block.lines.forEach((text, i) => ctx.fillText(text, anchor, box.y + line * (i + 0.5)));
}

/* ------------------------------------------------------------------ web fonts */

let fontsReady = false;
const fontWaiters = new Set<() => void>();
let fontsRequested = false;

/**
 * Text on a canvas needs its web font loaded before the first paint, and a font only loads once something
 * asks for it. Asks for the kit family on first use and tells every waiting face when it has arrived, so text
 * painted before that moment is painted again.
 */
function requestFonts(family: string, weights: readonly number[]) {
  if (typeof document === "undefined") return;
  if (!document.fonts) {
    fontsReady = true;
    return;
  }
  if (fontsRequested) return;
  fontsRequested = true;
  const faces = weights.map((weight) => document.fonts.load(`${weight} 16px ${family}`).catch(() => undefined));
  Promise.all(faces).then(() => {
    fontsReady = true;
    for (const waiter of fontWaiters) waiter();
  });
}

/** True once the family is loaded in `weights` and canvas text can be painted with it. */
export function useSpatialFontsReady(family: string, weights: readonly number[]): boolean {
  return React.useSyncExternalStore(
    (listener) => {
      requestFonts(family, weights);
      fontWaiters.add(listener);
      return () => fontWaiters.delete(listener);
    },
    () => fontsReady,
    () => false,
  );
}
