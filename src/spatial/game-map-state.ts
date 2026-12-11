// The rule tables and the layout arithmetic of the kit's map board (.cz-map in components.css, drawn in 2D by
// src/components/ui/game-map.tsx): the custom properties its rule sets, the lengths and colours of the regions,
// the paths and the region names, the animation its dashed route plays, and which of the names the board shows.
// Nothing here is designed: every word is the one its rule writes, and tests/spatial-game-map.test.mjs holds
// each of them against the stylesheet. Dependency-free: pnpm test.
import { cssColor, cssColorString, cssOuterShadows, cssTextShadows, cssTextStroke, withVars, type CssRead } from "./css";
import { mapCentroid, type MapPoint } from "./map-path";
import type { BoxShadow } from "./shadows";

/** A region of the map, as the 2D component's MapRegion is (its `points` in map units, y down). */
export type MapRegionShape = {
  id: string;
  name: string;
  points: readonly MapPoint[];
  color?: string;
  /** false covers the region with clouds and names it with `lockedName`. Default true. */
  discovered?: boolean;
  /** Where to put the name. Default: the centre of the points. */
  labelAt?: MapPoint;
};

/** A route across the map, as the 2D component's MapPath is. */
export type MapPathShape = {
  id: string;
  points: readonly MapPoint[];
  color?: string;
  /** The dashed route the rule marches (cz-map-march). Default false. */
  dashed?: boolean;
  /** Stroke width in screen px. Default 4. */
  width?: number;
  label?: string;
};

/**
 * The custom properties `.cz-map, .cz-minimap` set, each as its rule writes it, and the colours and shadows the
 * board's other rules write. Kept once here, read through the theme (mapLook) — never retyped in a component.
 */
export const MAP_LOOK = {
  /** .cz-map, .cz-minimap: --cz-map-water, the water the board shows where nothing else is drawn. */
  water: "#8cc6dc",
  /** --cz-map-fog, under the clouds of the fog. */
  fog: "color-mix(in srgb, var(--cz-surface-sunken) 70%, #9fb3c8)",
  /** --cz-map-cloud, the clouds themselves, the stroke of the fog and the locked pill's background. */
  cloud: "color-mix(in srgb, #fff 88%, var(--cz-surface))",
  /** --cz-map-halo, the stroke and the shadow a region's name is finished with. */
  halo: "color-mix(in srgb, var(--cz-surface-top) 92%, #fff)",
  /** .cz-map__region: fill and stroke, of --rc, the colour a region brings or the primary it falls back to. */
  regionFill: "color-mix(in srgb, var(--rc) 10%, transparent)",
  regionStroke: "color-mix(in srgb, var(--rc) 55%, transparent)",
  defaultRegionColour: "var(--cz-primary)",
  /** .cz-map__path: stroke, of --pc, the colour a route brings or the reward it falls back to. */
  pathStroke: "var(--pc)",
  defaultPathColour: "var(--cz-reward)",
  /** .cz-map__path: filter: drop-shadow(0 1.5px 0 var(--cz-outline)), as a box-shadow entry reads it. */
  pathShadow: "0 1.5px 0 var(--cz-outline)",
  /** .cz-map__fog: filter: drop-shadow(0 3px 0 color-mix(in srgb, var(--cz-outline) 35%, transparent)), the same. */
  fogShadow: "0 3px 0 color-mix(in srgb, var(--cz-outline) 35%, transparent)",
  /** .cz-map__region-name: colour, -webkit-text-stroke and text-shadow, the halo under the letters. */
  name: "color-mix(in srgb, var(--cz-text) 78%, transparent)",
  nameStroke: "4px var(--cz-map-halo)",
  nameShadow: "0 1px 0 var(--cz-map-halo)",
  /** .cz-map__region-name[data-fog]: the locked pill, in plastic. */
  fogNameText: "var(--cz-text-muted)",
  fogNameBorder: "var(--cz-outline)",
  fogNameBackground: "var(--cz-map-cloud)",
  /** glass.css, .cz-map__region-name[data-fog]: the same pill under Liquid Glass. */
  glassFogNameText: "var(--cz-text-muted)",
  glassFogNameBorder: "color-mix(in srgb, var(--cz-outline) 40%, transparent)",
  glassFogNameBackground: "color-mix(in srgb, var(--cz-map-cloud) 80%, transparent)",
  /** glass.css, .cz-map: the faint border a glass board keeps, where the foundation draws its own rim. */
  glassBorder: "color-mix(in srgb, var(--cz-outline) 30%, transparent)",
  /** .cz-map__fog: stroke: var(--cz-map-cloud), the clouds themselves round an undiscovered region. */
  fogStroke: "var(--cz-map-cloud)",
} as const;

