// The map's view arithmetic (game-map-state.ts) is the 2D component's (src/components/ui/game-map.tsx): each function is
// held to the 2D source by the lines that make it (sliced from the 2D file), and to numbers worked out from those lines.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-game-map-view.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as S from "../src/spatial/game-map-state.ts";

const twoD = readFileSync(new URL("../src/components/ui/game-map.tsx", import.meta.url), "utf8");
/** The 2D source of one function or arrow, from its first line to the line that closes it at the same indent. */
function slice(startLine) {
  const lines = twoD.split("\n");
  const at = lines.findIndex((l) => l.includes(startLine));
  assert.ok(at >= 0, `the 2D source has "${startLine}"`);
  const indent = lines[at].match(/^ */)[0];
  const end = lines.findIndex((l, i) => i > at && l.startsWith(`${indent}}`) || (i > at && l === `${indent}};`));
  return lines.slice(at, end + 1).join("\n");
}

test("the clamp, the fill zoom and the zoom step are the 2D's", () => {
  assert.ok(twoD.includes("const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));"));
  assert.ok(twoD.includes("const fill = box.w && box.h ? Math.max(box.w / mapWidth, box.h / mapHeight) : 1;"));
  assert.equal(S.MAP_ZOOM_STEP, 1.5);
  assert.ok(twoD.includes("zoomAt(view.zoom * 1.5)") && twoD.includes("zoomAt(view.zoom / 1.5)"));
  assert.equal(S.MAP_FOCUS_SHARE, 1.8);
  assert.ok(twoD.includes("focusZoom ?? fill * 1.8"));
});

test("the clamp of a view is the 2D clampView with no panel padding: the same lines, the padding zero", () => {
  const body = slice("const clampView = (v: MapView, p = pad): MapView => {");
  assert.ok(body.includes("const z = clamp(v.zoom, minZ, maxZ);"));
  assert.ok(body.includes("const lo = (size / 2 - a) / z, hi = map - (size / 2 - b) / z;"));
  assert.ok(body.includes("return lo > hi ? (lo + hi) / 2 : clamp(c, lo, hi);"));
  const box = { w: 400, h: 300 };
  const map = { w: 1000, h: 500 };
  // A view wider than the map is centred on its middle; one that leaves the map is pulled back to its edge.
  assert.deepEqual(S.mapClampView({ x: 0, y: 0, zoom: 1 }, { w: 400, h: 300 }, { w: 100, h: 500 }, 1, 4), { x: 50, y: 150, zoom: 1 });
  assert.deepEqual(S.mapClampView({ x: -999, y: 9999, zoom: 1 }, box, map, 1, 4), { x: 200, y: 500 - 150, zoom: 1 });
  assert.equal(S.mapClampView({ x: 500, y: 250, zoom: 9 }, box, map, 1, 4).zoom, 4, "the zoom is clamped to the maximum");
});

test("the zoom about a point keeps the map point under it where it was: the 2D zoomAt", () => {
  const body = slice("const zoomAt = (z: number, px = box.w / 2, py = box.h / 2) => {");
  assert.ok(body.includes("const wx = v.x + (px - box.w / 2) / v.zoom, wy = v.y + (py - box.h / 2) / v.zoom;"));
  assert.ok(body.includes("setView({ x: wx - (px - box.w / 2) / z2, y: wy - (py - box.h / 2) / z2, zoom: z2 });"));
  const box = { w: 400, h: 300 };
  const map = { w: 1000, h: 500 };
  const v = { x: 500, y: 250, zoom: 1 };
  const px = 300, py = 200;
  const under = { x: v.x + (px - 200) / v.zoom, y: v.y + (py - 150) / v.zoom };
  const next = S.mapZoomAt(v, 2, px, py, box, map, 0.5, 4);
  assert.equal(next.zoom, 2);
  // The clamp does not move this view, so the map point under the pointer is the one it was before the zoom.
  assert.ok(Math.abs(next.x + (px - box.w / 2) / next.zoom - under.x) < 1e-9, "x of the point under the pointer");
  assert.ok(Math.abs(next.y + (py - box.h / 2) / next.zoom - under.y) < 1e-9, "y of the point under the pointer");
});

