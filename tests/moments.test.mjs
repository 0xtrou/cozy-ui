// The game-moment helpers are pure: the same time gives the same numbers, and a moment is a function of the clock.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { bumpScale, chargeState, counterScale, cutInState, flashOpacity, letterState, shakeAmount, shakeOffset } from "../src/lib/moments.ts";

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);
const sweep = (from, to, steps, fn) => Array.from({ length: steps + 1 }, (_, i) => fn(from + ((to - from) * i) / steps));

test("cutInState slides in from its side, holds, slides out and is gone after", () => {
  const at = 2;
  assert.equal(cutInState(at - 0.1, { at }).visible, false);
  assert.equal(cutInState(at - 0.05, { at }).visible, true);

  const start = cutInState(at, { at });
  near(start.enter, 0);
  near(start.offset, -1.2);
  assert.equal(start.phase, "in");

  const held = cutInState(at + 0.22, { at });
  near(held.enter, 1);
  near(held.offset, 0);
  assert.equal(held.phase, "hold");

  const out = cutInState(at + 1.05, { at });
  near(out.exit, 0);
  assert.equal(out.phase, "out");

  const done = cutInState(at + 1.05 + 0.25, { at });
  near(done.exit, 1);
  near(done.offset, 1.2);
  assert.equal(done.phase, "after");
  assert.equal(cutInState(at + 1.05 + 0.25 + 0.1, { at }).visible, false);
});

test("cutInState mirrors for the right side and respects a custom hold", () => {
  const at = 1;
  near(cutInState(at, { at }, "right").offset, 1.2);
  near(cutInState(at + 0.22, { at }, "right").offset, 0);
  near(cutInState(at, { at }, "right").portraitTilt, 30 * 1);
  near(cutInState(at, { at }, "left").portraitTilt, -30);
  const custom = { at, hold: 3 };
  assert.equal(cutInState(at + 2, custom).phase, "hold");
  assert.equal(cutInState(at + 3, custom).phase, "out");
  near(cutInState(at + 3, custom).exit, 0);
});

test("letterState staggers letters, rotates them symmetrically and bobs only after `at`", () => {
  const at = 1;
  near(letterState(at + 0.06 * 2 - 0.01, at, 2, 5).scale, 0);
  assert.ok(letterState(at + 0.06 * 2 + 0.05, at, 2, 5).scale > 0);
  assert.ok(letterState(at + 0.01, at, 0, 5).scale > letterState(at + 0.01, at, 2, 5).scale);

  near(letterState(at + 1, at, 0, 5).rotate, -8);
  near(letterState(at + 1, at, 4, 5).rotate, 8);
  near(letterState(at + 1, at, 2, 5).rotate, 0);

  assert.equal(letterState(at - 0.5, at, 1, 5).bob, 0);
  for (const bob of sweep(at, at + 5, 500, (t) => letterState(t, at, 3, 7).bob)) assert.ok(Math.abs(bob) <= 1 + 1e-12);
});

test("shakeAmount is 0 up to 0.7, rises to 0.9 at charge 1, and shakeOffset mirrors", () => {
  assert.equal(shakeAmount(0), 0);
  assert.equal(shakeAmount(0.5), 0);
  assert.equal(shakeAmount(0.7), 0);
  near(shakeAmount(1), 0.9);
  assert.equal(shakeAmount(5), 1);

  assert.deepEqual(shakeOffset(1.234, 0), { x: 0, y: 0 });
  assert.ok(Object.is(shakeOffset(0.5, 0).y, 0));
  for (const t of [0.01, 0.2, 0.37, 1.9]) {
    const o = shakeOffset(t, 0.5);
    assert.equal(o.y, -o.x);
  }
});

test("chargeState fills from 0 to 100 percent, is ready at the top and stays monotonic", () => {
  const timing = { at: 0, from: 0.25, to: 2 };
  assert.equal(chargeState(0.1, timing).percent, 0);
  const full = chargeState(2.5, timing);
  assert.equal(full.percent, 100);
  assert.equal(full.ready, true);
  assert.equal(chargeState(0.5, timing).ready, false);

  const percents = sweep(0, 3, 300, (t) => chargeState(t, timing).percent);
  for (let i = 1; i < percents.length; i++) assert.ok(percents[i] >= percents[i - 1]);

  assert.equal(chargeState(1000, timing).visible, true);
  const closing = { at: 0, from: 0.25, to: 2, until: 3 };
  assert.equal(chargeState(3.3, closing).visible, false);
  near(chargeState(3.17, closing).close, 1);
  assert.equal(chargeState(3.17, timing).close, 0);
});

test("chargeState name pops in after nameAt and the portrait grows with the charge", () => {
  const timing = { at: 0, from: 0.25, to: 2 };
  near(chargeState(0.2, timing).nameScale, 0);
  near(chargeState(2, timing).nameScale, 1);
  assert.ok(chargeState(2, timing).portraitScale > chargeState(0, timing).portraitScale);
  near(chargeState(2, timing).shake, 0.9);
});

test("counterScale dips to 0.4 at the change, overshoots, and is 1 with no change", () => {
  assert.equal(counterScale(5), 1);
  assert.equal(counterScale(5, undefined), 1);
  near(counterScale(2, 2), 0.4);
  near(counterScale(2 + 0.35, 2), 1);
  near(counterScale(10, 2), 1);
  assert.ok(Math.max(...sweep(2, 2.35, 200, (t) => counterScale(t, 2))) > 1);
});

test("bumpScale is 1 outside its window and peaks at 1.3 mid-way", () => {
  assert.equal(bumpScale(1), 1);
  assert.equal(bumpScale(1, undefined), 1);
  assert.equal(bumpScale(1, 2), 1);
  assert.equal(bumpScale(2.5, 2), 1);
  near(bumpScale(2 + 0.2, 2), 1.3, 1e-9);
  assert.ok(Math.abs(Math.max(...sweep(2, 2.4, 400, (t) => bumpScale(t, 2))) - 1.3) < 0.001);
  near(bumpScale(2 + 0.2, 2, { amount: 0.1 }), 1.1, 1e-9);
  near(bumpScale(2.5, 2, { duration: 1 }), 1.3, 1e-9);
});

test("flashOpacity peaks at its time, fades beyond the width, takes several times and is 0 for none", () => {
  near(flashOpacity(3, 3), 0.85);
  near(flashOpacity(3.2, 3), 0);
  near(flashOpacity(3, 3, { peak: 0.5 }), 0.5);
  near(flashOpacity(1, [1, 3]), 0.85);
  near(flashOpacity(3, [1, 3]), 0.85);
  near(flashOpacity(2, [1, 3]), 0);
  assert.equal(flashOpacity(3, []), 0);
});

test("moments are pure: the same input gives a deep-equal result", () => {
  assert.deepEqual(cutInState(1.3, { at: 1, hold: 0.5 }, "right"), cutInState(1.3, { at: 1, hold: 0.5 }, "right"));
  assert.deepEqual(chargeState(1.7, { at: 0, from: 0, to: 2 }), chargeState(1.7, { at: 0, from: 0, to: 2 }));
  assert.deepEqual(letterState(1.2, 1, 3, 6), letterState(1.2, 1, 3, 6));
});
