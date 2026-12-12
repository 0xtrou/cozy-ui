# SOW 40: the moment foundation: `moment-state.ts`, `useSpatialMoment`, `SpatialMomentLayer`, and the "Motion & video" section

_Plan: ./plan.md · Stream D (./stream-D.md) · Depends on: none · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
Eight twins draw pieces that are pure functions of a clock (`src/lib/moments.ts`: `cutInState`, `letterState`, `shakeAmount`, `shakeOffset`, `chargeState`, `counterScale`, `bumpScale`, `flashOpacity`) in a layer in front of the camera. This SOW makes that once. Owner: stream D only. It also adds the "Motion & video" section the 2D sidebar has.

## Read first
`src/lib/moments.ts` (all), `src/components/ui/moment-core.tsx` (`useMoment`, `useChangedAt`, `momentStyle`), `src/spatial/clock.tsx` (`SpatialClock`, `useSpatialTime`), `src/spatial/timing.ts` and `tests/spatial-timing.test.mjs` (a copy of a `src/lib` module held to its source: the pattern), `src/spatial/layer.tsx` (how a layer anchored to the view is placed: `placeSpatialLayerInView`, `SpatialSessionContext`), `src/docs/entries/spatial/sections.ts`.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/moment-state.ts` | a copy of `src/lib/moments.ts` (it imports `./timeline`: import `./timing` here); nothing added |
| create | `tests/spatial-moment-state.test.mjs` | like `tests/spatial-timing.test.mjs`: every function of the copy against `src/lib/moments.ts` over a table of times and options (import both: `moments.ts` is dependency-free), plus a negative |
| create | `src/spatial/moment.tsx` | `useSpatialMoment({ at, rest })` (t from `useSpatialTime`, reduced motion -> `at + rest`, `frame` true when a `SpatialClock` is present), `useSpatialChangedAt(value, { t, frame, given })` (copy of `useChangedAt`), and `SpatialMomentLayer({ children, distance, scale, material })`: a group that stands in front of the camera facing it (a plane `distance` m away, default what `SpatialLayer anchor="view"` uses, sized to the view at that distance; in a real XR session it is put down in the world when it mounts, as `layer.tsx` does) and gives its children a frame in design px of the view's width so `cqw`-style lengths (`--cz-moment-u`) are `width / 100` |
| modify | `src/docs/entries/spatial/sections.ts` | add `"Motion & video"` to `SPATIAL_SECTION_ORDER` after `"Navigation"` (the 2D order) |
| create | `tests/spatial-moment.test.mjs` | `useSpatialMoment`/`SpatialMomentLayer` wiring by source text (as `spatial-icon.test.mjs` does), the section list |

## Steps
1. `moment-state.ts` by copying the file; change only the import; test parity first.
2. `moment.tsx`: read `useSpatialTime` and `layer.tsx` and compose; keep it under 200 lines.
3. Add the section; run `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` (it reads `SPATIAL_SECTION_ORDER`).

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-moment-state.test.mjs tests/spatial-moment.test.mjs`: `# fail 0`. `npx tsc -b` prints nothing. Full suite with check-only collect `# fail 0`.
- [ ] Negative: change one constant of `moment-state.ts` (a duration in `cutInState`): the parity test names the function. Put it back.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
