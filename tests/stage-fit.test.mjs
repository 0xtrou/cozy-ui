// The one rule that frames a board in the Spatial docs demos (src/docs/spatial/stage-fit.ts): the board fills
// the stage across or from top to bottom, the camera stands where the board keeps its depth, and the frame is
// the one StageLens keeps on every canvas.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fitStage, STAGE_DESK_TOP, STAGE_FOV, STAGE_WALL } from "../src/docs/spatial/stage-fit.ts";
import { SPATIAL_METERS_PER_PX } from "../src/spatial/units.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a board fills the stage across or from top to bottom, whichever binds, and never leaves it", () => {
  // A bag, a row of cards, a character sheet, a table, a small panel, a very wide board.
  for (const [width, height] of [
    [456, 372],
    [948, 250],
    [460, 519],
    [640, 250],
    [300, 200],
    [1200, 400],
  ]) {
    const fit = fitStage(width, height);
    const [x, y, z] = fit.camera.position;
    const distance = Math.hypot(x - fit.position[0], y - fit.position[1], z - fit.position[2]);
    assert.ok(Math.abs(distance - fit.distance) < 1e-9, `${width}x${height}: the camera stands where the fit says`);
    const half = Math.tan((STAGE_FOV * Math.PI) / 360);
    const view = { height: 2 * half * distance, width: 2 * half * 1.7 * distance };
    const board = { height: height * SPATIAL_METERS_PER_PX * fit.scale, width: width * SPATIAL_METERS_PER_PX * fit.scale };
    const filled = Math.max(board.height / view.height, board.width / view.width);
    assert.ok(filled <= 0.94 + 1e-9, `${width}x${height}: inside the frame, with the room a tooltip takes`);
    if (fit.scale < 1) assert.ok(Math.abs(filled - 0.94) < 1e-9, `${width}x${height}: a board that is shrunk fills the stage exactly`);
    else assert.ok(filled > 0.8, `${width}x${height}: a board at its own size still fills the stage`);
    // Never enlarged, and the camera never so far that the board is small on purpose, nor inside a dialog's distance.
    assert.ok(fit.scale <= 1 && fit.scale > 0);
    assert.ok(distance >= 1.3 - 1e-9 && distance <= 2.2 + 1e-9);
  }
});

test("a wide board fills the stage across, a tall one from top to bottom", () => {
  const wide = fitStage(1200, 200);
  const tall = fitStage(300, 900);
  assert.ok(Math.abs(wide.screenPx - (0.94 * 514 * 1.7) / 1200) < 1e-6, "a 1200px row shows its design px at about 0.68 screen px: the stage across, over its width");
  assert.ok(Math.abs(tall.screenPx - (0.94 * 514) / 900) < 1e-6, "a 300 x 900 sheet shows its design px at about 0.54 screen px: the stage's height, over its own");
  // Standing back is what a shrunk board is owed: the widest board has the camera as far as it goes.
  assert.equal(wide.distance, 2.2);
  assert.equal(tall.distance, 2.2);
  // A board the stage holds at its own size keeps its size, and the camera comes to it.
  const small = fitStage(300, 200);
  assert.equal(small.scale, 1);
  assert.equal(small.distance, 1.3);
});

test("the camera stands straight in front of the board, or turned aside as asked", () => {
  // 640 x 200 design px is 0.75 m at its own size: inside the wall's height, so the board stands on the wall's centre.
  const straight = fitStage(640, 200);
  const wall = [...STAGE_WALL];
  assert.deepEqual(straight.target, wall);
  assert.equal(straight.camera.position[0], STAGE_WALL[0]);
  assert.equal(straight.camera.position[1], STAGE_WALL[1]);
  assert.ok(Math.abs(straight.camera.position[2] - STAGE_WALL[2] - straight.distance) < 1e-9);
  assert.deepEqual(straight.position, wall);
  const turned = fitStage(640, 200, { yaw: 90, pitch: 0, centre: [1, 2, 3] });
  assert.ok(turned.camera.position[0] > 1 && turned.camera.position[1] === 2 && turned.camera.position[2] === 3, "yawed, the camera stands to the right");
  const above = fitStage(640, 200, { pitch: 90, centre: [1, 2, 3] });
  assert.ok(above.camera.position[1] > 2 && above.camera.position[0] === 1 && above.camera.position[2] === 3, "pitched, it stands above");
  // A point of the board stands where the board's scale puts it, from the board's centre and up.
  const placed = fitStage(640, 200);
  const [px, py, pz] = placed.at(200, -40);
  assert.ok(Math.abs(px - 200 * SPATIAL_METERS_PER_PX * placed.scale) < 1e-12 && Math.abs(py - (0.25 - 40 * SPATIAL_METERS_PER_PX * placed.scale)) < 1e-12 && pz === 0.03);
  // The board may orbit closer and further, but not into the board.
  assert.ok(straight.orbit.minDistance < straight.distance && straight.orbit.maxDistance > straight.distance);
  assert.ok(straight.orbit.minDistance >= 0.5);
});

test("no board stands behind the desk, as the camera sees it", () => {
  // The desk's top is -0.21 m up and reaches 0.35 m behind a board on the wall. The camera, at the board's
  // centre `distance` in front of it, sees the desk's far edge on the wall at a line of its own: a board's foot
  // is above that line, or the desk hides its last rows.
  for (const [width, height] of [
    [456, 490],
    [720, 486],
    [460, 519],
    [300, 900],
    [640, 250],
    [640, 389],
    [312, 399],
    [300, 200],
    [1200, 400],
  ]) {
    const fit = fitStage(width, height);
    const tall = height * SPATIAL_METERS_PER_PX * fit.scale;
    const foot = fit.position[1] - tall / 2;
    const centre = fit.position[1];
    const hiddenFrom = centre - ((centre - STAGE_DESK_TOP) * fit.distance) / (fit.distance + 0.35);
    assert.ok(foot >= hiddenFrom - 1e-9, `${width}x${height}: its foot (${foot.toFixed(3)} m) is above what the desk hides (from ${hiddenFrom.toFixed(3)} m)`);
    // The top of the board is where its centre says, and the camera and the target stand at that centre.
    assert.equal(fit.target[1], centre);
    assert.equal(fit.camera.position[1], centre);
  }
  // A small board keeps the wall's centre (at most a finger's width above it, where the desk's line asks that
  // much); the inventory's board, taller than the wall, is lifted well above the desk.
  const small = fitStage(300, 200).position[1];
  assert.ok(small >= STAGE_WALL[1] && small < STAGE_WALL[1] + 0.05, `${small}`);
  assert.ok(fitStage(456, 490).position[1] > STAGE_WALL[1] + 0.2);
});

test("the rule frames the stage StageLens keeps, and the demos frame with it", () => {
  // The lens and the rule each name the narrowest stage; they must name the same one.
  const lens = source("../src/docs/spatial/stage-lens.tsx");
  const rule = source("../src/docs/spatial/stage-fit.ts");
  assert.match(lens, /const FRAMED_ASPECT = 1\.7;/);
  assert.match(rule, /const FRAMED_ASPECT = 1\.7;/);
  assert.equal(STAGE_FOV, 38);
  // The console's wall: its centre is where a board stands.
  const stage = source("../src/docs/spatial/demo-stage.tsx");
  assert.ok(stage.includes("<mesh position={[0, 0.25, -0.06]} receiveShadow castShadow>"), "the console's wall is where the rule puts a board");
});
