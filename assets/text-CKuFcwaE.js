var e=`// SpatialText: a line of the kit's type, painted to a canvas texture on a plane the WebGL (and so the WebXR)
// renderer draws. A DOM node would not appear in an immersive session; a canvas always does.
import * as React from "react";
import { spatialInk, type CozySpatialMaterial, type SpatialAccent } from "./material";
import { createCanvas, makeCanvasTexture, measureTextBlock, paintTextBlock, useSpatialFontsReady } from "./paint";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_METERS_PER_PX, SPATIAL_TEXTURE_MAX_PX } from "./units";
import { resolveTextStyle, type SpatialTextVariant } from "./text-style";
import { SpatialInkContext, SpatialOrderContext, useSpatialFrame, type SpatialBox } from "./surface";
import { useCozySpatialTheme } from "./theme";
import { SpatialUnlitMaterial } from "./materials";

export type SpatialTextProps = {
  children: string;
  variant?: SpatialTextVariant;
  /** "auto" is the label colour of the surface the text sits on, "muted" is --cz-text-muted, a status tone is its AA ink. */
  tone?: "auto" | "muted" | SpatialAccent;
  align?: "left" | "center" | "right";
  /** Longest line in design px; the text wraps inside it. */
  maxWidth?: number;
  /** Draws the text at this multiple of its size. The box it is given does not change. */
  scale?: number;
  /**
   * Where the text goes, in design px from the top-left corner of the nearest surface (y down). With a width
   * and height the block is set inside that box; with only x and y, x is the left edge, the centre or the
   * right edge of the block as \`align\` says, and y its vertical centre.
   */
  box?: SpatialTextAnchor;
  /** Position in metres, for text that does not sit on a surface. */
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Lift above the face in design px, for text stacked over other content. */
  lift?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  name?: string;
};

export type SpatialTextAnchor = { x: number; y: number; width?: number; height?: number };

/** Empty margin around the glyphs, in design px, so no overhang is clipped. */
const TEXT_MARGIN = 1;

function placeText(
  frame: { px: number; place: (box: SpatialBox, lift?: number) => [number, number, number] },
  anchor: SpatialTextAnchor | undefined,
  block: { width: number; height: number },
  align: "left" | "center" | "right",
  lift: number,
): [number, number, number] {
  if (!anchor) return [0, 0, lift * frame.px];
  if (anchor.width !== undefined && anchor.height !== undefined) {
    const x = align === "center" ? anchor.x + (anchor.width - block.width) / 2 : align === "right" ? anchor.x + anchor.width - block.width : anchor.x;
    return frame.place({ x, y: anchor.y + (anchor.height - block.height) / 2, width: block.width, height: block.height }, lift);
  }
  const x = align === "center" ? anchor.x - block.width / 2 : align === "right" ? anchor.x - block.width : anchor.x;
  return frame.place({ x, y: anchor.y - block.height / 2, width: block.width, height: block.height }, lift);
}

/** Canvas px per design px for text at the scale in effect, capped so no text canvas exceeds the texture limit. */
export function textDensity(scale: number, blockWidth: number, blockHeight: number): number {
  const wanted = SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale;
  const longest = Math.max(blockWidth, blockHeight, 1e-6) + 2 * TEXT_MARGIN;
  return Math.max(0.5, Math.min(wanted, SPATIAL_TEXTURE_MAX_PX / longest));
}

/**
 * Measures text the way SpatialText will draw it, so a component can reserve the right box before it renders.
 * The function changes identity when the theme or the web font changes.
 */
export function useSpatialMeasure() {
  const { tokens, scale } = useCozySpatialTheme();
  const family = tokens.font.family;
  const fontsReady = useSpatialFontsReady(family, [tokens.font.weightRegular, tokens.font.weightStrong, tokens.font.weightThin]);
  return React.useCallback(
    (text: string, variant: SpatialTextVariant, maxWidth?: number) => measureTextBlock(text, resolveTextStyle(tokens, variant), family, maxWidth),
    // fontsReady re-measures once the real face has loaded
    [tokens, family, fontsReady, scale],
  );
}

function SpatialText({
  children,
  variant = "label",
  tone = "auto",
  align = "left",
  maxWidth,
  scale = 1,
  box,
  position,
  rotation,
  lift = 0,
  material,
  name,
}: SpatialTextProps) {
  const theme = useCozySpatialTheme(material);
  const { colors, tokens, px } = theme;
  const frame = useSpatialFrame();
  const surfaceInk = React.useContext(SpatialInkContext);
  const { size, weight, lineHeight } = resolveTextStyle(tokens, variant);
  const family = tokens.font.family;
  // A web font only loads once something asks for it; the first paint may be in the fallback face and is redone.
  const fontsReady = useSpatialFontsReady(family, [tokens.font.weightRegular, tokens.font.weightStrong, tokens.font.weightThin]);

  const block = React.useMemo(
    () => measureTextBlock(children, { size, weight, lineHeight }, family, maxWidth),
    // fontsReady measures the block again once the real face has loaded
    [children, size, weight, lineHeight, family, maxWidth, fontsReady],
  );
  // The block is measured at its own size and drawn at this one, so a box can hold the same line at any scale.
  const drawn = { width: block.width * scale, height: block.height * scale };
  const k = textDensity(theme.scale, drawn.width, drawn.height);
  const margin = TEXT_MARGIN;

  const color = tone === "auto" ? (surfaceInk ?? colors.text) : tone === "muted" ? colors.textMuted : spatialInk(colors, tone);
  const texture = React.useMemo(() => {
    const made = createCanvas((drawn.width + 2 * margin) * k, (drawn.height + 2 * margin) * k);
    if (!made) return null;
    paintTextBlock(made.ctx, block, { size, weight, lineHeight }, family, color, { x: margin * k, y: margin * k }, align, k * scale);
    return makeCanvasTexture(made.canvas);
  }, [block, drawn.width, drawn.height, size, weight, lineHeight, family, color, align, k, margin, maxWidth, scale]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  const plane: [number, number] = [(drawn.width + 2 * margin) * px(1), (drawn.height + 2 * margin) * px(1)];
  const at = frame ? placeText(frame, box, drawn, align, lift) : (position ?? [0, 0, 0]);
  const order = React.useContext(SpatialOrderContext);

  return (
    <mesh name={name} position={at} rotation={rotation} renderOrder={order + 2}>
      <planeGeometry args={plane} />
      <SpatialUnlitMaterial map={texture} depthWrite={false} />
    </mesh>
  );
}

export { SpatialText };
`;export{e as default};