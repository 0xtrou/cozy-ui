// SpatialIcon: an icon an app gives a component (a lucide icon, any element that renders one <svg>), drawn to a
// canvas texture on a plane, as SpatialGlyph draws a glyph of the kit's own. The element is written out as an
// <svg>, sized to its box and given the ink of the surface for its currentColor, and the browser that draws the
// 2D icon draws it here: nothing in the kit retraces an icon's paths. It draws nothing until the icon is
// rasterised (once for an icon, a size and an ink), as SpatialImage draws nothing until its image has loaded.
import * as React from "react";
import type { CozySpatialMaterial } from "./material";
import { iconSvg, resolveSvgVars, svgIn } from "./icon-source";
import { createCanvas } from "./paint";
import { makeCanvasTexture } from "./texture";
import { SpatialInkContext, SpatialOrderContext, useSpatialFrame } from "./surface";
import { useCozySpatialTheme } from "./theme";
import { SPATIAL_FINE_PX_PER_METER, SPATIAL_METERS_PER_PX, SPATIAL_TEXTURE_MAX_PX } from "./units";
import { SpatialUnlitMaterial } from "./materials";

export type SpatialIconProps = {
  /** The icon: any React element that renders one <svg> (a lucide icon, a glyph of the kit). */
  icon: React.ReactNode;
  /** Width of the icon's box in design px, the size the 2D <svg> is given. */
  size: number;
  /** "auto" is the ink of the surface the icon sits on; otherwise the colour its currentColor is drawn in. */
  color?: "auto" | string;
  /** Turn about the centre, in degrees, clockwise as a 2D transform: a chevron points down while a list is open. */
  rotation?: number;
  /** Centre of the icon in design px from the top-left corner of the nearest surface. The centre of the face by default. */
  at?: { x: number; y: number };
  /** Lift above the face in design px, for an icon stacked over other content. */
  lift?: number;
  /** Where it draws among the pieces of a face: by default the order of the surface it lies on, a step above that. */
  renderOrder?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
};

/** Empty margin around the icon, in design px, so a stroke that overhangs its box is not clipped. */
const ICON_MARGIN = 1;

/** The <svg> an icon renders, as markup (svgIn): the one it renders, wherever the element that holds it puts it. */
export async function iconMarkup(icon: React.ReactNode): Promise<string> {
  // Loaded when an icon is first drawn: an app that gives a component no icon never carries the renderer.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const svg = svgIn(renderToStaticMarkup(React.createElement(React.Fragment, null, icon)));
  if (svg === null) throw new Error("Cozy Spatial: SpatialIcon's icon must render an <svg>");
  return svg;
}

/** The icons already rasterised, by the document they were rasterised from. */
const rasterised = new Map<string, Promise<HTMLImageElement | null>>();

/** An icon's document drawn by the browser's own SVG renderer; null where there is none to draw it. */
function rasterise(svg: string): Promise<HTMLImageElement | null> {
  const found = rasterised.get(svg);
  if (found) return found;
  const drawn: Promise<HTMLImageElement | null> =
    typeof document === "undefined"
      ? Promise.resolve(null)
      : new Promise<HTMLImageElement | null>((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => resolve(null);
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        });
  rasterised.set(svg, drawn);
  return drawn;
}

/** An icon fitted to a box of `size` design px, centred where `at` says on the nearest surface: the 2D `<svg>` of the kit with its currentColor in the ink of the surface. */
function SpatialIcon({ icon, size, color = "auto", rotation = 0, at, lift = 0, material, renderOrder }: SpatialIconProps) {
  const theme = useCozySpatialTheme(material);
  const { colors, px, scale, read } = theme;
  const frame = useSpatialFrame();
  const surfaceInk = React.useContext(SpatialInkContext);
  const order = React.useContext(SpatialOrderContext);
  const ink = color === "auto" ? (surfaceInk ?? colors.text) : color;
  const side = size + 2 * ICON_MARGIN;
  const k = Math.max(0.5, Math.min(SPATIAL_FINE_PX_PER_METER * SPATIAL_METERS_PER_PX * scale, SPATIAL_TEXTURE_MAX_PX / side));

  // The icon rasterised at the density of its texture: its <svg> is `size` design px, `size * k` canvas px wide.
  const [state, setState] = React.useState<{ icon: React.ReactNode; size: number; k: number; ink: string; image: HTMLImageElement | null } | null>(null);
  React.useEffect(() => {
    let live = true;
    iconMarkup(icon)
      .then((markup) => rasterise(iconSvg(resolveSvgVars(markup, read), Math.max(1, Math.round(size * k)), ink)))
      .then(
        (image) => {
          if (live) setState({ icon, size, k, ink, image });
        },
        (problem: unknown) => {
          // An icon that is no <svg> is named in the console and draws nothing, as one that cannot be drawn does.
          console.error(problem);
          if (live) setState({ icon, size, k, ink, image: null });
        },
      );
    return () => {
      live = false;
    };
  }, [icon, size, k, ink, read]);
  const image = state && state.icon === icon && state.size === size && state.k === k && state.ink === ink ? state.image : null;

  const texture = React.useMemo(() => {
    if (!image) return null;
    const made = createCanvas(side * k, side * k);
    if (!made) return null;
    // The icon's box in the middle of the canvas; the margin round it keeps in a stroke that overhangs the box.
    made.ctx.drawImage(image, ((side - size) / 2) * k, ((side - size) / 2) * k, size * k, size * k);
    return makeCanvasTexture(made.canvas);
  }, [image, side, size, k]);
  React.useEffect(() => () => texture?.dispose(), [texture]);

  if (!frame || !texture) return null;
  const centre = at ?? { x: frame.width / 2, y: frame.height / 2 };
  const position = frame.place({ x: centre.x - side / 2, y: centre.y - side / 2, width: side, height: side }, lift);
  return (
    <mesh position={position} rotation={[0, 0, (-rotation * Math.PI) / 180]} renderOrder={renderOrder ?? order + 2}>
      <planeGeometry args={[side * px(1), side * px(1)]} />
      <SpatialUnlitMaterial map={texture} depthWrite={false} />
    </mesh>
  );
}

export { SpatialIcon };
