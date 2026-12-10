// The arithmetic of the kit's rotary knob (knob-state.ts), held against the rule that draws it (.cz-knob) and the
// 2D component that turns it (src/components/ui/knob.tsx); and the strokes a dial and a chart are drawn with
// (paint.ts): an arc, a segment, a polyline. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  KNOB,
  knobAngle,
  knobArc,
  knobDragValue,
  knobFraction,
  knobKeyValue,
  knobPoint,
  knobSnapped,
  knobTickAngles,
  knobTickLit,
  knobWheelValue,
} from "../src/spatial/knob-state.ts";
import { paintArc, paintPolyline, paintSegment } from "../src/spatial/paint.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const css = source("../src/styles/components.css");
const knob = source("../src/components/ui/knob.tsx");
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);

test("the numbers are the ones .cz-knob and the 2D knob are drawn with", () => {
  for (const declaration of [
    ".cz-knob--sm { --knob-size: 68px; }",
    ".cz-knob--lg { --knob-size: 108px; }",
    "stroke: var(--cz-surface-sunken); stroke-width: 7; stroke-linecap: round;",
    "stroke: var(--tone); stroke-width: 7; stroke-linecap: round;",
    ".cz-knob__tick { stroke: var(--cz-outline-soft); stroke-width: 2; stroke-linecap: round; }",
    "top: 6px;\n    left: 50%;\n    width: 6px;\n    height: 15px;",
  ]) {
    assert.ok(css.includes(declaration), `.cz-knob no longer says "${declaration}".`);
  }
  const size = css.match(/\.cz-knob \{\s*--tone: var\(--cz-reward\);\s*--knob-size: (\d+)px;/);
  assert.ok(size, ".cz-knob sets --knob-size");
  assert.equal(Number(size[1]), KNOB.sizePx);
  assert.match(css.match(/\.cz-knob__cap \{[^}]*\}/)[0], new RegExp(`width: ${KNOB.capShare * 100}%;\\s*height: ${KNOB.capShare * 100}%;`));
  // The 2D knob: where the dial starts and how far it sweeps, how a drag and its ring are read.
  for (const line of ["const START_DEG = -135;", "const SWEEP_DEG = 270;", "const sensitivity = e.shiftKey ? 360 : 160;", "arcPath(50, 50, 42, START_DEG, angle)", "polar(50, 50, 46, deg)", "polar(50, 50, 49, deg)", "ratio > 0.002 &&", "const span = Math.max(0.01, endDeg - startDeg);", "const lit = deg <= angle + 0.5;"]) {
    assert.ok(knob.includes(line), `the 2D knob no longer says "${line}"`);
  }
  assert.deepEqual([KNOB.startDeg, KNOB.sweepDeg, KNOB.dragPx, KNOB.fineDragPx, KNOB.ring, KNOB.stroke, KNOB.tickFrom, KNOB.tickTo, KNOB.tickStroke, KNOB.arcFrom], [-135, 270, 160, 360, 42, 7, 46, 49, 2, 0.002]);
});

test("the value turns the dial from 135 degrees round to the left of the top, clockwise, over 270 degrees", () => {
  assert.deepEqual([knobAngle(0, 0, 100), knobAngle(50, 0, 100), knobAngle(100, 0, 100)], [-135, 0, 135]);
  // A value past either end turns the dial no further than that end.
  assert.deepEqual([knobAngle(-20, 0, 100), knobAngle(140, 0, 100)], [-135, 135]);
  assert.equal(knobAngle(3, 3, 3), -135, "a range with no width is its own minimum");
  assert.deepEqual([knobFraction(25, 0, 100), knobFraction(7, 3, 3), knobFraction(-3, 0, 10)], [0.25, 0, 0]);

  // The arc is left out under 0.2% of the range, and from there runs to where the value stands.
  assert.equal(knobArc(0.1, 0, 100), null);
  near(knobArc(0.3, 0, 100).to, -135 + 0.003 * 270, "the arc runs to where the value stands");
  assert.deepEqual(knobArc(50, 0, 100), { from: -135, to: 0 });
  assert.deepEqual(knobArc(100, 0, 100), { from: -135, to: 135 });
});

test("a drag turns the value by how far the pointer rose, a wheel by a step, a key as a slider's", () => {
  assert.equal(knobDragValue(50, 80, 0, 100), 100, "80px up is half the range");
  assert.equal(knobDragValue(50, -40, 0, 100), 25, "40px down is a quarter of the range, down");
  assert.equal(knobDragValue(50, 160, 0, 100), 150, "not brought into the range: the dial can be dragged past its own size");
  assert.equal(knobDragValue(50, 180, 0, 100, true), 100, "with Shift held a drag of 360px crosses the range");
  assert.equal(knobDragValue(3, 160, 3, 3), 4, "a range with no width is one wide to a drag");

  assert.deepEqual([knobWheelValue(50, -1, 2), knobWheelValue(50, 3, 2), knobWheelValue(50, 0, 2)], [52, 48, 48], "a wheel that turns up raises the value");

  assert.deepEqual(
    [
      knobKeyValue(50, "increment", 0, 100, 2),
      knobKeyValue(50, "decrement", 0, 100, 2),
      knobKeyValue(50, "pageUp", 0, 100, 2),
      knobKeyValue(50, "pageDown", 0, 100, 2),
      knobKeyValue(50, "min", 0, 100, 2),
      knobKeyValue(50, "max", 0, 100, 2),
    ],
    [52, 48, 70, 30, 0, 100],
  );
});

