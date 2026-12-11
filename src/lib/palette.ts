// The palette colours as plain values, for code that cannot read CSS custom properties: a canvas, a three.js
// material, an SVG built in JS, a video frame. Read from the same tokens.json the stylesheet is built from.
import tokens from "../tokens/tokens.json" with { type: "json" };

export type CozyPaletteName = keyof typeof tokens.palettes;
export type CozyColorRole = keyof (typeof tokens.palettes)["village"]["colors"];

export const COZY_PALETTES = Object.keys(tokens.palettes) as CozyPaletteName[];

/** Every colour role of a palette ("primary", "primary-wall", "outline", …) as a CSS colour string. */
export function cozyColors(palette: CozyPaletteName = "village"): Record<CozyColorRole, string> {
  const found = tokens.palettes[palette];
  if (!found) throw new Error(`Unknown Cozy palette "${palette}". Use one of: ${COZY_PALETTES.join(", ")}`);
  return found.colors as Record<CozyColorRole, string>;
}

/** One colour role of a palette. */
export const cozyColor = (role: CozyColorRole, palette: CozyPaletteName = "village") => cozyColors(palette)[role];
