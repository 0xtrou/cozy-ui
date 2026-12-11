// The particle helpers are pure: the same time gives the same geometry, and a piece is a function of its launch time.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { confettiAt, confettiBits, hash01, speedLinesRadial, speedLinesStreak } from "../src/lib/particles.ts";

test("hash01 stays in [0, 1), is repeatable and changes with salt", () => {
  for (let i = 0; i < 200; i++) {
    const v = hash01(i);
    assert.ok(v >= 0 && v < 1, `hash01(${i}) = ${v}`);
  }
  for (let i = 0; i < 200; i++) assert.equal(hash01(i, 2), hash01(i, 2));
  let changed = 0;
  for (let i = 0; i < 200; i++) if (hash01(i, 0) !== hash01(i, 1)) changed++;
  assert.ok(changed >= 100, `only ${changed} of 200 changed with salt`);
});

test("speedLinesRadial returns count lines with ordered angles and a bounded inner reach", () => {
  const lines = speedLinesRadial(64, 0.5);
  assert.equal(lines.length, 64);
  for (let i = 1; i < lines.length; i++) assert.ok(lines[i].angle > lines[i - 1].angle, `angle ${i} not increasing`);
  for (const l of lines) {
    assert.ok(l.inner >= 0.28 && l.inner <= 0.4, `inner ${l.inner}`);
  }
  assert.deepEqual(speedLinesRadial(64, 0.5), lines);
  assert.notDeepEqual(
    speedLinesRadial(64, 0.5).map((l) => l.inner),
    speedLinesRadial(64, 0.7).map((l) => l.inner),
  );
});

test("speedLinesStreak returns count lines within their bounds and moves right to left", () => {
  const lines = speedLinesStreak(26, 0.1);
  assert.equal(lines.length, 26);
  for (const l of lines) {
    assert.ok(l.length >= 0.2 && l.length <= 0.6, `length ${l.length}`);
    assert.ok(l.thickness >= 0.007 && l.thickness <= 0.028, `thickness ${l.thickness}`);
    assert.ok(l.y >= 0 && l.y < 1, `y ${l.y}`);
  }
  // Line 0 is compared at t = 0.1 and 0.11; a small step forward moves it left unless it wraps (checked by the assert).
  const x0 = speedLinesStreak(1, 0.1)[0].x;
  const x1 = speedLinesStreak(1, 0.11)[0].x;
  assert.ok(x1 < x0, `x(0.11) = ${x1} is not left of x(0.1) = ${x0}`);
});

test("confettiBits returns count pieces with alternating sides, cycling colours and upward launch", () => {
  for (const origin of ["corners", "bottom"]) {
    const bits = confettiBits(12, origin);
    assert.equal(bits.length, 12);
    bits.forEach((b, i) => {
      assert.equal(b.side, i % 2 ? 1 : -1);
      assert.equal(b.color, i % 6);
      assert.ok(b.vy < 0, `${origin} vy ${b.vy} is not upward`);
    });
    assert.deepEqual(confettiBits(12, origin), bits);
  }
});

test("confettiAt is hidden before launch, starts at the corner, rises, then falls off the box", () => {
  const bits = confettiBits(2, "corners");
  assert.equal(bits[0].side, -1);
  const right = bits[1];
  assert.equal(right.side, 1);

  assert.equal(confettiAt(right, -0.1).visible, false);

  const start = confettiAt(right, 0);
  assert.ok(Math.abs(start.x - 0.08) < 1e-9, `x = ${start.x}`);
  assert.ok(Math.abs(start.y - 0.95) < 1e-9, `y = ${start.y}`);

  assert.ok(confettiAt(right, 0.2).y < 0.95, "piece should rise first");
  assert.equal(confettiAt(right, 3).visible, false);

  assert.equal(confettiAt(right, 0.7).rotation, right.spin * 0.7);
});
