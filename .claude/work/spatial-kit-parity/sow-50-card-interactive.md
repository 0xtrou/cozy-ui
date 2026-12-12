# SOW 50: the interactive card: `SpatialPanel` takes `interactive` (`.cz-card--interactive`)

_Plan: ./plan.md · Stream D (./stream-D.md) · Depends on: none (it OWNS `spatial-panel.tsx` and its test) · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
The 2D card page has `card-interactive.tsx`: a card that rises on hover and sinks when pressed (components.css 255-267). `SpatialPanel` is the card twin and carries neither. Adds `interactive` and `onPress`.

## Read first
`src/styles/components.css` 236-269 (every `.cz-card` and `.cz-card--interactive` rule), `src/docs/examples/card-interactive.tsx`, `src/spatial/components/spatial-panel.tsx` and `tests/spatial-panel.test.mjs` (if it does not exist, the panel is tested in `tests/spatial-layout.test.mjs`: `grep -ln SpatialPanel tests`), `spatial-button.tsx` (the lift states).

## Files
modify `src/spatial/components/spatial-panel.tsx` (prop `interactive?: boolean`, `onPress?: () => void`; with it the panel is built on `useSpatialControl` with `role: "button"` and its surface takes the control's `state` and `pointerHandlers`; hover and active translate/drop read from the rule with `cssPx` and held by `plastic.declares` in the test), `src/docs/entries/spatial-panel.ts` (props rows and a note), `src/docs/examples/spatial-panel-demo.tsx` (add one interactive card), `tests/spatial-panel-interactive.test.mjs` (new: the rule's hover and active lines, the wiring).

## Steps
1. Read the hover (`translate`, `box-shadow`) and active (`translate: 0 3px`, `transition-duration`) words; put them in a new `panel-interactive-state.ts` (a module of your own: do not grow `layout.ts`).
2. In the component, when `interactive`, register a control (`useSpatialControl({ id, label: title, onPress })`) and map `state.phase` to the surface's `depth` as `buff-bar-parts.tsx` / `AddButton` do (rest, hover, pressed).
3. Test, entry, demo.

## Acceptance checks
- [ ] The new test and the panel's existing tests: `# fail 0`; `npx tsc -b` empty; check-only collect; a pointer proof `panel-interactive` in `scripts/spatial-pointer/proofs-moments-panel.mjs` (a press on the interactive card in the demo sets the demo's status). Negative: `onPress: () => undefined`: the proof fails.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
