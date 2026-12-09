// Unit tests for Cozy Spatial single-line layout (design px).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { fitScale, inset, layoutColumn, layoutRow } from "../src/spatial/layout.ts";

test("layoutRow places fixed items from the left and splits what is left between fill items", () => {
  const boxes = layoutRow(
    { width: 200, height: 60 },
    [
      { width: 40, height: 20 },
      { width: "fill", height: "fill" },
      { width: 60, height: 20 },
    ],
    { gap: 10, padding: 10 },
  );
  assert.deepEqual(boxes, [
    { x: 10, y: 20, width: 40, height: 20 },
    { x: 60, y: 10, width: 60, height: 40 },
    { x: 130, y: 20, width: 60, height: 20 },
  ]);
});

test("align moves items that keep a fixed cross size; a fill cross size always spans the line", () => {
  const items = [{ width: 20, height: 10 }];
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "start" })[0].y, 0);
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "center" })[0].y, 20);
  assert.equal(layoutRow({ width: 100, height: 50 }, items, { align: "end" })[0].y, 40);
  assert.deepEqual(layoutRow({ width: 100, height: 50 }, [{ width: "fill", height: "fill" }])[0], { x: 0, y: 0, width: 100, height: 50 });
});

test("justify spends the space no item claims", () => {
  const item = [{ width: 20, height: 20 }];
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "start" })[0].x, 0);
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "center" })[0].x, 40);
  assert.equal(layoutRow({ width: 100, height: 20 }, item, { justify: "end" })[0].x, 80);
  const pair = [{ width: 20, height: 20 }, { width: 20, height: 20 }];
  assert.deepEqual(layoutRow({ width: 100, height: 20 }, pair, { justify: "between" }).map((b) => b.x), [0, 80]);
  assert.deepEqual(layoutRow({ width: 100, height: 20 }, pair, { gap: 5, justify: "between" }).map((b) => b.x), [0, 80], "the gap is part of the slack");
  assert.deepEqual(layoutRow({ width: 45, height: 20 }, pair, { gap: 5, justify: "between" }).map((b) => b.x), [0, 25], "without slack the gap stays");
});

test("layoutColumn stacks top to bottom with per-axis padding and keeps oversized items", () => {
  const boxes = layoutColumn(
    { width: 60, height: 200 },
    [
      { width: "fill", height: 30 },
      { width: 100, height: "fill" },
    ],
    { gap: 10, padding: { x: 5, y: 20 }, align: "start" },
  );
  assert.deepEqual(boxes, [
    { x: 5, y: 20, width: 50, height: 30 },
    { x: 5, y: 60, width: 100, height: 120 },
  ]);
});

test("fill items collapse to nothing rather than go negative when the line overflows", () => {
  const boxes = layoutRow({ width: 50, height: 20 }, [{ width: 80, height: 20 }, { width: "fill", height: "fill" }], { gap: 10 });
  assert.deepEqual(boxes, [
    { x: 0, y: 0, width: 80, height: 20 },
    { x: 90, y: 0, width: 0, height: 20 },
  ]);
});

test("inset and fitScale", () => {
  assert.deepEqual(inset({ x: 10, y: 10, width: 100, height: 60 }, 10), { x: 20, y: 20, width: 80, height: 40 });
  assert.deepEqual(inset({ x: 0, y: 0, width: 10, height: 10 }, 20), { x: 20, y: 20, width: 0, height: 0 });
  const inside = [{ x: 0, y: 0, width: 100, height: 50 }];
  assert.equal(fitScale(inside, { width: 200, height: 100 }), 1, "never scales up");
  const outside = [
    { x: 0, y: 0, width: 300, height: 50 },
    { x: 0, y: 50, width: 100, height: 100 },
  ];
  assert.ok(Math.abs(fitScale(outside, { width: 200, height: 100 }) - 2 / 3) < 1e-12);
  assert.equal(fitScale([], { width: 200, height: 100 }), 1);
});