test("a value lands on a step of its range, with no more decimals than the step has", () => {
  assert.equal(knobSnapped(123.456, 0, 100, 1), 100);
  assert.equal(knobSnapped(-5, 0, 100, 1), 0);
  assert.equal(knobSnapped(47.6, 0, 100, 5), 50);
  assert.equal(knobSnapped(0.1 + 0.2, 0, 1, 0.1), 0.3, "not 0.30000000000000004");
  assert.equal(knobSnapped(2.345, 0, 5, 0.01), 2.35);
  assert.equal(knobSnapped(99, 0, 100, 0), 99, "a step of 0 is a step of 1");
});

test("ticks spread over the dial, lit up to where the value stands, and points on the ring", () => {
  assert.deepEqual(knobTickAngles(5), [-135, -67.5, 0, 67.5, 135]);
  assert.deepEqual(knobTickAngles(1), [-135]);
  assert.deepEqual(knobTickAngles(0), []);
  const angle = knobAngle(50, 0, 100);
  assert.deepEqual(knobTickAngles(5).map((deg) => knobTickLit(deg, angle)), [true, true, true, false, false]);
  assert.equal(knobTickLit(0.4, 0), true, "half a degree of slop, as the 2D knob gives it");
  assert.equal(knobTickLit(0.6, 0), false);

  const top = knobPoint(50, 50, 42, 0);
  near(top.x, 50, "the top of the ring, x");
  near(top.y, 8, "the top of the ring, y");
  const right = knobPoint(50, 50, 42, 90);
  near(right.x, 92, "the right of the ring, x");
  near(right.y, 50, "the right of the ring, y");
  // The track starts at half past six on the left and ends at half past six on the right, as the 2D ring does.
  const start = knobPoint(50, 50, 42, -135);
  near(start.x, 50 - 42 * Math.SQRT1_2, "the start of the track, x");
  near(start.y, 50 + 42 * Math.SQRT1_2, "the start of the track, y");
  const end = knobPoint(50, 50, 42, 135);
  near(end.x, 50 + 42 * Math.SQRT1_2, "the end of the track, x");
  near(end.y, 50 + 42 * Math.SQRT1_2, "the end of the track, y");
});

/** A canvas context that records the path and the stroke it is asked for. */
function recorder() {
  const calls = [];
  const ctx = {
    calls,
    get strokeStyle() {
      return calls.filter((call) => call[0] === "strokeStyle").at(-1)?.[1];
    },
    set strokeStyle(value) {
      calls.push(["strokeStyle", value]);
    },
  };
  for (const name of ["beginPath", "arc", "moveTo", "lineTo", "stroke", "setLineDash"]) ctx[name] = (...args) => calls.push([name, ...args]);
  for (const name of ["lineWidth", "lineCap", "lineJoin"]) Object.defineProperty(ctx, name, { get: () => calls.filter((call) => call[0] === name).at(-1)?.[1], set: (value) => calls.push([name, value]) });
  return { ctx, calls };
}
const deg = (rad) => (rad * 180) / Math.PI;

test("an arc is stroked clockwise from the top, a segment from end to end, a polyline through its points", () => {
  const track = recorder();
  assert.equal(paintArc(track.ctx, 50, 50, 42, -135, 135, 7, "#aaaaaa"), true);
  const arc = track.calls.find((call) => call[0] === "arc");
  assert.deepEqual(arc.slice(1, 4), [50, 50, 42]);
  near(deg(arc[4]), -225, "135 degrees round to the left of the top");
  near(deg(arc[5]), 45, "135 degrees round to its right");
  assert.equal(arc[6], false, "clockwise");
  assert.deepEqual([track.ctx.lineWidth, track.ctx.lineCap, track.ctx.strokeStyle], [7, "round", "#aaaaaa"]);
  assert.equal(track.calls.at(-1)[0], "stroke");
  assert.equal(paintArc(track.ctx, 50, 50, 42, 10, 10, 7, "#aaaaaa"), false, "an arc with no length draws nothing");

  const tick = recorder();
  paintSegment(tick.ctx, 20.3, 20.3, 15.4, 15.4, 2, "#333333");
  assert.deepEqual(tick.calls.filter((call) => call[0] === "moveTo" || call[0] === "lineTo").map((call) => call.slice(0, 3)), [["moveTo", 20.3, 20.3], ["lineTo", 15.4, 15.4]]);
  assert.deepEqual([tick.ctx.lineWidth, tick.ctx.lineCap], [2, "round"]);

  const line = recorder();
  assert.equal(paintPolyline(line.ctx, [{ x: 0, y: 10 }, { x: 5, y: 2 }, { x: 9, y: 6 }], 1.5, "#ff8800"), true);
  assert.deepEqual(line.calls.filter((call) => call[0] === "moveTo" || call[0] === "lineTo").map((call) => call.slice(0, 3)), [["moveTo", 0, 10], ["lineTo", 5, 2], ["lineTo", 9, 6]]);
  assert.deepEqual([line.ctx.lineWidth, line.ctx.lineCap, line.ctx.lineJoin, line.ctx.strokeStyle], [1.5, "round", "round", "#ff8800"]);
  assert.deepEqual(line.calls.filter((call) => call[0] === "setLineDash").map((call) => call[1]), [[], []], "a solid line sets no dash, and leaves none behind");
  paintPolyline(line.ctx, [{ x: 0, y: 0 }, { x: 4, y: 0 }], 1, "#000000", { dash: [2, 12], cap: "butt", join: "miter" });
  assert.deepEqual(line.calls.filter((call) => call[0] === "setLineDash").map((call) => call[1]), [[], [], [2, 12], []]);
  assert.deepEqual([line.ctx.lineCap, line.ctx.lineJoin], ["butt", "miter"]);
  assert.equal(paintPolyline(line.ctx, [{ x: 0, y: 0 }], 1, "#000000"), false, "a line of one point draws nothing");
});