test("find me: the player at the larger of the zoom and the focus zoom; no player, the whole map at the fill zoom: the 2D findMe", () => {
  const body = slice("const findMe = () =>");
  assert.ok(body.includes("setView({ x: player.x, y: player.y, zoom: Math.max(view.zoom, focZ) })"));
  assert.ok(body.includes("setView({ x: mapWidth / 2, y: mapHeight / 2, zoom: fill })"));
  assert.deepEqual(S.mapFindMe({ x: 30, y: 40 }, { x: 0, y: 0, zoom: 1 }, 3, 0.5, { w: 100, h: 80 }), { x: 30, y: 40, zoom: 3 });
  assert.deepEqual(S.mapFindMe({ x: 30, y: 40 }, { x: 0, y: 0, zoom: 5 }, 3, 0.5, { w: 100, h: 80 }), { x: 30, y: 40, zoom: 5 });
  assert.deepEqual(S.mapFindMe(undefined, { x: 0, y: 0, zoom: 5 }, 3, 0.5, { w: 100, h: 80 }), { x: 50, y: 40, zoom: 0.5 });
});

test("the fill zoom covers the box: the larger of the two ratios, and 1 for an empty box", () => {
  assert.equal(S.mapFillZoom(400, 300, 1000, 500), 0.6);
  assert.equal(S.mapFillZoom(0, 300, 1000, 500), 1);
  assert.deepEqual(S.mapZoomRange(0.6, undefined, 4), { minZ: 0.6, maxZ: 4 });
  assert.deepEqual(S.mapZoomRange(0.6, 0.9, 0.5), { minZ: 0.9, maxZ: 0.9 }, "a maximum below the minimum is the minimum");
  assert.equal(S.mapFocusZoom(undefined, 0.5, 0.5, 4), 0.9, "1.8 times the fill zoom");
  assert.equal(S.mapFocusZoom(9, 0.5, 0.5, 4), 4, "clamped to the range");
});

test("the default view is the whole map: its origin is the box's, and a map point maps to its place by the zoom", () => {
  const box = { w: 300, h: 200 };
  const map = { w: 300, h: 200 };
  const fill = S.mapFillZoom(box.w, box.h, map.w, map.h);
  const home = S.mapClampView({ x: map.w / 2, y: map.h / 2, zoom: fill }, box, map, fill, 4);
  assert.deepEqual(S.mapOrigin(home, box), { x: 0, y: 0 });
});

test("the board is drawn through the view: the marks in a group at the map's origin, the marks off the board not drawn", () => {
  const board = readFileSync(new URL("../src/spatial/components/spatial-game-map.tsx", import.meta.url), "utf8");
  assert.ok(board.includes("const unit = view.zoom;"), "one map unit is the view's zoom in design px");
  assert.ok(board.includes("const origin = mapOrigin(view, box);"), "the map's origin is the view's");
  assert.ok(board.includes("<group position={[(origin.x + border) * px(1), -(origin.y + border) * px(1), 0]}>"), "the marks stand in a group at that origin, past the border the board paints (y is up in the scene)");
  assert.ok(board.includes("<SpatialWindow size={{ width: box.w, height: box.h }}"), "and are clipped to the water, so a label carried past its edge is not drawn over the frame");
  assert.ok(board.includes("layout.singles.filter((marker) => inWindow(marker.x, marker.y))"), "a pin off the board is not drawn");
  assert.ok(board.includes("origin: { x: (border + origin.x) * k, y: (border + origin.y) * k }"), "the board's paint is at the same origin");
});