/** The lengths of the board, each the one its rule writes. */
export const MAP_BOARD = {
  /** .cz-map: border: 3px solid var(--cz-outline). */
  border: 3,
  /** .cz-map: the solid drop of its box-shadow, 0 5px 0 var(--cz-outline): how deep the block stands. */
  depth: 5,
  /** .cz-map__region: stroke-width: 2px, stroke-dasharray: 8 8. */
  regionStrokeWidth: 2,
  regionDash: [8, 8] as const,
  /** A route without a width of its own is 4 screen px wide (game-map.tsx: p.width ?? 4). */
  pathWidth: 4,
  /** .cz-map__path[data-dashed]: stroke-dasharray: 2 12, stroke-width: calc(var(--pw) + 2px). */
  pathDash: [2, 12] as const,
  pathDashWidth: 2,
  /** .cz-map__fog: stroke-width: 6px. */
  fogStrokeWidth: 6,
  /** .cz-map__region-name: font-size: 17px, letter-spacing: 0.06em (0.02em under fog). */
  nameSize: 17,
  nameSpacing: 0.06,
  fogNameSpacing: 0.02,
  /** .cz-map__region-name[data-fog]: padding: 1px 12px, border: 2px dashed, border-radius: 99px (a pill). */
  fogNamePadX: 12,
  fogNamePadY: 1,
  fogNameBorder: 2,
  fogNameRadius: 99,
  /** The name layout of useLayout: a name's box is its measured width + 12, 26 tall. */
  nameBoxPadX: 12,
  nameBoxHeight: 26,
} as const;

/** The animations the board's rules play. The march is a stroke's dash offset, which no pose of the kit carries. */
export const MAP_ANIMATION = {
  /** .cz-map__path[data-dashed]: animation: cz-map-march 1.2s linear infinite. */
  march: "cz-map-march 1.2s linear infinite",
} as const;

/**
 * The theme's reading, for the rules of the board: the custom properties the rule sets on its own element
 * (--cz-map-water, --cz-map-fog, --cz-map-cloud, --cz-map-halo) answered with the words MAP_LOOK keeps.
 */
export function mapRead(read: CssRead): CssRead {
  return withVars(read, {
    "--cz-map-water": MAP_LOOK.water,
    "--cz-map-fog": MAP_LOOK.fog,
    "--cz-map-cloud": MAP_LOOK.cloud,
    "--cz-map-halo": MAP_LOOK.halo,
  });
}

/** What a colour of the board is: a canvas fill, or the error that names the rule's words. */
function readColour(text: string, read: CssRead): string {
  const colour = cssColor(text, read);
  if (!colour) throw new Error(`Cozy Spatial: "${text}" cannot be read as a colour of the map board`);
  return cssColorString(colour);
}

/** What a shadow of the board is: its first entry, or the error that names the rule's words. */
function readShadow(text: string, read: CssRead): BoxShadow {
  const shadows = cssOuterShadows(text, read);
  if (!shadows?.length) throw new Error(`Cozy Spatial: "${text}" cannot be read as a shadow of the map board`);
  return shadows[0];
}

/** The board's own look, resolved once through the theme: what the painter paints with, and nothing else. */
export type MapLook = {
  water: string;
  fog: string;
  cloud: string;
  name: string;
  /** The -webkit-text-stroke of a region name, read whole (cssTextStroke). */
  nameStroke: { width: number; color: string };
  /** The text-shadow under a region name. */
  nameShadow: BoxShadow[];
  fogNameText: string;
  fogNameBorder: string;
  fogNameBackground: string;
  glassFogNameText: string;
  glassFogNameBorder: string;
  glassFogNameBackground: string;
  /** The stroke of the fog round an undiscovered region (.cz-map__fog: stroke: var(--cz-map-cloud)). */
  fogStroke: string;
  fogShadow: BoxShadow;
  /** The drop-shadow a route throws before itself, 1.5px of --cz-outline straight down. */
  pathShadow: BoxShadow;
};

