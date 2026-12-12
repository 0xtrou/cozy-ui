# SOW 22: the ring painter and the countdown clock hook

_Plan: ./plan.md · Stream B (./stream-B.md) · Depends on: none · Parallel-safe: yes (new files only)_
_Status: todo · FINAL: its code was written and run by the architect (observed outputs below)_

## Goal
The countdown rings of the buff bar and the growth timer (`.cz-buffs__ring`, `.cz-timer__ring`: track circle plus an arc, `pathLength=100`, turned -90 degrees) and the 2D `useNow`, as foundation: the buff bar, the growth timer and the skill charge use them.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/ring-paint.ts`, `src/spatial/use-now.ts`, `tests/spatial-ring-paint.test.mjs` | below |

## Steps
`src/spatial/ring-paint.ts`
```ts
// What the countdown rings of the kit draw (.cz-buffs__ring, .cz-timer__ring: an <svg> of a track circle and an arc
// circle, `pathLength="100"`, turned -90 degrees so it starts at the top and runs clockwise): painted on a canvas by
// the same arithmetic, in the units the rule writes them in. Dependency-free painter: the colours are handed in,
// read by the component from the rule's words through the theme. pnpm test.

export type RingSpec = {
  /** The side of the element the <svg> fills, in design px (the ring is `inset: 0; width: 100%`). */
  side: number;
  /** The <svg>'s viewBox side: 40 on a buff, 44 on a timer. The radius and the stroke are in its units. */
  view: number;
  radius: number;
  stroke: number;
  /** How far round the arc goes, 0 to 1 (`stroke-dashoffset: 100 - 100 * fraction`). */
  fraction: number;
  track: string;
  arc: string;
  /** `stroke-dasharray` in the path's own 0..100 units, when the rule gives one ("3 4.5" on a permanent buff, "4 3.2" on a paused timer): the arc is then dashed all the way round, shifted by what the offset leaves. */
  dash?: [number, number];
};

/** Canvas px per unit of the viewBox, and the centre and radius of the ring, for a ring painted at `k` canvas px per design px. */
export function ringGeometry(spec: RingSpec, k: number) {
  const unit = (spec.side / spec.view) * k;
  return { unit, centre: (spec.side / 2) * k, radius: spec.radius * unit, width: spec.stroke * unit, circumference: 2 * Math.PI * spec.radius * unit };
}

/** The ring: its track, a full circle with square ends, then the arc from the top, clockwise, with round ends. */
export function paintRing(ctx: CanvasRenderingContext2D, k: number, spec: RingSpec) {
  const g = ringGeometry(spec, k);
  ctx.save();
  ctx.lineWidth = g.width;
  ctx.lineCap = "butt";
  ctx.strokeStyle = spec.track;
  ctx.beginPath();
  ctx.arc(g.centre, g.centre, g.radius, 0, 2 * Math.PI);
  ctx.stroke();
  const fraction = Math.max(0, Math.min(1, spec.fraction));
  ctx.strokeStyle = spec.arc;
  ctx.lineCap = "round";
  if (spec.dash) {
    // Dashed all the way round, as the rule's dash overrides the dash that cut the arc to its length.
    const piece = g.circumference / 100;
    ctx.setLineDash([spec.dash[0] * piece, spec.dash[1] * piece]);
    ctx.lineDashOffset = (100 - 100 * fraction) * piece;
    ctx.beginPath();
    ctx.arc(g.centre, g.centre, g.radius, -Math.PI / 2, (3 * Math.PI) / 2);
    ctx.stroke();
  } else if (fraction > 0) {
    ctx.beginPath();
    ctx.arc(g.centre, g.centre, g.radius, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * fraction);
    ctx.stroke();
  }
  ctx.restore();
}
```
`src/spatial/use-now.ts`
```ts
// The current time for a countdown (useNow in src/components/ui/game-core.tsx): Date.now(), refreshed every
// `intervalMs` while `enabled`. React only: it keeps no clock of the scene, so it runs wherever a component does.
import * as React from "react";

/** The current time in ms (the Date.now() scale), refreshed every `intervalMs` while `enabled`. */
export function useSpatialNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs, enabled]);
  return now;
}
```
`tests/spatial-ring-paint.test.mjs`
```js
// The ring of a buff (.cz-buffs__ring) and of a timer (.cz-timer__ring) as src/spatial/ring-paint.ts paints it, held
// against their rules and the 2D components that draw them, and the clock hook of a countdown held against game-core's.
// Run: node --import ./tests/resolve-ts.mjs --test tests/spatial-ring-paint.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { plastic } from "./kit-css.mjs";
import { paintRing, ringGeometry } from "../src/spatial/ring-paint.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 1e-9, `${what}: ${a} is not ${b}`);

/** A canvas context that records every call and every property put on it. */
function recorder() {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => void calls.push([key, ...args]), set: (_, key, value) => (calls.push([`=${String(key)}`, value]), true) });
  return { ctx, calls };
}
const BUFF = { side: 52, view: 40, radius: 17, stroke: 4.5, fraction: 0.25, track: "T", arc: "A" };

