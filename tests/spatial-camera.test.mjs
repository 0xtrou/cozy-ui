// The arithmetic of a keyframed camera, its portrait pull-back and its shake (src/spatial/camera-state.ts).
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-camera.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CAMERA, cameraAt, cameraFrame, cameraPortrait, cameraShake } from "../src/spatial/camera-state.ts";
import { ease } from "../src/spatial/timing.ts";

const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `expected ${a} to be near ${b}`);
const nearVec = (a, b, e = 1e-9) => {
  assert.equal(a.length, b.length);
  a.forEach((v, i) => near(v, b[i], e));
};

const K = [
  { at: 0, position: [0, 0, 10], target: [0, 0, 0], fov: 40 },
  { at: 2, position: [10, 0, 0], target: [0, 2, 0], fov: 60 },
  { at: 3, position: [10, 5, 0], target: [0, 2, 0] },
];

test("CAMERA holds the anchored numbers", () => {
  assert.equal(CAMERA.fov, 40);
  assert.deepEqual(CAMERA.shake, { width: 0.15, x: 91, y: 77 });
  assert.deepEqual(CAMERA.portrait, { pullBack: 1.55, widen: 14 });
});

test("cameraAt holds the first key before its time and reaches the keys at theirs", () => {
  for (const t of [-1, 0]) {
    const shot = cameraAt(t, K);
    assert.deepEqual(shot.position, K[0].position);
    assert.deepEqual(shot.target, K[0].target);
    assert.equal(shot.fov, 40);
  }
  const at2 = cameraAt(2, K);
  assert.deepEqual(at2.position, K[1].position);
  assert.deepEqual(at2.target, K[1].target);
  assert.equal(at2.fov, 60);
});

test("cameraAt holds the last key after its time, and a key without fov gets CAMERA.fov", () => {
  const shot = cameraAt(9, K);
  assert.deepEqual(shot.position, K[2].position);
  assert.deepEqual(shot.target, K[2].target);
  assert.equal(shot.fov, 40);
});

test("cameraAt eases between neighbours: linear halfway, and the default curve is halfway at the midpoint too", () => {
  const lin = cameraAt(1, K, ease.linear);
  nearVec(lin.position, [5, 0, 5]);
  nearVec(lin.target, [0, 1, 0]);
  near(lin.fov, 50);
  const mid = cameraAt(1, K);
  nearVec(mid.position, [5, 0, 5]);
  nearVec(mid.target, [0, 1, 0]);
  near(mid.fov, 50);
});

test("cameraAt takes the field of view from 60 down to 40 between the second and third keys", () => {
  near(cameraAt(2.5, K, ease.linear).fov, 50);
});

test("cameraAt returns a fresh shot that does not alias the keys", () => {
  const shot = cameraAt(0, K);
  shot.position[0] = 99;
  assert.equal(K[0].position[0], 0);
  assert.notEqual(cameraAt(0, K).position, K[0].position);
});

test("a single key holds for any time, and bad key lists throw", () => {
  const one = [{ at: 5, position: [1, 2, 3], target: [0, 0, 0], fov: 30 }];
  for (const t of [-10, 0, 5, 100]) {
    assert.deepEqual(cameraAt(t, one), { position: [1, 2, 3], target: [0, 0, 0], fov: 30 });
  }
  assert.throws(() => cameraAt(0, []), /cameraAt needs at least one key/);
  assert.throws(() => cameraAt(0, [K[1], K[0]]), /cameraAt keys must be sorted by time/);
});

test("cameraShake is still with no impulses, and an impulse peaks at its time with the anchored rates", () => {
  nearVec(cameraShake(1, []), [0, 0, 0]);
  const [x, y, z] = cameraShake(1, [{ at: 1, amount: 0.1 }]);
  near(x, Math.sin(91) * 0.1);
  near(y, Math.cos(77) * 0.1);
  assert.equal(z, 0);
  near(Math.hypot(x, y), Math.hypot(Math.sin(91), Math.cos(77)) * 0.1);
});

test("cameraShake dies out at the width of an impulse and beyond it", () => {
  for (const t of [1.15, 1.2, 2]) {
    const [x, y, z] = cameraShake(t, [{ at: 1, amount: 0.1 }]);
    near(x, 0, 1e-12);
    near(y, 0, 1e-12);
    near(z, 0, 1e-12);
  }
});

test("cameraShake is at half its peak scale at 1.075 and adds two impulses", () => {
  const t = 1.075;
  const [x, y] = cameraShake(t, [{ at: 1, amount: 0.1 }]);
  near(x, Math.sin(t * 91) * 0.05);
  near(y, Math.cos(t * 77) * 0.05);
  const [ax, ay] = cameraShake(1, [{ at: 1, amount: 0.1 }, { at: 1, amount: 0.2 }]);
  near(ax, Math.sin(91) * 0.3);
  near(ay, Math.cos(77) * 0.3);
});

test("cameraShake takes a custom width that stretches the window", () => {
  const [x] = cameraShake(1.4, [{ at: 1, amount: 0.1, width: 0.5 }]);
  near(x, Math.sin(1.4 * 91) * 0.1 * (1 - 0.4 / 0.5));
  const [none] = cameraShake(1.4, [{ at: 1, amount: 0.1 }]);
  near(none, 0);
});

test("cameraPortrait pulls back and widens by default, and false gives an equal copy", () => {
  const shot = { position: [0, 0, 10], target: [0, 0, 0], fov: 40 };
  const p = cameraPortrait(shot);
  nearVec(p.position, [0, 0, 15.5]);
  near(p.fov, 54);
  const off = cameraPortrait(shot, false);
  assert.deepEqual(off, shot);
  assert.notEqual(off, shot);
  assert.notEqual(off.position, shot.position);
});

test("cameraPortrait takes its own pull-back and widen, and pulls along the view line from a target off the origin", () => {
  const shot = { position: [0, 0, 10], target: [0, 0, 0], fov: 40 };
  const custom = cameraPortrait(shot, { pullBack: 2, widen: 0 });
  assert.deepEqual(custom.position, [0, 0, 20]);
  assert.equal(custom.fov, 40);
  const off = cameraPortrait({ position: [0, 1, 10], target: [0, 1, 0], fov: 40 });
  nearVec(off.position, [0, 1, 15.5]);
  assert.deepEqual(off.target, [0, 1, 0]);
});

test("cameraPortrait never widens past 120 degrees", () => {
  assert.equal(cameraPortrait({ position: [0, 0, 10], target: [0, 0, 0], fov: 40 }, { widen: 200 }).fov, 120);
});

test("cameraFrame with portrait and a shake is the portrait shot plus the shake on the position only", () => {
  const t = 1.05;
  const shakes = [{ at: 1, amount: 0.1 }];
  const frame = cameraFrame(t, K, { portrait: true, shakes });
  const base = cameraPortrait(cameraAt(t, K), true);
  const [dx, dy, dz] = cameraShake(t, shakes);
  nearVec(frame.position, [base.position[0] + dx, base.position[1] + dy, base.position[2] + dz]);
  assert.deepEqual(frame.target, base.target);
  assert.equal(frame.fov, base.fov);
  assert.equal(cameraFrame(0.5, K).fov, cameraAt(0.5, K).fov);
});

test("the camera module imports only ./timing", () => {
  const src = readFileSync(new URL("../src/spatial/camera-state.ts", import.meta.url), "utf8");
  const imports = [...src.matchAll(/^import[^;]*from\s+"([^"]+)"/gm)].map((m) => m[1]);
  assert.deepEqual(imports, ["./timing"]);
});
