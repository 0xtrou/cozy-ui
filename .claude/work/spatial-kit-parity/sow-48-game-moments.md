# SOW 48: `game-moments`: the moment layer page and the scrubbed combo

_Plan: ./plan.md · Stream D (./stream-D.md) · Depends on: SOW 40, 42-47 · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
The 2D page is an overview of the moment pieces on one timeline (`moments-combo.tsx`, `moment-stage.tsx`). Its twin page documents `SpatialMomentLayer` and plays the same combo (two cut-ins, a combo counter, a skill charge, a flash, a victory banner) from one `SpatialClock`, scrubbable with a slider and Play.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/components/spatial-game-moments.tsx` | `SpatialGameMoments({ time, children, distance, scale, material })`: a `SpatialMomentLayer` inside a `SpatialClock` (both from SOW 40); ends with the one export statement |
| create | `src/docs/entries/spatial-game-moments.ts` (order 80), `src/docs/examples/spatial-game-moments-demo.tsx` (read `src/docs/examples/moments-combo.tsx` and carry its timeline with the twins), `tests/spatial-game-moments.test.mjs` | |

## Acceptance checks
- [ ] Test `# fail 0`; check-only collect; the page in four views (`tools/shoot.cjs`); the slider at 0, mid and end shows the pieces the 2D page shows at those times. Negative: break the clock wiring (`time` ignored): the test's wiring assertion fails.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
