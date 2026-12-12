# SOW 35: `SpatialSkillTree` (with pan and zoom: carried, owner's decision)

_Plan: ./plan.md · Stream C (./stream-C.md) · Depends on: none · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
The 2D `skill-tree` page of the Game kit drawn in depth, through the one input model and the DOM mirror: every prop of the 2D component carried under the same name, the rule's numbers read (never retyped), Liquid Glass as the glass rules say.

## Read first (the source)
- 2D component: `src/components/ui/skill-tree.tsx (853, the largest)`; its props type and its pure helpers (copy the pure ones into the state module; a test slices the 2D source as `tests/spatial-economy.test.mjs` does).
- Rules: `src/styles/components.css` .cz-skill* 1982-2129; Liquid Glass: glass 3. Read EVERY rule whose selector starts with the class, plain and `[data-*]` states, and the `@media (prefers-reduced-motion)` block.
- Pattern to copy: spatial-game-map.tsx (a stage with pins, edges painted from `map-path.ts`), spatial-scroller.tsx (pointer-drag of a window). Recipe: `src/spatial/PLAYBOOK.md` (all of it) and the batch-1 exemplar, SOW 04 to 09 (`currency-bar-state.ts`, its test, `currency-bar-parts.tsx`, `spatial-currency-bar.tsx`, `spatial-currency-bar-demo.tsx`, `proofs-economy.mjs`).

## What it assembles
node `SpatialSurface`s, edges (paint, `game-map-paint.ts` pattern), side panel, ranks / points bar; PAN: a `SpatialWindow` whose content is translated by pointer drag (the scroller's own drag code is the pattern); ZOOM: a scale about the pointer from the wheel (`onWheel` of SpatialSurface) and `+` `-` buttons; `skill-tree-state.ts` holds layout, rank rules, reachability (copy from the 2D file with a parity test) and the pan/zoom arithmetic (clamp, zoom about a point) with tests.
Split in 3 commits inside the SOW if needed; the SOW is the largest of the programme: its state module is the first deliverable, then the stage, then the panel. Pan/zoom arithmetic is the tricky part: write `panBy`, `zoomAbout(point, factor)`, `clampPan` in the state module and test them first.

## Files
| create | `src/spatial/skill-tree-state.ts` | the rule's words and arithmetic (dependency-free: imports only other state modules) |
| create | `src/spatial/skill-tree-paint.ts` (only if a painter is needed) | canvas painters, colours handed in |
| create | `src/spatial/components/spatial-skill-tree.tsx` | ends with `export { SpatialSkillTree };`; a component holds no colour literal, canvas, material or gradient (`tests/spatial-boundary.test.mjs`) and imports only React, three, fiber, `@/components/ui/*`, `../module`, `./spatial-*` |
| create | `src/docs/entries/spatial-skill-tree.ts` | `slug`, `title: "Spatial Skill Tree"`, `file`, `section: "Game kit"`, `order: 32`, `short`, `card { what, props }`, `dependencies`, `description` (under 100 words), `examples`, `usage`, `props` (every prop), `notes` (what is carried and what is not) |
| create | `src/docs/examples/spatial-skill-tree-demo.tsx` | on `SpatialDemoFrame` + `CozyConsole`, framed as PLAYBOOK section 11 (`lookAtWall` for loose pieces, `fitStage` for a board) |
| create | `tests/spatial-skill-tree.test.mjs` | the rule held to the stylesheet with `plastic.declares` / `glass.declares` (every length, colour word, animation and drop the state module keeps), the arithmetic, the 2D pure helpers by sliced source, the component's wiring (mirror role, no colour literal), one negative test |
| create | `scripts/spatial-pointer/proofs-progress-skill-tree.mjs` | the pointer proofs (node press, drag-pan, wheel zoom, zoom buttons, keys, reset); the entry loads `proofs-*.mjs` by glob; names unique |

## Steps
1. State module: for each rule line read, a constant in the rule's own words (`const X = "..."`) and the arithmetic (lengths in em resolved against the rule's font size, as `CURRENCY_FONT`/`layoutChip` do). Dependency-free.
2. Test of the state module first: `plastic.declares(selector, "decl: value")` for every constant (use `declares`, never `declaration(..., "animation")`: the reduced-motion rules end with `animation: none`); parity of copied 2D functions; the layout cases; then run it.
3. Component: `SpatialSurface` for each face (`relief`, `finish`, `tone`, `border`, `band`, `depth`, `wall`, `paint`), `SpatialText` (`variant` a role or a `{size, weight, lineHeight}` from the state module), `SpatialIcon`/`SpatialImage`, `At`-style children inside the surface (the frame is the surface's), every list a `SpatialList` in a `SpatialScroller`, every control `useSpatialControl` (`id`, `label`, role) inside the `useSpatialGroup` the 2D role asks for, animations via `useKitAnimation(rule string)` + `useSpatialPose`/`useSpatialLoop`, motion tokens via `useSpatialTween`.
4. Page: entry and demo; the demo's status line carries the text the proofs read.
5. Proofs (node press, drag-pan, wheel zoom, zoom buttons, keys, reset): `press(page, { label }, { nth })` finds a control by the `label` prop of its component: give each pressable component a stable `label` prop that is NOT forwarded to a child with the same prop; a nested pressable matches the parent's label too (use `nth`).
6. Check-only collect (worktree protocol), full suite, `npx tsc -b`, `spatial-collect --check`.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-skill-tree.test.mjs`: `# fail 0`, `# tests` as many as the file has (report it).
- [ ] `npx tsc -b` prints nothing; full suite with check-only collect: `# fail 0`; `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` exits 0 after collect.
- [ ] Visual: `node tools/shoot.cjs <your server>/cozy-ui/docs/components/spatial-skill-tree /tmp/x.png <1280|390> [--glass]` prints `no page errors` for the four views; read each image: the piece matches the 2D page at the same state (open `/cozy-ui/docs/components/skill-tree` beside it).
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
