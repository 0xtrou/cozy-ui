// The painter of the kit's map board: what the 2D component draws in an <svg> over its background (the dashed
// outlines of the regions, the routes that cross them, the clouds of the undiscovered and the names over all of
// it), painted on the face of the board the way SpatialPaint paints a piece — a canvas the renderer draws as a
// texture. Every colour, length and shadow arrives resolved from game-map-state.ts (mapLook), which reads the
// rule through the theme; nothing is designed here. The fog's clouds are the tile of map-path.ts, tiled from the
// map's origin and clipped per tile, as the 2D component's <pattern> is. Dependency-free: pnpm test.
import { MAP_BOARD, type MapRegionName } from "./game-map-state";
import { fogTilesOver, MAP_FOG_TILE, mapPolygonBox, type MapPoint } from "./map-path";
import { colorWithAlpha } from "./material";
import { drawRoundedRect, measureTextBlock, paintPolyline, paintShade, paintTextBlock, type StrokeStyle } from "./paint";
import { fitImage } from "./layout";
import type { BoxShadow } from "./shadows";

/** One region of the board: its polygon and the colours its rule mixes of --rc. */
export type MapRegionPaint = { points: readonly MapPoint[]; fill: string; stroke: string };

/** One route across the board: its line, its width and whether it is the dashed one. */
export type MapPathPaint = { points: readonly MapPoint[]; colour: string; width: number; dashed: boolean };

/** How the letters of a region name are set: the rule's own sizes, colour, stroke and shadow. */
export type MapNameStyle = {
  size: number;
  weight: number;
  lineHeight: number;
  family: string;
  colour: string;
  /** The -webkit-text-stroke, as paint-order: stroke fill draws it; null for the locked pill, which has none. */
  stroke: { width: number; color: string } | null;
  shadows: readonly BoxShadow[];
  /** The letter-spacing, as a share of the size (0.06em, 0.02em under fog). */
  spacing: number;
};

/** The locked pill an undiscovered region is named with (.cz-map__region-name[data-fog]). */
export type MapFogNameStyle = {
  colour: string;
  borderColour: string;
  /** The pill's colours in plastic; under Liquid Glass the 80% clouds and the sheen of glass.css stand in. */
  background: string;
  glassBackground: string;
  borderWidth: number;
  padX: number;
  padY: number;
};

/** Everything one painting of the board is drawn from, resolved and in design px. */
export type MapBoardPaint = {
  /** The board's inner box — inside the border, the 2D viewport — in canvas px, and its rounded corners. */
  box: { x: number; y: number; w: number; h: number };
  radius: number;
  /** The water the board shows where nothing else is drawn (--cz-map-water). */
  water: string;
  /** The background art of .cz-map__bg, once it has loaded: an <img> at object-fit: cover. */
  background: HTMLImageElement | null;
  /** Canvas px per map unit: the zoom the 2D world's --z stands for, one on a board that shows the whole map. */
  unit: number;
  regions: readonly MapRegionPaint[];
  paths: readonly MapPathPaint[];
  /** The polygons under clouds, drawn over the regions and the paths, in the 2D component's order. */
  fog: readonly { points: readonly MapPoint[] }[];
  /** The fog the clouds sit on (--cz-map-fog). */
  fogColour: string;
  /** The drop-shadow a route throws before itself, and the stroke and shadow of the fog. */
  pathShadow: BoxShadow;
  fogStroke: string;
  fogShadow: BoxShadow;
  names: readonly MapRegionName[];
  name: MapNameStyle;
  fogName: MapFogNameStyle;
  /** The sheen of glass.css over the locked pill, from the tokens its custom property is built of; null in plastic. */
  sheen: { alpha: number; fade: number } | null;
};

/** Traces a polygon of the map, from the inner box's top left corner, at `unit` canvas px to a map unit. */
function tracePolygon(ctx: CanvasRenderingContext2D, points: readonly MapPoint[], origin: { x: number; y: number }, unit: number) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo : ctx.lineTo).call(ctx, origin.x + x * unit, origin.y + y * unit));
  ctx.closePath();
}

