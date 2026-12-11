// The kit's map board with real depth (.cz-map in components.css, drawn in 2D by src/components/ui/game-map.tsx):
// the board itself, the first of the map's pieces — the water face, the background art, the regions and their
// dashed outlines, the routes that cross them, the clouds of the undiscovered and the names over all of it. The
// block is the rule's: a 3px outline in --cz-radius-lg, the water inside it, standing 5px off its outline band
// (the solid drop of .cz-map's box-shadow). Every number and colour is read once from the rule in
// game-map-state.ts and painted on the face by game-map-paint.ts, the way a drop-shadow filter, a dashed
// stroke and an SVG pattern are drawn on a canvas. The pins, the clusters, the place panel and the controls of
// the 2D component are the pieces after this one; none of the board takes the pointer or the keyboard, so it
// registers nothing on the mirror yet — its first control will.
import * as React from "react";
import type { MapPath, MapRegion } from "@/components/ui/game-map";
import { MAP_BOARD, mapLook, mapPathLook, mapRegionLook, mapRegionNames } from "../game-map-state";
import { paintMapBoard } from "../game-map-paint";
import { useSpatialImage } from "../image";
import { useSpatialFontsReady } from "../fonts";
import { measureCanvasText } from "../paint";
import { SpatialSurface } from "../surface";
import { useCozySpatialTheme } from "../theme";
import type { CozySpatialMaterial } from "../material";

export type SpatialGameMapProps = {
  /** Stable id for the scene node: automatic when omitted. */
  id?: string;
  /** The board's name, as the 2D component's label prop is. Default "Map". */
  label?: string;
  /** Map size in the game's own units (x 0..mapWidth, y 0..mapHeight), as MapData carries them. */
  mapWidth: number;
  mapHeight: number;
  /** The art of .cz-map__bg, as an image URL. The 2D component's React-node art is a DOM node, which no WebGL face can draw. */
  background?: string;
  /** The regions of the map, discovered or still under clouds (MapRegion of the 2D component). */
  regions?: MapRegion[];
  /** The routes across it (MapPath of the 2D component). */
  paths?: MapPath[];
  /** Name for regions still under clouds. Default "???". */
  lockedName?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width in metres; the height follows the map's own aspect. Default the 384px the kit's demos give a piece. */
  width?: number;
};

/** A board on its own is as wide as the kit's own demos give a piece: a max-w-sm block (24rem, 384px). */
const BOARD_WIDTH_M = 1.44;

/**
 * 3D Cozy game map, the .cz-map of the kit as a block you orbit: the water in a 3px outline, the regions in
 * their dashed colour, the routes in theirs, the clouds over what is not discovered yet and the names over all
 * of it, each with its halo of --cz-map-halo, an undiscovered one in the locked pill of clouds. In Liquid Glass
 * the board is a glass slab and the locked pill takes the 80% clouds and the sheen glass.css gives it.
 */
function SpatialGameMap({
  id,
  label = "Map",
  mapWidth,
  mapHeight,
  background,
  regions,
  paths,
  lockedName = "???",
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width: widthMetres = BOARD_WIDTH_M,
}: SpatialGameMapProps) {
  const boardId = id ?? `spatial-game-map-${React.useId()}`;
  const { colors, tokens, px, read } = useCozySpatialTheme(material);
  // A web font only loads once something asks for it; the first paint may be in the fallback face and is redone.
  const fontsReady = useSpatialFontsReady(tokens.font.family, [tokens.font.weightRegular]);
  const image = useSpatialImage(background ?? "");

  const glass = colors.isGlass;
  const look = React.useMemo(() => mapLook(read), [read]);

  // The face is the map inside its border, at whatever design px its width shares out: one map unit is `unit`
  // design px, the zoom the 2D world's --z stands for. The height follows the map, as the rule's board fills
  // its box with the whole map.
  const border = MAP_BOARD.border;
  const faceWidth = widthMetres / px(1);
  const unit = (faceWidth - 2 * border) / mapWidth;
  const faceHeight = unit * mapHeight + 2 * border;

  // The width of a name, as the 2D component measures it: canvas text at the rule's 17px, in the board's face.
  const measure = React.useCallback((text: string) => measureCanvasText(`${MAP_BOARD.nameSize}px ${tokens.font.family}`, text), [tokens.font.family]);
  const names = React.useMemo(
    () => mapRegionNames(regions ?? [], unit, measure, lockedName),
    // fontsReady lays the names out again once the real face has loaded
    [regions, unit, measure, lockedName, fontsReady],
  );

  const paint = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      paintMapBoard(ctx, k, {
        box: { x: border * k, y: border * k, w: (faceWidth - 2 * border) * k, h: (faceHeight - 2 * border) * k },
        radius: Math.max(0, (tokens.radius.lg - border) * k),
        water: look.water,
        background: image || null,
        unit: unit * k,
        regions: (regions ?? []).filter((region) => region.discovered !== false).map((region) => ({ points: region.points, ...mapRegionLook(read, region.color) })),
        paths: (paths ?? []).map((path) => ({ points: path.points, colour: mapPathLook(read, path.color), width: path.width ?? MAP_BOARD.pathWidth, dashed: !!path.dashed })),
        fog: (regions ?? []).filter((region) => region.discovered === false).map((region) => ({ points: region.points })),
        fogColour: look.fog,
        pathShadow: look.pathShadow,
        fogStroke: look.fogStroke,
        fogShadow: look.fogShadow,
        names,
        name: {
          size: MAP_BOARD.nameSize,
          weight: tokens.font.weightRegular,
          lineHeight: tokens.font.lineHeight,
          family: tokens.font.family,
          colour: look.name,
          stroke: look.nameStroke,
          shadows: look.nameShadow,
          spacing: MAP_BOARD.nameSpacing,
        },
        fogName: {
          colour: look.fogNameText,
          borderColour: glass ? look.glassFogNameBorder : look.fogNameBorder,
          background: look.fogNameBackground,
          glassBackground: look.glassFogNameBackground,
          borderWidth: MAP_BOARD.fogNameBorder,
          padX: MAP_BOARD.fogNamePadX,
          padY: MAP_BOARD.fogNamePadY,
        },
        sheen: glass ? { alpha: tokens.glass.sheenAlpha, fade: tokens.glass.sheenFade } : null,
      });
    },
    [border, faceWidth, faceHeight, tokens, glass, look, image, unit, regions, paths, read, names],
  );

  return (
    <group position={position} rotation={rotation} scale={scale} name={boardId} userData={{ spatialLabel: label }}>
      <SpatialSurface
        size={[widthMetres, faceHeight * px(1)]}
        tone="surface"
        finish="plain"
        relief="raised"
        material={material}
        radius={tokens.radius.lg}
        border={border}
        depth={MAP_BOARD.depth}
        animate={false}
        paint={paint}
      />
    </group>
  );
}

export { SpatialGameMap };