test("the rings are the circles the 2D components draw, in the units of their viewBox", () => {
  assert.ok(source("../src/components/ui/buff-bar.tsx").includes('viewBox="0 0 40 40"') && source("../src/components/ui/buff-bar.tsx").includes('r="17"'));
  assert.ok(source("../src/components/ui/growth-timer.tsx").includes('viewBox="0 0 44 44"') && source("../src/components/ui/growth-timer.tsx").includes('r="18"'));
  plastic.declares(".cz-buffs__ring circle", "fill: none", "stroke-width: 4.5");
  plastic.declares(".cz-timer__ring circle", "fill: none", "stroke-width: 5");
  plastic.declares(".cz-buffs__arc", "stroke: var(--tone)", "stroke-linecap: round");
  plastic.declares(".cz-timer__arc", "stroke: var(--cz-success)", "stroke-linecap: round");
  plastic.declares('.cz-buffs__buff[data-permanent] .cz-buffs__arc', "stroke-dasharray: 3 4.5");
  plastic.declares('.cz-timer[data-paused] .cz-timer__arc', "stroke-dasharray: 4 3.2");
  plastic.declares(".cz-buffs__ring", "rotate: -90deg");
  plastic.declares(".cz-timer__ring", "rotate: -90deg");
});

test("a ring scales with the element it fills", () => {
  const g = ringGeometry(BUFF, 2);
  near(g.unit, (52 / 40) * 2, "canvas px per viewBox unit");
  near(g.centre, 52, "centre");
  near(g.radius, 17 * 2.6, "radius");
  near(g.width, 4.5 * 2.6, "stroke");
  near(g.circumference, 2 * Math.PI * 17 * 2.6, "circumference");
});

test("the track is a full circle, the arc starts at the top and runs clockwise for its fraction", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, BUFF);
  const arcs = calls.filter(([name]) => name === "arc");
  assert.equal(arcs.length, 2);
  assert.deepEqual(arcs[0].slice(4), [0, 2 * Math.PI], "the track");
  assert.deepEqual(arcs[1].slice(4), [-Math.PI / 2, 0], "a quarter: from the top to three o'clock");
  const caps = calls.filter(([name]) => name === "=lineCap").map(([, value]) => value);
  assert.deepEqual(caps, ["butt", "round"], "square track, round arc");
  const styles = calls.filter(([name]) => name === "=strokeStyle").map(([, value]) => value);
  assert.deepEqual(styles, ["T", "A"]);
});

test("an arc of nothing draws only the track, a full one a whole circle, and a fraction is held to 0..1", () => {
  for (const [fraction, arcs] of [[0, 1], [1, 2], [5, 2], [-1, 1]]) {
    const { ctx, calls } = recorder();
    paintRing(ctx, 1, { ...BUFF, fraction });
    assert.equal(calls.filter(([name]) => name === "arc").length, arcs, `fraction ${fraction}`);
  }
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, { ...BUFF, fraction: 7 });
  assert.deepEqual(calls.filter(([name]) => name === "arc")[1].slice(4), [-Math.PI / 2, (3 * Math.PI) / 2]);
});

test("a dash given by the rule runs all the way round in the path's own 0..100 units, shifted by the offset", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, { ...BUFF, fraction: 1, dash: [3, 4.5] });
  const piece = (2 * Math.PI * 17 * 1.3) / 100;
  const dash = calls.find(([name]) => name === "setLineDash")[1];
  near(dash[0], 3 * piece, "dash");
  near(dash[1], 4.5 * piece, "gap");
  assert.equal(calls.find(([name]) => name === "=lineDashOffset")[1], 0, "a full ring has no offset");
  const half = recorder();
  paintRing(half.ctx, 1, { ...BUFF, fraction: 0.5, dash: [4, 3.2] });
  near(half.calls.find(([name]) => name === "=lineDashOffset")[1], 50 * piece, "half: the pattern starts 50 units in");
  assert.equal(half.calls.filter(([name]) => name === "arc")[1].slice(4)[1], (3 * Math.PI) / 2, "the dashed arc is the whole circle, as the 2D rule's dasharray makes it");
});

test("negative: a ring painted from the wrong side would not start at the top", () => {
  const { ctx, calls } = recorder();
  paintRing(ctx, 1, BUFF);
  assert.notEqual(calls.filter(([name]) => name === "arc")[1][4], 0, "an arc that began at three o'clock would be rotated 90 degrees off");
});

test("the clock hook of a countdown is game-core's useNow: the same interval and the same Date.now()", () => {
  const core = source("../src/components/ui/game-core.tsx");
  const hook = source("../src/spatial/use-now.ts");
  assert.ok(core.includes("export function useNow(intervalMs = 1000, enabled = true): number {"));
  assert.ok(hook.includes("export function useSpatialNow(intervalMs = 1000, enabled = true): number {"));
  for (const line of ["React.useState(() => Date.now())", "setNow(Date.now());", "}, [intervalMs, enabled]);"]) assert.ok(core.includes(line) && hook.includes(line), line);
  assert.ok(hook.includes("window.setInterval(() => setNow(Date.now()), intervalMs)"));
});
```

Known traps: an arc of nothing draws nothing (no dot from the round cap: the 2D dashoffset hides it); a rule's `stroke-dasharray` overrides the dash that cut the arc, so a dashed ring is dashed all the way round and only shifted (the paused timer, the permanent buff): the 2D quirk is carried, not "fixed".

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-ring-paint.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 7`, `# pass 7`, `# fail 0` (observed). `npx tsc -b` prints nothing.
- [ ] Negative: change `-Math.PI / 2, -Math.PI / 2 + 2` to `0, 2` in `paintRing`: `not ok 3`, `not ok 4`, `not ok 6`, `# pass 4`, `# fail 3` (observed). Put it back.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