/** The stroke of one line of the board, at the screen width its rule keeps (vector-effect: non-scaling-stroke). */
function strokePolyline(ctx: CanvasRenderingContext2D, points: readonly MapPoint[], origin: { x: number; y: number }, unit: number, width: number, colour: string, dash: readonly [number, number] | null, shadow: BoxShadow | null, k: number) {
  const at = points.map(([x, y]) => ({ x: origin.x + x * unit, y: origin.y + y * unit }));
  const style: StrokeStyle = dash ? { dash: [dash[0] * k, dash[1] * k] } : {};
  if (shadow) {
    ctx.save();
    ctx.translate(0, shadow.y * k);
    paintPolyline(ctx, at, width, colorWithAlpha(shadow.color, shadow.alpha), style);
    ctx.restore();
  }
  paintPolyline(ctx, at, width, colour, style);
}

/**
 * Paints the board on the face canvas: the water, the background art, the regions and their dashed outlines,
 * the routes, the clouds and the names — clipped to the inner box, as the 2D viewport's overflow: hidden is.
 * The drop-shadows the rule gives the routes and the fog are painted as the offset copies they are: a
 * drop-shadow of no blur is the element again, where its shadow is thrown.
 */
export function paintMapBoard(ctx: CanvasRenderingContext2D, k: number, board: MapBoardPaint) {
  const { box, radius, unit } = board;
  const origin = { x: box.x, y: box.y };
  ctx.save();
  drawRoundedRect(ctx, box.x, box.y, box.w, box.h, radius);
  ctx.clip();

  // .cz-map: background: var(--cz-map-water), and over it the art of .cz-map__bg (an <img>, object-fit: cover).
  ctx.fillStyle = board.water;
  ctx.fillRect(box.x, box.y, box.w, box.h);
  if (board.background) {
    const at = fitImage({ width: board.background.naturalWidth, height: board.background.naturalHeight }, { width: box.w, height: box.h }, "cover");
    ctx.drawImage(board.background, box.x + at.x, box.y + at.y, at.width, at.height);
  }

  // .cz-map__region: fill and stroke of --rc, the outline dashed 8 and 8, 2px on the screen whatever the zoom.
  for (const region of board.regions) {
    tracePolygon(ctx, region.points, origin, unit);
    ctx.fillStyle = region.fill;
    ctx.fill();
    ctx.strokeStyle = region.stroke;
    ctx.lineWidth = MAP_BOARD.regionStrokeWidth * k;
    ctx.setLineDash([MAP_BOARD.regionDash[0] * k, MAP_BOARD.regionDash[1] * k]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // .cz-map__path: --pc at --pw, round at both ends; the dashed route 2px wider and marching — the march is a
  // stroke's dash offset, which no pose of the kit carries, so here the dashes stand where the rule starts them.
  for (const path of board.paths) {
    const width = (path.width + (path.dashed ? MAP_BOARD.pathDashWidth : 0)) * k;
    strokePolyline(ctx, path.points, origin, unit, width, path.colour, path.dashed ? MAP_BOARD.pathDash : null, board.pathShadow, k);
  }

  // .cz-map__fog: the tile of clouds over the fog colour, tiled from the map's origin and clipped per tile as an
  // SVG pattern clips it; then the clouds themselves as a 6px stroke, with its own drop-shadow.
  for (const polygon of board.fog) {
    const shadow = board.fogShadow;
    ctx.save();
    ctx.translate(0, shadow.y * k);
    tracePolygon(ctx, polygon.points, origin, unit);
    ctx.fillStyle = colorWithAlpha(shadow.color, shadow.alpha);
    ctx.fill();
    ctx.strokeStyle = colorWithAlpha(shadow.color, shadow.alpha);
    ctx.lineWidth = MAP_BOARD.fogStrokeWidth * k;
    ctx.stroke();
    ctx.restore();

    tracePolygon(ctx, polygon.points, origin, unit);
    ctx.fillStyle = board.fogColour;
    ctx.fill();
    ctx.save();
    tracePolygon(ctx, polygon.points, origin, unit);
    ctx.clip();
    const tile = MAP_FOG_TILE;
    const tileWidth = tile.width * unit;
    const tileHeight = tile.height * unit;
    for (const at of fogTilesOver(mapPolygonBox(polygon.points))) {
      const tileOrigin = { x: origin.x + at.x * unit, y: origin.y + at.y * unit };
      ctx.save();
      ctx.beginPath();
      ctx.rect(tileOrigin.x, tileOrigin.y, tileWidth, tileHeight);
      ctx.clip();
      ctx.fillStyle = board.fogStroke;
      for (const [cx, cy, r] of tile.clouds) {
        ctx.beginPath();
        ctx.arc(tileOrigin.x + cx * unit, tileOrigin.y + cy * unit, r * unit, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    tracePolygon(ctx, polygon.points, origin, unit);
    ctx.strokeStyle = board.fogStroke;
    ctx.lineWidth = MAP_BOARD.fogStrokeWidth * k;
    ctx.stroke();
  }

  // .cz-map__region-name: the big haloed names, and the locked pill of an undiscovered region, each centred on
  // its place, in front of everything the board holds.
  for (const entry of board.names) {
    const style = board.name;
    const centre = { x: box.x + entry.at[0] * unit, y: box.y + entry.at[1] * unit };
    const block = measureTextBlock(entry.text, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family);
    if (entry.fog) {
      // .cz-map__region-name[data-fog]: padding 1px 12px in a 2px dashed pill of 99px round, on the clouds.
      const fogName = board.fogName;
      const padX = fogName.padX * k;
      const padY = fogName.padY * k;
      const border = fogName.borderWidth * k;
      const width = block.width * k + 2 * padX + 2 * border;
      const height = block.height * k + 2 * padY + 2 * border;
      const pill = { x: centre.x - width / 2, y: centre.y - height / 2, w: width, h: height };
      drawRoundedRect(ctx, pill.x, pill.y, pill.w, pill.h, Math.min(MAP_BOARD.fogNameRadius * k, height / 2));
      ctx.fillStyle = board.sheen ? fogName.glassBackground : fogName.background;
      ctx.fill();
      if (board.sheen) {
        // glass.css builds --cz-glass-sheen of these two tokens, so the board paints it from them itself.
        const white = "#ffffff";
        paintShade(ctx, { stops: [{ at: 0, color: colorWithAlpha(white, board.sheen.alpha) }, { at: board.sheen.fade, color: colorWithAlpha(white, 0) }], angle: 180 }, pill);
      }
      ctx.strokeStyle = fogName.borderColour;
      ctx.lineWidth = border;
      // The browser's own dashed border: three times the border each way, as border-style: dashed draws it.
      ctx.setLineDash([3 * border, 3 * border]);
      ctx.stroke();
      ctx.setLineDash([]);
      paintTextBlock(ctx, block, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family, fogName.colour, { x: centre.x - (block.width * k) / 2, y: centre.y - (block.height * k) / 2 }, "center", k, {});
    } else {
      ctx.save();
      setLetterSpacing(ctx, style.spacing * style.size * k);
      paintTextBlock(ctx, block, { size: style.size, weight: style.weight, lineHeight: style.lineHeight }, style.family, style.colour, { x: centre.x - (block.width * k) / 2, y: centre.y - (block.height * k) / 2 }, "center", k, {
        stroke: style.stroke ? { width: style.stroke.width, color: style.stroke.color } : null,
        shadows: style.shadows,
      });
      ctx.restore();
    }
  }

  ctx.restore();
}

/** The letter-spacing of a run of letters, where the canvas of the browser carries one. */
function setLetterSpacing(ctx: CanvasRenderingContext2D, px: number) {
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in ctx) spaced.letterSpacing = `${px}px`;
}
