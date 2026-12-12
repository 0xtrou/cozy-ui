# SOW 47: `SpatialSpeedLines` and `SpatialScreenFlash` (two pages, one SOW)

_Plan: ./plan.md · Stream D (./stream-D.md) · Depends on: SOW 40 · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
The 2D `speed-lines` page of the Game kit drawn in depth, through the one input model and the DOM mirror: every prop of the 2D component carried under the same name, the rule's numbers read (never retyped), Liquid Glass as the glass rules say.

## Read first (the source)
- 2D component: `src/components/ui/speed-lines.tsx (57), screen-flash.tsx (26), `flashOpacity``; its props type and its pure helpers (copy the pure ones into the state module; a test slices the 2D source as `tests/spatial-economy.test.mjs` does).
- Rules: `src/styles/components.css` .cz-speed-lines 336-337, .cz-flash 338-339; Liquid Glass: none. Read EVERY rule whose selector starts with the class, plain and `[data-*]` states, and the `@media (prefers-reduced-motion)` block.
- Pattern to copy: spatial-paint (`SpatialPaint`). Recipe: `src/spatial/PLAYBOOK.md` (all of it) and the batch-1 exemplar, SOW 04 to 09 (`currency-bar-state.ts`, its test, `currency-bar-parts.tsx`, `spatial-currency-bar.tsx`, `spatial-currency-bar-demo.tsx`, `proofs-economy.mjs`).

## What it assembles
speed lines: one painted plane of radial streaks, edge-faded, on the moment layer; flash: one plane whose opacity is `flashOpacity(t, at, {width, peak})`, peak capped as the 2D peak and halved in an immersive session (`useXR` / `SpatialSessionContext`: the plan's decision for screen-flash). `SpatialMomentLayer` (SOW 40) places it; its clock is `useSpatialMoment` (SOW 40): `t` from `<SpatialClock>` or the live clock, `at`, `scale`, reduced motion shows the settled state (`rest`). Pure arithmetic is `moment-state.ts` (copy of `src/lib/moments.ts`, parity-tested)..
Entries `spatial-speed-lines.ts` (87) and `spatial-screen-flash.ts` (88). The streak geometry is the 2D component's (read `speed-lines.tsx`).

## Files
| create | `src/spatial/speed-lines-state.ts` | the rule's words and arithmetic (dependency-free: imports only other state modules) |
| create | `src/spatial/speed-lines-paint.ts` (only if a painter is needed) | canvas painters, colours handed in |
| create | `src/spatial/components/spatial-speed-lines.tsx` | ends with `export { SpatialSpeedLines };`; a component holds no colour literal, canvas, material or gradient (`tests/spatial-boundary.test.mjs`) and imports only React, three, fiber, `@/components/ui/*`, `../module`, `./spatial-*` |
| create | `src/docs/entries/spatial-speed-lines.ts` | `slug`, `title: "Spatial Speed Lines"`, `file`, `section: "Game kit"`, `order: 87`, `short`, `card { what, props }`, `dependencies`, `description` (under 100 words), `examples`, `usage`, `props` (every prop), `notes` (what is carried and what is not) |
| create | `src/docs/examples/spatial-speed-lines-demo.tsx` | on `SpatialDemoFrame` + `CozyConsole`, framed as PLAYBOOK section 11 (`lookAtWall` for loose pieces, `fitStage` for a board) |
| create | `tests/spatial-speed-lines.test.mjs` | the rule held to the stylesheet with `plastic.declares` / `glass.declares` (every length, colour word, animation and drop the state module keeps), the arithmetic, the 2D pure helpers by sliced source, the component's wiring (mirror role, no colour literal), one negative test |
| create | `scripts/spatial-pointer/proofs-moments-speed-lines.mjs` | the pointer proofs (none: not interactive); the entry loads `proofs-*.mjs` by glob; names unique |

## Steps
1. State module: for each rule line read, a constant in the rule's own words (`const X = "..."`) and the arithmetic (lengths in em resolved against the rule's font size, as `CURRENCY_FONT`/`layoutChip` do). Dependency-free.
2. Test of the state module first: `plastic.declares(selector, "decl: value")` for every constant (use `declares`, never `declaration(..., "animation")`: the reduced-motion rules end with `animation: none`); parity of copied 2D functions; the layout cases; then run it.
3. Component: `SpatialSurface` for each face (`relief`, `finish`, `tone`, `border`, `band`, `depth`, `wall`, `paint`), `SpatialText` (`variant` a role or a `{size, weight, lineHeight}` from the state module), `SpatialIcon`/`SpatialImage`, `At`-style children inside the surface (the frame is the surface's), every list a `SpatialList` in a `SpatialScroller`, every control `useSpatialControl` (`id`, `label`, role) inside the `useSpatialGroup` the 2D role asks for, animations via `useKitAnimation(rule string)` + `useSpatialPose`/`useSpatialLoop`, motion tokens via `useSpatialTween`.
4. Page: entry and demo; the demo's status line carries the text the proofs read.
5. Proofs : `press(page, { label }, { nth })` finds a control by the `label` prop of its component: give each pressable component a stable `label` prop that is NOT forwarded to a child with the same prop; a nested pressable matches the parent's label too (use `nth`).
6. Check-only collect (worktree protocol), full suite, `npx tsc -b`, `spatial-collect --check`.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-speed-lines.test.mjs`: `# fail 0`, `# tests` as many as the file has (report it).
- [ ] `npx tsc -b` prints nothing; full suite with check-only collect: `# fail 0`; `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` exits 0 after collect.
- [ ] Visual: `node tools/shoot.cjs <your server>/cozy-ui/docs/components/spatial-speed-lines /tmp/x.png <1280|390> [--glass]` prints `no page errors` for the four views; read each image: the piece matches the 2D page at the same state (open `/cozy-ui/docs/components/speed-lines` beside it).
- [ ] `node tools/dom.cjs <url>`: the mirror shows the 2D roles and names.
- [ ] Negative (state module): change one number of the rule in the state module by one unit; the test names the declaration. Put it back.
- [ ] Negative (proof): break the handler of one control (`onPress: () => undefined`); its proof prints `FAIL`. Put it back.

## Do not touch
Any file not in the table; generated files; another stream's files; `input.tsx`, `mirror-state.ts` (SOW 11), `text-style.ts`, `icon.tsx`.

## Commit
Leave uncommitted.

## Amendments
_none_

**Worktree protocol.** Your stream has one worktree of the base commit: `git worktree add ../cozy-ui-<stream> --detach <base>` and `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-<stream>/node_modules`; the SOWs of the stream run in it in the order of its stream file. Touch only the files the SOW lists. Never keep or edit a generated file (`src/spatial/index.ts` component block, `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`): run `pnpm -s spatial:collect` to check, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. Dev server: copy `tools/vite.sow.config.ts` of the parity folder to your worktree root, run it on your stream's port (A 4191, B 4192, C 4193, D 4194); pointer proofs with `SPATIAL_POINTER_PORT` (A 4195, B 4196, C 4197, D 4198) or `SPATIAL_POINTER_URL`. Leave your files uncommitted; report `git status --short` and each check's output.
