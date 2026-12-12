// Where the user stands when a WebXR session starts (src/spatial/session-origin.ts): in front of the scene's aim
// point, on the floor, never moving the scene.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { SESSION_DISTANCE, sessionOriginPosition } from "../src/spatial/session-origin.ts";

test("the distances are 2 m in VR and 1.8 m in AR", () => {
  assert.deepEqual(SESSION_DISTANCE, { vr: 2, ar: 1.8 });
});

test("the user stands in front of the aim point, on the +z side", () => {
  assert.deepEqual(sessionOriginPosition([0, 0.7, 0], "vr"), [0, 0, 2]);
  assert.deepEqual(sessionOriginPosition([0, 0.7, 0], "ar"), [0, 0, 1.8]);
  assert.deepEqual(sessionOriginPosition([0.5, 3, -1], "vr"), [0.5, 0, 1]);
  assert.deepEqual(sessionOriginPosition([0, 0, 0], "ar", 3), [0, 0, 3]);
});

test("a distance that is not a positive finite number falls back to the default", () => {
  for (const d of [0, -1, NaN, Infinity]) assert.deepEqual(sessionOriginPosition([0, 0, 0], "vr", d), [0, 0, 2]);
});

test("the user is always on the floor and the aim point is not changed", () => {
  assert.equal(sessionOriginPosition([1, 9, 1], "ar")[1], 0);
  const aim = [1, 2, 3];
  sessionOriginPosition(aim, "vr");
  assert.deepEqual(aim, [1, 2, 3]);
});
