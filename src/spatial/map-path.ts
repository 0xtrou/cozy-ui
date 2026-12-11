// The path data of the kit's map board (.cz-map, drawn in SVG by src/components/ui/game-map.tsx) and the pure
// reads of it the Spatial board makes: the cloud tile the fog of an undiscovered region fills itself with, where
// a region's name stands, and the box a polygon covers. Dependency-free (it imports nothing at all): the PR
// workflow runs the tests without node_modules.

/** A point of the map, in the map's own units (x right, y down), as the 2D component's MapPoint is. */
export type MapPoint = [x: number, y: number];

/**
 * The fog of an undiscovered region (the `<pattern>` the 2D component fills its `.cz-map__fog` polygons with):
 * a tile `width` map units across and `height` down, of the fog colour under its circles of cloud, each a
 * `[cx, cy, r]` in the tile's own units. A tile clips what it holds, as an SVG pattern does: a circle that runs
 * past an edge of the tile stops there.
 */
export const MAP_FOG_TILE = {
  width: 120,
  height: 90,
  clouds: [
    [22, 30, 20],
    [46, 22, 24],
    [70, 34, 18],
    [90, 72, 16],
    [110, 66, 20],
    [2, 70, 14],
  ],
} as const;

/** One cloud circle of the fog tile, in the tile's own units. */
export type FogCloud = readonly [cx: number, cy: number, r: number];

/**
 * The centre of a polygon's points, as the 2D component's `centroid` is: where a region's name stands without a
 * `labelAt` of its own. A polygon of no points stands the name at (0, 0), as dividing by the length of nothing
 * does there.
 */
export function mapCentroid(points: readonly MapPoint[]): MapPoint {
  const n = points.length || 1;
  return [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n];
}

/** The box a polygon covers, in map units: from its top and left extremes to its bottom and right ones. */
export function mapPolygonBox(points: readonly MapPoint[]): { x0: number; y0: number; x1: number; y1: number } {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const [x, y] of points) {
    box.x0 = Math.min(box.x0, x);
    box.y0 = Math.min(box.y0, y);
    box.x1 = Math.max(box.x1, x);
    box.y1 = Math.max(box.y1, y);
  }
  return box;
}

/** The whole tiles of the fog that cover a box given in map units, each by the map point of its top left corner. */
export function fogTilesOver(box: { x0: number; y0: number; x1: number; y1: number }): { x: number; y: number }[] {
  const tiles: { x: number; y: number }[] = [];
  for (let y = Math.floor(box.y0 / MAP_FOG_TILE.height) * MAP_FOG_TILE.height; y <= box.y1; y += MAP_FOG_TILE.height) {
    for (let x = Math.floor(box.x0 / MAP_FOG_TILE.width) * MAP_FOG_TILE.width; x <= box.x1; x += MAP_FOG_TILE.width) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}
