# SOW 49: `cozy-frame`: a docs page over `SpatialClock`

_Plan: ./plan.md · Stream D (./stream-D.md) · Depends on: SOW 40 · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
`CozyFrame` sets a clock for video renders; its twin already exists (`SpatialClock`, `useSpatialTime`, PLAYBOOK section 15). The slug needs a page: a docs entry whose component file re-exports it, with a demo that scrubs a piece with a slider.

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `src/spatial/components/spatial-cozy-frame.tsx` | `import { SpatialClock } from "../clock"; const SpatialCozyFrame = SpatialClock; export { SpatialCozyFrame };` (collect reads the one `export { ... }` and the entry's `title` must be `Spatial Cozy Frame`) |
| create | `src/docs/entries/spatial-cozy-frame.ts` | section `"Motion & video"`, order 20, props `time`, `children`; notes: a CozyFrame outside the canvas cannot drive a piece inside it (React context does not cross `<Canvas>`), give `t` or wrap in `SpatialClock`; what `useSpatialTime` does under reduced motion |
| create | `src/docs/examples/spatial-cozy-frame-demo.tsx` | a `SpatialTree` (or the moment pieces of SOW 42-47) under `<SpatialClock time={t}>`, `t` from a DOM slider in `controls` of `SpatialDemoFrame` |
| create | `tests/spatial-cozy-frame.test.mjs` | the file re-exports `SpatialClock` and ends with the one export statement; the entry's section is `Motion & video` |

## Acceptance checks
- [ ] The test: `# fail 0`; check-only collect; `spatial-collect --check` exits 0; `node tools/shoot.cjs .../docs/components/spatial-cozy-frame /tmp/x.png 1280` prints `no page errors`. Negative: rename the export in the component file: collect prints `its title ... does not name the component it exports`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
