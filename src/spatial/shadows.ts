// The inset shadows of Cozy Spatial: how the kit's --cz-shadow-* tokens are read and painted, and which pieces
// wear which. A pure module (nothing imported at runtime), so its numbers are tested under node: pnpm test.
import type { SpatialSurfaceFinish, SpatialSurfaceRelief } from "./surface";
import type { SpatialSurfaceState } from "./material";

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
 * A length as CSS box-shadow writes it: a number of px, or a bare zero ("inset 0 3px 0 …"), which is the way
 * the kit writes every offset that is nothing.
 */
const LENGTH = `(0|-?[\\d.]+px)`;

/**
 * Reads the inset entries of a --cz-shadow-* token ("inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px …").
 * A zero may come without its unit, as CSS lets it: the kit writes its x offsets so. The spread is read past:
 * the depth a blurred shadow runs to below is the one the browser draws, spread or not. Entries whose colour is
 * neither rgb() nor a hex (color-mix, a custom property) are skipped; there is nothing to fade.
 */
export function parseInsetShadows(token: string | null | undefined): InsetShadow[] {
  const out: InsetShadow[] = [];
  for (const part of splitTopLevel(token ?? "")) {
    const m = part.match(new RegExp(`^inset\\s+${LENGTH}\\s+${LENGTH}\\s+${LENGTH}(?:\\s+${LENGTH})?\\s+(rgba?\\([^)]*\\)|#[0-9a-f]{3,8})$`, "i"));
    if (!m) continue;
    // Four lengths may be written before the colour (x, y, blur, spread), or three.
    const color = m[5];
    const alpha = color.match(/\/\s*([\d.]+)\s*\)|,\s*([\d.]+)\s*\)$/);
    const px = (length: string) => Number(length.replace("px", ""));
    out.push({ x: px(m[1]), y: px(m[2]), blur: px(m[3]), color, alpha: alpha ? Number(alpha[1] ?? alpha[2]) : 1 });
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
 * How much of its alpha a blurred inset shadow has where it starts, at the edge of the box. Chromium draws one as
 * a ramp from about this share down to zero (measured at alpha 1 on the kit's own tokens: 0.59 for the rim's
 * 10px blur, 0.65 for the bevel's 12px, 0.68 for the well's 14px).
 */
export const INSET_BLUR_START = 0.6;

/**
 * Paints inset box shadows into the current clip the way they read in 2D: a light or shade along the top or
 * bottom edge of `box`. A shadow without blur is a solid band `offset` deep; with blur it fades from
 * INSET_BLUR_START of its alpha to nothing over offset + blur / 2 (where Chromium's runs out, within 3px). The
 * box is the padding box: an inset shadow begins inside the border, and is clipped there by the caller.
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
    const blurred = shadow.blur > 0;
    const depth = (Math.abs(shadow.y) + (blurred ? shadow.blur / 2 : 0)) * scale;
    const edge = fromTop ? box.y : box.y + box.h;
    const far = fromTop ? edge + depth : edge - depth;
    const gradient = ctx.createLinearGradient(0, edge, 0, far);
    const rgb = rgbChannels(shadow.color).join(", ");
    const start = shadow.alpha * (blurred ? INSET_BLUR_START : 1);
    gradient.addColorStop(0, `rgba(${rgb}, ${start})`);
    gradient.addColorStop(1, `rgba(${rgb}, ${blurred ? 0 : start})`);
    ctx.fillStyle = gradient;
    ctx.fillRect(box.x, Math.min(edge, far), box.w, Math.abs(far - edge));
  }
}

/** A set of the kit's inset shadows, each the token it comes from. */
export type PlasticInset = "well" | "rim" | "bevel";

/** What a tactile plastic face wears over its colour. */
export type PlasticRecipe = {
  /** The kit's satin dome (--cz-shadow-plastic) over the face, before any shadow. */
  dome: boolean;
  /** The inset shadows from the padding edge, the first on top. */
  insets: PlasticInset[];
};

/**
 * What a tactile plastic face wears inside its border, from what it is and its state: what its 2D rule lists.
 * - In the well (--cz-shadow-well): a field (.cz-input), every sunken piece (.cz-switch, .cz-slider__track,
 *   .cz-radio, the tray of a .cz-toggle-group), a chosen .cz-toggle, and a pressed .cz-button (.cz-button:active).
 * - In the rim light (--cz-shadow-rim): a .cz-button that is neither pressed nor disabled, a .cz-toggle, a
 *   checked .cz-checkbox and a .cz-toast; a popover over its gradient.
 * - The bevel (--cz-shadow-bevel) is a .cz-button's alone.
 * - The satin dome: the same pieces as the rim, a chosen .cz-toggle with them, and never a disabled .cz-button,
 *   which is its colour alone (.cz-button:disabled).
 * The cards, the framed boards, a tag and the round pieces carry the shadows of their own rules, painted where
 * they are painted.
 */
export function plasticRecipe(finish: SpatialSurfaceFinish, relief: SpatialSurfaceRelief, state: SpatialSurfaceState): PlasticRecipe {
  const button = finish === "button";
  const disabled = state === "disabled";
  const pressed = state === "pressed";
  const rim = (button && !disabled && !pressed) || finish === "plastic" || finish === "toast" || finish === "popover";
  return {
    dome: (button && !disabled) || finish === "plastic" || finish === "toast" || finish === "well",
    insets: [
      ...(finish === "field" || relief === "sunken" || finish === "well" || (button && pressed) ? ["well" as const] : []),
      ...(rim ? ["rim" as const] : []),
      ...(button && !disabled && !pressed ? ["bevel" as const] : []),
    ],
  };
}
