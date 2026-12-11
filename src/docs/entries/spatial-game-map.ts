import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-game-map",
  title: "Spatial Game Map",
  file: "spatial-game-map",
  section: "Game kit",
  order: 10,
  short: "3D Cozy game map: the board of the kit's map — water in a thick outline, dashed regions, routes, the clouds of the undiscovered and haloed names.",
  card: {
    what: "The kit's map board in depth: water, regions, routes, clouds and names, on a block you orbit.",
    props: "mapWidth, mapHeight, background, regions, paths, lockedName",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy game map, the `.cz-map` of the kit as a block you orbit: the water of `--cz-map-water` inside its 3px outline and `--cz-radius-lg` corner, standing 5px off its outline band, with the regions in their dashed colour, the routes in theirs, the clouds of what is not discovered yet and the names over all of it, each finished with the halo of `--cz-map-halo`. It is the board itself — the first of the map's pieces in 3D. The pins, the clusters, the place panel, the search and the chips are the pieces after it; a board takes no pointer and no key, so it registers nothing on the mirror yet.",
  examples: [
    {
      id: "spatial-game-map-demo",
      description: "The village board of the 2D demo: three named regions, two under clouds in their locked pills, two dashed routes and one solid. Orbit around it; Explore lifts the clouds off a region.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialGameMap } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.15, 0.9, 1.7], fov: 38 }}>
    <SpatialGameMap
      mapWidth={1200}
      mapHeight={800}
      regions={[
        { id: "village", name: "Village", points: [[360, 190], [800, 190], [820, 520], [360, 440]], color: "#E9A23B" },
        { id: "grove", name: "Bamboo grove", points: [[20, 140], [230, 140], [230, 280], [20, 280]], discovered: false },
      ]}
      paths={[{ id: "route", dashed: true, points: [[470, 290], [500, 320], [560, 340]] }]}
      rotation={[-0.4, 0, 0]}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "mapWidth / mapHeight", type: "number", default: "required", description: "Map size in the game's own units (x 0..mapWidth, y 0..mapHeight), as MapData carries them. The face holds the whole map at whatever design px its width shares out: one map unit is the zoom the 2D world's --z stands for." },
    { name: "background", type: "string", default: "", description: "The art of .cz-map__bg, as an image URL, fitted to the board the way the 2D <img> is (object-fit: cover). The 2D component's React-node art is a DOM node, which no WebGL face can draw." },
    { name: "regions", type: "MapRegion[]", default: "", description: "The regions of the map, the 2D component's own type: points in map units, a colour of their own (--rc) or the primary, and discovered: false for one still under clouds, named with lockedName in the pill of clouds." },
    { name: "paths", type: "MapPath[]", default: "", description: "The routes across the board (MapPath of the 2D component): points, a colour of their own (--pc) or the reward, 4px wide or their own width, and dashed for one the rule marches (cz-map-march)." },
    { name: "lockedName", type: "string", default: '"""???"""', description: "What an undiscovered region is called while it is under clouds." },
    { name: "label", type: "string", default: '"Map"', description: "The board's name, as the 2D component's label prop is." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the board is a glass slab, and the locked pill takes the 80% clouds and the sheen glass.css gives it." },
    { name: "width", type: "number", default: "1.44", description: "Physical width in metres; the height follows the map's own aspect. The default is the 384px the kit's own demos give a piece." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
  ],
  notes: [
    "The board is the rule composed once: the water of `--cz-map-water` inside the 3px outline and the `--cz-radius-lg` corner of `.cz-map`, standing 5px off its outline band (the solid drop of the rule's box-shadow). The regions are the rule's own mixes of `--rc` (10% inside, 55% round), the outline dashed 8 and 8 at a screen-width 2px (`vector-effect: non-scaling-stroke`), the routes `--pc` at `--pw` with the 1.5px shadow their filter throws, the fog the tile of clouds the 2D component draws as its `<pattern>`, clipped tile by tile, under a 6px stroke of the clouds.",
    "A region's name shows while the box it would take — its measured width + 12, 26 tall — touches nothing shown before it, the layout `useLayout` makes; an undiscovered region's pill always shows. The names are painted with `paintTextBlock`: the 4px halo stroked under the letters as `paint-order: stroke fill` draws it, the 1px halo shadow under all, and the letter-spacing of the rule set on the canvas run.",
    "Every word is read from the rule through the theme, once, in `game-map-state.ts` (MAP_LOOK, MAP_BOARD), and the shapes are painted by `game-map-paint.ts` on the face canvas — the drop-shadows of no blur as the offset copies they are. `map-path.ts` keeps the path data of the board: the fog tile, the centroid a name hangs from, and the box a polygon covers.",
    "The march of a dashed route (`cz-map-march 1.2s linear infinite`) is a stroke's dash offset, which no pose of the kit carries: the dashes draw where the rule starts them and are named `unsupported` by the kit's own reader, not dropped in silence.",
    "Under Liquid Glass the board is a glass slab and the locked pill takes the 80% clouds and the sheen of glass.css; the faint 30%-outline border the rule keeps on a glass board is not carried (the slab wears its own rim), and neither is the soft cast of the rule's box-shadow, which the block's own depth stands in for.",
    "The 2D component scales its pins and names with the view's zoom so they stay screen-sized; this board has no view to zoom yet, so the world draws at one map unit to its design px and the names at the rule's 17px on it. The pins, the clusters, the place panel, the search, the chips and the controls are the pieces after this one; the mirror registration comes with the first of them that takes the pointer (the pins), for none of the board does.",
  ],
};
