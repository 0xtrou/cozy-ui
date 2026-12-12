# SOW 14: the reward chip and `reward-state.ts` (foundation of the reward pieces)

_Plan: ./plan.md · Stream A (./stream-A.md) · Depends on: SOW 13 (price tag), SOW 03 (economy-state) · Parallel-safe: no (stream order)_
_Status: todo · SPECIFIED FROM READING THE CODE, NOT RUN: the architect did not run this SOW's code. The end-of-milestone review and the one fix pass catch what slips._

## Goal
The 2D `reward-chip` page of the Game kit drawn in depth, through the one input model and the DOM mirror: every prop of the 2D component carried under the same name, the rule's numbers read (never retyped), Liquid Glass as the glass rules say.

## Read first (the source)
- 2D component: `src/components/ui/reward-core.tsx (82 lines)`; its props type and its pure helpers (copy the pure ones into the state module; a test slices the 2D source as `tests/spatial-economy.test.mjs` does).
- Rules: `src/styles/components.css` .cz-rwd*  components.css 2347-2354; Liquid Glass: glass.css: 3 rules (`grep -n 'cz-rwd' src/styles/glass.css`). Read EVERY rule whose selector starts with the class, plain and `[data-*]` states, and the `@media (prefers-reduced-motion)` block.
- Pattern to copy: spatial-badge.tsx + price-tag.tsx (a part, not a page). Recipe: `src/spatial/PLAYBOOK.md` (all of it) and the batch-1 exemplar, SOW 04 to 09 (`currency-bar-state.ts`, its test, `currency-bar-parts.tsx`, `spatial-currency-bar.tsx`, `spatial-currency-bar-demo.tsx`, `proofs-economy.mjs`).

## What it assembles
SpatialSurface pill, SpatialIcon / SpatialImage, SpatialText.
Create `src/spatial/reward-state.ts` (copy of the PURE part of `reward-core.tsx`: `isCurrencyReward`, `isItemReward`, `isRewardValue` minus the React check, `rewardLabel`; plus the rule's lengths of `.cz-rwd` in em; a parity test slices the 2D functions as `tests/spatial-economy.test.mjs` does), `src/spatial/reward-chip.tsx` exporting `SpatialRewardChip({ reward, currencies, layout: 'inline' | 'stack', at, material })` (a part like `SpatialPriceTag`: stands at `at` on the face it is on, `useRewardChipSize` tells a board its size), and `tests/spatial-reward-chip.test.mjs`. Layout `inline`: icon then `<b>amount</b> name`; `stack`: icon over a short amount (`+12.5K`, `×3`); the letter fallback when there is no icon. Owned by stream A; stream B's quest-log and achievements use it LATE in their stream (SOW 31, 32) and start only after SOW 14 is merged.

## Files
| create | `src/spatial/reward-state.ts`, `src/spatial/reward-chip.tsx`, `tests/spatial-reward-chip.test.mjs` | see What it assembles |

## Steps
1. State module: for each rule line read, a constant in the rule's own words (`const X = "..."`) and the arithmetic (lengths in em resolved against the rule's font size, as `CURRENCY_FONT`/`layoutChip` do). Dependency-free.
2. Test of the state module first: `plastic.declares(selector, "decl: value")` for every constant (use `declares`, never `declaration(..., "animation")`: the reduced-motion rules end with `animation: none`); parity of copied 2D functions; the layout cases; then run it.
3. Component: `SpatialSurface` for each face (`relief`, `finish`, `tone`, `border`, `band`, `depth`, `wall`, `paint`), `SpatialText` (`variant` a role or a `{size, weight, lineHeight}` from the state module), `SpatialIcon`/`SpatialImage`, `At`-style children inside the surface (the frame is the surface's), every list a `SpatialList` in a `SpatialScroller`, every control `useSpatialControl` (`id`, `label`, role) inside the `useSpatialGroup` the 2D role asks for, animations via `useKitAnimation(rule string)` + `useSpatialPose`/`useSpatialLoop`, motion tokens via `useSpatialTween`.
4. Page: entry and demo; the demo's status line carries the text the proofs read.
5. Proofs : `press(page, { label }, { nth })` finds a control by the `label` prop of its component: give each pressable component a stable `label` prop that is NOT forwarded to a child with the same prop; a nested pressable matches the parent's label too (use `nth`).
6. Check-only collect (worktree protocol), full suite, `npx tsc -b`, `spatial-collect --check`.

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-reward-chip.test.mjs`: `# fail 0`, `# tests` as many as the file has (report it).
- [ ] `npx tsc -b` prints nothing; full suite with check-only collect: `# fail 0`; `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` exits 0 after collect.
- [ ] Visual: `node tools/shoot.cjs <your server>/cozy-ui/docs/components/spatial-reward-chip /tmp/x.png <1280|390> [--glass]` prints `no page errors` for the four views; read each image: the piece matches the 2D page at the same state (open `/cozy-ui/docs/components/reward-chip` beside it).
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