test("the view's controls, search, legend and actions are the board's own, each with its stable name on the mirror", () => {
  const board = readFileSync(new URL("../src/spatial/components/spatial-game-map.tsx", import.meta.url), "utf8");
  assert.ok(board.includes("id={`${boardId}-zoom-in`}") && board.includes("id={`${boardId}-zoom-out`}") && board.includes("id={`${boardId}-find`}"), "zoom in, zoom out and find me");
  assert.ok(board.includes("id={`${boardId}-search`}") && board.includes("id={`${boardId}-result-${marker.id}`}"), "the search field and its results");
  assert.ok(board.includes("id={`${boardId}-legend`}") && board.includes("type=\"multiple\""), "the legend as a group of pressed toggles");
  assert.ok(board.includes("const actionsBox = actions.length ? rows[firstAfterHead] : null;"), "the place's actions in their row under the heading");
  assert.ok(board.includes("if (el?.getAttribute(\"role\") === \"textbox\""), "a key typed into the search field is text, not a zoom");
});

test("a bubble press zooms into the places it gathers, as the 2D component's onCluster does", () => {
  const board = readFileSync(new URL("../src/spatial/components/spatial-game-map.tsx", import.meta.url), "utf8");
  assert.ok(board.includes("const z = mapClamp(Math.min((box.w * 0.5) / spanX, (box.h * 0.5) / spanY, v.zoom * 3), v.zoom * 1.6, maxZ);"), "the 2D onCluster's zoom");
  assert.ok(board.includes("zoomToCluster(members);"), "and the press calls it");
});

test("the wheel factor is the 2D's: e^(-deltaY × 0.0018), a line of wheel 16px", () => {
  assert.ok(twoD.includes("Math.exp(-e.deltaY * 0.0018)"));
  assert.equal(S.mapWheelFactor(0), 1);
  assert.ok(Math.abs(S.mapWheelFactor(-300) - Math.exp(0.54)) < 1e-12);
  assert.equal(S.mapWheelFactor(-3, 1), S.mapWheelFactor(-48, 0));
});

test("a pan moves the centre against the drag, over the zoom, and clamps at the map's edge", () => {
  const box = { w: 400, h: 300 }, map = { w: 1200, h: 800 };
  const v = S.mapPanView({ x: 600, y: 400, zoom: 2 }, 100, 0, box, map, 0.5, 4);
  assert.deepEqual(v, { x: 550, y: 400, zoom: 2 });
  const edge = S.mapPanView({ x: 600, y: 400, zoom: 2 }, -5000, 0, box, map, 0.5, 4);
  assert.equal(edge.x, 1200 - 100);
});

test("a chosen pin under the sheet is brought to the middle of the free band; a pin clear of it keeps the view", () => {
  const box = { w: 400, h: 300 }, map = { w: 1200, h: 800 };
  const v = { x: 600, y: 400, zoom: 1 };
  assert.deepEqual(S.mapRevealView(v, { x: 600, y: 400 }, box, 100, map, 0.5, 4), v);
  const high = S.mapRevealView(v, { x: 600, y: 300 }, box, 100, map, 0.5, 4);
  assert.equal(high, v, "a pin at 150 px above the bottom is clear of a 100 px sheet");
  const low = S.mapRevealView(v, { x: 600, y: 460 }, box, 100, map, 0.5, 4);
  // anchor at box.h/2 + 60 = 210, free band 200: moved so the anchor sits at 100 (free/2)
  assert.equal(low.y, 460 - (100 - 150));
});

test("the board's drag and wheel are the view arithmetic: a drag pans, the wheel zooms about the pointer, the pointer is held", () => {
  const board = readFileSync(new URL("../src/spatial/components/spatial-game-map.tsx", import.meta.url), "utf8");
  assert.ok(board.includes("handlers={{ onPointerDown: onFaceDown, onPointerMove: onFaceMove, onPointerUp: onFaceUp, onPointerCancel: onFaceUp, onWheel: onFaceWheel }}"), "the water takes the press, the drag and the wheel");
  assert.ok(board.includes("setView(mapPanView(d.view0, dx, dy, box, mapSize, minZ, maxZ));"), "a drag pans from where it began");
  assert.ok(board.includes("setView(mapZoomAt(v, v.zoom * mapWheelFactor(e.deltaY, e.deltaMode), p.x, p.y, box, mapSize, minZ, maxZ));"), "the wheel zooms about the pointer");
  assert.ok(board.includes("spatial?.holdNavigation?.(id);") && board.includes("spatial?.releaseNavigation?.(d.id);"), "the camera does not orbit under a drag on the water");
});
