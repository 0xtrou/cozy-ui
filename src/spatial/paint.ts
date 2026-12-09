// Canvas painting for Cozy Spatial faces: textures, the kit's gradients and inset shadows, and text.
import * as React from "react";
import * as THREE from "three";
import { fontShorthand, lineHeightPx, wrapLines, type SpatialTextStyle } from "./text-style";
import { parseLinearGradient } from "./units";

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

/* ------------------------------------------------------------------ text */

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

/** Wraps `text` at `maxWidth` design px and measures the block; no width means one line per paragraph. */
export function measureTextBlock(text: string, style: SpatialTextStyle, family: string, maxWidth?: number): TextBlock {
  const font = fontShorthand(style, family);
  const lines = wrapLines(text, (line) => measureCanvasText(font, line), maxWidth ?? Number.POSITIVE_INFINITY);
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