/** Reads the board's look from the theme: every word through MAP_LOOK, nothing retyped. */
export function mapLook(read: CssRead): MapLook {
  const own = mapRead(read);
  const stroke = cssTextStroke(MAP_LOOK.nameStroke, own);
  if (!stroke || !stroke.color) throw new Error(`Cozy Spatial: "${MAP_LOOK.nameStroke}" cannot be read as the stroke of a region name`);
  const shadows = cssTextShadows(MAP_LOOK.nameShadow, own);
  if (!shadows) throw new Error(`Cozy Spatial: "${MAP_LOOK.nameShadow}" cannot be read as the shadow of a region name`);
  return {
    water: readColour(MAP_LOOK.water, own),
    fog: readColour(MAP_LOOK.fog, own),
    cloud: readColour(MAP_LOOK.cloud, own),
    name: readColour(MAP_LOOK.name, own),
    nameStroke: { width: stroke.width, color: stroke.color },
    nameShadow: shadows,
    fogNameText: readColour(MAP_LOOK.fogNameText, own),
    fogNameBorder: readColour(MAP_LOOK.fogNameBorder, own),
    fogNameBackground: readColour(MAP_LOOK.fogNameBackground, own),
    glassFogNameText: readColour(MAP_LOOK.glassFogNameText, own),
    glassFogNameBorder: readColour(MAP_LOOK.glassFogNameBorder, own),
    glassFogNameBackground: readColour(MAP_LOOK.glassFogNameBackground, own),
    fogStroke: readColour(MAP_LOOK.fogStroke, own),
    fogShadow: readShadow(MAP_LOOK.fogShadow, own),
    pathShadow: readShadow(MAP_LOOK.pathShadow, own),
  };
}

/** The fill and the stroke of one region, of --rc: its own colour, or the primary the rule falls back to. */
export function mapRegionLook(read: CssRead, colour: string | undefined): { fill: string; stroke: string } {
  const own = withVars(read, { "--rc": colour ?? MAP_LOOK.defaultRegionColour });
  return { fill: readColour(MAP_LOOK.regionFill, own), stroke: readColour(MAP_LOOK.regionStroke, own) };
}

/** The stroke of one route, of --pc: its own colour, or the reward the rule falls back to. */
export function mapPathLook(read: CssRead, colour: string | undefined): string {
  return readColour(MAP_LOOK.pathStroke, withVars(read, { "--pc": colour ?? MAP_LOOK.defaultPathColour }));
}

/** A box, in map units. */
type Box = { x0: number; y0: number; x1: number; y1: number };

const hits = (a: Box, b: Box) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** One region name the board shows, at its place in map units. */
export type MapRegionName = { id: string; at: MapPoint; text: string; fog: boolean };

/**
 * Which of the region names the board shows, as useLayout lays them out: an undiscovered region's locked pill
 * always shows; the others show while the box they would take — their measured width + 12, 26 tall, at the
 * board's `unit` design px to a map unit — touches nothing shown before them. `taken` is what the board has
 * already promised room to (the pins of the places, in the 2D component), in map units.
 */
export function mapRegionNames(
  regions: readonly MapRegionShape[],
  unit: number,
  measure: (text: string) => number,
  lockedName: string,
  taken: readonly Box[] = [],
): MapRegionName[] {
  const boxes = [...taken];
  const shown: MapRegionName[] = [];
  for (const region of regions) {
    const at = region.labelAt ?? mapCentroid(region.points);
    const fog = region.discovered === false;
    const text = fog ? lockedName : region.name;
    const width = measure(text) + MAP_BOARD.nameBoxPadX;
    const height = MAP_BOARD.nameBoxHeight;
    const box: Box = { x0: at[0] - width / (2 * unit), y0: at[1] - height / (2 * unit), x1: at[0] + width / (2 * unit), y1: at[1] + height / (2 * unit) };
    if (fog || !boxes.some((other) => hits(box, other))) {
      shown.push({ id: region.id, at, text, fog });
      boxes.push(box);
    }
  }
  return shown;
}
