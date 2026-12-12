# Haiku D: moments and motion (display text, speed lines, flash, cut-in, skill charge, victory banner, scoreboard, combo counter, cozy-frame, game moments) and the game map's missing controls

**Read the common rules (sections 0 to 5, at the foot of this file) BEFORE task 1: they hold the setup commands, the way every twin is built, the gate script, the waiting convention and the report format. Everything below the title is yours; nothing here depends on any other document, though each task names the SOW file under `.claude/work/spatial-kit-parity/` whose code you copy or read.**

Worktree `/home/user/cozy-ui-D`, dev server 4194, pointer proofs `SPATIAL_POINTER_PORT=4198`. Letter X = D, N = 3.

You OWN: `src/docs/entries/spatial/sections.ts` (the one place the section list lives), `src/spatial/components/spatial-game-map.tsx`, `src/spatial/game-map-state.ts`, `src/spatial/game-map-paint.ts`, `src/docs/examples/spatial-game-map-demo.tsx`, `src/docs/entries/spatial-game-map.ts`, `tests/spatial-game-map*.test.mjs`, and everything NEW you create for the moments (`moment-state.ts`, `moment.tsx`, `display-text-state.ts`, `speed-lines-*`, `cut-in-state.ts`, `charge-state.ts`, `confetti-state.ts`, `scoreboard-state.ts`, and each piece's component, entry, demo and test). Your proof modules: `scripts/spatial-pointer/proofs-moments.mjs`, `proofs-map-view.mjs`.
Already in BASE (read, do not redo): the mirror foundation, `price-tag.tsx`, `use-now.ts`, `ring-paint.ts`, `economy-state.ts`, `game-time.ts`, the hardened harness, the proofs glob entry. You edit no other existing file. No stream waits for you; you wait for none.
`src/spatial/clock.tsx` (`SpatialClock`, `useSpatialTime`), `src/spatial/timing.ts` and `tests/spatial-timing.test.mjs` (a copy of a `src/lib` module held to its source: THE pattern for `moment-state.ts`), `src/spatial/layer.tsx` (how a layer anchored to the view is placed: `placeSpatialLayerInView`, `SpatialSessionContext`) exist already: read, never edit.

Every moment piece (D2 to D9) is a pure function of a clock: `src/lib/moments.ts` (`cutInState`, `letterState`, `shakeAmount`, `shakeOffset`, `chargeState`, `counterScale`, `bumpScale`, `flashOpacity`) is copied once into `moment-state.ts` (D1) and parity-tested. Moments are NOT interactive (no pointer proof), except D10 and the map. Their checks: the test, the four views, and for each piece the picture at TWO clock values (`t` at the start and at the middle of its animation, via the demo's slider) read against the 2D page at the same time.

---

## D1. The moment foundation (SOW 40, NEW)

- Goal: eight twins draw pieces that are pure functions of a clock, in a layer in front of the camera. Make that once. Also adds the "Motion & video" section the 2D sidebar has.
- Read: `src/lib/moments.ts` (all), `src/components/ui/moment-core.tsx` (`useMoment`, `useChangedAt`, `momentStyle`), `clock.tsx`, `timing.ts`, `layer.tsx`.
- Create: `src/spatial/moment-state.ts` (a copy of `src/lib/moments.ts`; it imports `./timeline` there, import `./timing` here; nothing added), `tests/spatial-moment-state.test.mjs` (like `tests/spatial-timing.test.mjs`: every function against `src/lib/moments.ts` over a table of times and options, plus a negative), `src/spatial/moment.tsx`: `useSpatialMoment({ at, rest })` (t from `useSpatialTime`; reduced motion gives `at + rest`; `frame` true when a `SpatialClock` is present), `useSpatialChangedAt(value, { t, frame, given })` (copy of `useChangedAt`), and `SpatialMomentLayer({ children, distance, scale, material })`: a group standing in front of the camera facing it (a plane `distance` m away, default what `SpatialLayer anchor="view"` uses, sized to the view at that distance; in a real XR session put down in the world when it mounts, as `layer.tsx` does), giving its children a frame in design px of the view's width so `cqw`-style lengths (`--cz-moment-u`) are `width / 100`. Under 200 lines. `tests/spatial-moment.test.mjs`: the wiring by source text (as `spatial-icon.test.mjs` does) and the section list.
- Modify `src/docs/entries/spatial/sections.ts`: add `"Motion & video"` to `SPATIAL_SECTION_ORDER` after `"Navigation"`.
- Prove: both tests green; gate script (collect reads `SPATIAL_SECTION_ORDER`). Negative: change one duration constant in `moment-state.ts` and the parity test names the function; restore.

## D2. Display text (SOW 41, NEW)

- 2D: `src/components/ui/display-text.tsx` (36 lines); CSS `.cz-display*` components.css 300-324, no glass rule.
- Build `SpatialDisplayText`: `SpatialText` with `variant={{ size, weight: 900, lineHeight: 0.95 }}`, `stroke` = the rule's `-webkit-text-stroke` and `shadow` = its `text-shadow`, both resolved from em to px in `display-text-state.ts` (`max(3px, 0.075em)` and `0 0.07em 0 var(--edge)`: `cssPx` reads no em, so the state module writes the px words from the size). `--face` is `light-dark(var(--cz-surface), var(--cz-text))` (the reader supports `light-dark` through `withScheme`). `hero` is `clamp(4rem, 12vw, 10rem)`: carry it as `min(10rem, max(4rem, width * 0.12))` of the board's width and say so. `letter-spacing: 0.01em` and any `paint-order` beyond stroke-then-fill are not carried: say so in the notes. Static, not interactive.
- API: every prop of 2D `DisplayTextProps`, same names. Create: state, `spatial-display-text.tsx`, entry (`section: "Motion & video"`, order 10) + demo, test.

## D3. Speed lines and screen flash (SOW 47, NEW)

- 2D: `speed-lines.tsx` (57), `screen-flash.tsx` (26), `flashOpacity` in `moments.ts`; CSS `.cz-speed-lines` 336-337, `.cz-flash` 338-339.
- Speed lines: one painted plane (`SpatialPaint`) of radial streaks, edge-faded, on the moment layer (`speed-lines-paint.ts`; the streak geometry is the 2D component's: read it). Flash: one plane whose opacity is `flashOpacity(t, at, { width, peak })`, peak as the 2D peak and HALVED in an immersive session (`SpatialSessionContext`; the plan's decision for screen-flash: say it in the notes). Both on `SpatialMomentLayer` (D1) with `useSpatialMoment`.
- API: `SpatialSpeedLines`, `SpatialScreenFlash`, every prop of the 2D ones. Create: state/paint modules, two components, entries `spatial-speed-lines.ts` (order 87) and `spatial-screen-flash.ts` (order 88), two demos, two tests.

## D4. Cut-in (SOW 42, NEW)

- 2D: `cut-in.tsx` (94) and `cutInState` in `moments.ts`; CSS `.cz-cutin*` 374-397, no glass rule.
- A banner board sliding in and out (`cutInState(t, timing, side)`), `SpatialBadge`s, the display text (D2) as the title, on the moment layer. Props as the 2D: `at`, `hold`, `slideIn`, `slideOut`, `side`, `tone`, `title`, badges. Under a clock it is a pure function of `t`.
- Create: `cut-in-state.ts` (rule words), `spatial-cut-in.tsx`, entry (order 81) + demo, test.

## D5. Skill charge (SOW 43, NEW)

- 2D: `skill-charge.tsx` (100), `chargeState`, `shakeAmount`, `shakeOffset`; CSS `.cz-charge*` 432-442.
- Radial wash (`radial-gradient` read by `cssGradient` / `paintGradient`), the speed lines of D3, `SpatialProgress`, the name block, shake via `shakeOffset`; the portrait slot is a plain image (you do not need B's portrait). On the moment layer.
- Create: `charge-state.ts`, `spatial-skill-charge.tsx`, entry (order 82) + demo, test.

## D6. Victory banner (SOW 44, NEW)

- 2D: `victory-banner.tsx` (141), `letterState`, `src/lib/particles.ts`; CSS `.cz-banner*` 452-458, `.cz-confetti*` 446-448.
- Letters rising, popping and bobbing (`letterState`) in display text; a confetti burst drawn from the clock (copy the PURE part of `particles.ts` to `confetti-state.ts` with a parity test); a slot for a card under the letters. Confetti: one canvas texture per burst re-painted at 30 fps is acceptable (say which you chose in the notes).
- Create: `confetti-state.ts`, `spatial-victory-banner.tsx`, entry (order 83) + demo, test.

## D7. Scoreboard and combo counter (SOW 45, NEW)

- 2D: `scoreboard.tsx` (62), `combo-counter.tsx` (61), `bumpScale`, `counterScale`; CSS `.cz-scoreboard*` 405-428, `.cz-combo*` 400-402.
- A card face (the `.cz-card` box-shadow stack is the rule's: read it with `cssShadows`), two scores that bump (`bumpScale(t, changedAt)`), the combo badge with `counterScale`. Both also usable as world pieces (`position` / `box`).
- Create: `scoreboard-state.ts`, `spatial-scoreboard.tsx` (entry order 85), `spatial-combo-counter.tsx` (entry order 84); two demos, two tests.

## D8. Cozy frame (SOW 49, NEW)

- `CozyFrame` sets a clock for video renders; its twin already exists (`SpatialClock`, `useSpatialTime`, PLAYBOOK section 15). Needed: the page.
- Create `src/spatial/components/spatial-cozy-frame.tsx` containing exactly `import { SpatialClock } from "../clock"; const SpatialCozyFrame = SpatialClock; export { SpatialCozyFrame };` (collect reads the one `export { ... }`; the entry `title` must be `Spatial Cozy Frame`); entry `spatial-cozy-frame.ts` (section `"Motion & video"`, order 20, props `time`, `children`; notes: a CozyFrame outside the canvas cannot drive a piece inside it, React context does not cross `<Canvas>`, so give `t` or wrap in `SpatialClock`; what `useSpatialTime` does under reduced motion); demo `spatial-cozy-frame-demo.tsx` (a moment piece from D4 to D7 under `<SpatialClock time={t}>`, `t` from a DOM slider in `controls` of `SpatialDemoFrame`); `tests/spatial-cozy-frame.test.mjs` (the file re-exports `SpatialClock`, ends with the one export statement, the entry's section is `Motion & video`).
- Prove: test + gate + `spatial-collect --check` exits 0; the page shot (`no page errors`). Negative: rename the export: collect prints `its title ... does not name the component it exports`; restore.
- Proof `cozy-frame-scrub` (`proofs-moments.mjs`): drag or set the demo's slider; the picture's status line changes.

## D9. Game moments (SOW 48, NEW; after D1 to D8)

- The 2D page is an overview of the moment pieces on one timeline (`moments-combo.tsx`, `moment-stage.tsx`). Build `src/spatial/components/spatial-game-moments.tsx`: `SpatialGameMoments({ time, children, distance, scale, material })`, a `SpatialMomentLayer` inside a `SpatialClock`, ends with the one export statement; entry `spatial-game-moments.ts` (order 80); demo `spatial-game-moments-demo.tsx` that plays the same combo as `src/docs/examples/moments-combo.tsx` (two cut-ins, a combo counter, a skill charge, a flash, a victory banner) from one `SpatialClock`, scrubbable with a slider and Play; test (wiring by source text).
- Prove: test, gate; the slider at 0, middle and end shows the pieces the 2D page shows at those times (read the images); proof `game-moments-play` (press Play: the status line shows the time advancing). Negative: ignore `time` in the component: the wiring test fails.

## D10. Game map: the controls the 2D map has (HANDOFF "Known gaps"; read `src/components/ui/game-map.tsx`, `GameMapProps` at line 391, and the `.cz-map__*` rules in components.css 1395-1540 and in glass.css)

The spatial map today draws the board, regions, routes, pins, bubbles, the player, the waypoint and the place sheet. It lacks, and you add, in this order, each with its own tests and proofs (module `proofs-map-view.mjs`; the old `proofs-map.mjs` must keep passing):

1. The view. New props with the 2D names and meaning: `view`, `defaultView`, `onViewChange` (`MapView = { x, y, zoom }`), `minZoom`, `maxZoom`, `focusZoom`, `followPlayer`. The board becomes a window onto the map; the default view is the fill zoom, so the pages look as they do today. Put the pure arithmetic (fill zoom, clamp, zoom about a point, fly-to) in `game-map-state.ts`: COPY it from the 2D file with a parity test that slices the 2D source.
2. The controls (`.cz-map__controls`): zoom in, zoom out and "find me" (locate) buttons; `controls` prop default true; keys `+` / `-`. Proofs `map-zoom-in`, `map-zoom-out`, `map-locate` (the status line shows the zoom and view centre; locate centres on the player).
3. The search field (`.cz-map__search`, `search` prop: true or a placeholder): a text field built on `SpatialInput`, results list, choosing one selects the pin and flies to it; the clear button. Proof `map-search` (type with `page.keyboard` into the mirror's textbox, press a result).
4. The legend chips (`.cz-map__chips`, props `legend`, `hiddenKinds`, `defaultHiddenKinds`, `onHiddenKindsChange`): a chip per kind, pressed state `aria-pressed`, struck through when hidden; hidden kinds' pins leave the board. Proof `map-legend-toggle`.
5. Marker actions: prop `markerActions(marker)` renders its buttons in the place sheet; also `renderDetails`. A cluster press now zooms into the cluster (`onClusterActivate` stays, as the 2D calls both). Proofs `map-marker-action`, `map-cluster-zoom`.
6. Pan and wheel zoom (LAST): drag on the board pans the view, the wheel zooms about the pointer, with navigation held while dragging (the scrollbar thumb and `proofs-scroller.mjs` show the pattern: the camera does not orbit); also `gestures`, `scale` as 2D. Proofs `map-drag-pan` (a real-mouse drag changes the view; the camera did not move) and `map-wheel-zoom`. If after 3 honest attempts this does not pass, keep items 1 to 5, mark item 6 PARTIAL in your report with the failing output.
7. Check the labels and bubbles (HANDOFF: judged at one board size only): shoot `spatial-game-map` at `width` 1.44 (default) and at about 2.2 (add a second demo example or read it with a temporary prop; do not keep temporary code), plastic and glass, zoomed in and out; report faults. LEFT on purpose (do not change): the place sheet's width (384 design px against the 2D rule's 560): it follows the board's size, which is the owner's decision; say so in the entry notes (already there) and keep it.
- Update `src/docs/entries/spatial-game-map.ts` (props rows for every new prop; remove the notes that say the map "has no view to zoom yet") and `spatial-game-map-demo.tsx` (the 2D demo's search, legend, controls, one marker action).

---

## Wrap-up for D

Full `SPATIAL_POINTER_PORT=4198 pnpm spatial:pointer` once (all PASS), gate script, never-installed check. Pages Opus must look at: every new page, plus `spatial-game-map`.

---

## 0. What this is, and what you must not do

You are one of four Haiku agents (streams A, B, C, D) finishing the Cozy Spatial kit on branch `feat/enhancement` of `/home/user/cozy-ui`. The owner wants every component of the kit to work in 2D, 3D, VR and AR, in ONE pull request. The four streams run AT THE SAME TIME, each in its own worktree, each owning different files. The overview is `.claude/work/spatial-kit-parity/plan-final.md`; this file is your whole brief.

Rules that never bend:
- NEVER commit, push, stash, rebase, or touch `main`. Leave every change uncommitted. Opus integrates.
- NEVER keep a generated file: `registry.json`, `public/r/*`, the component block of `src/spatial/index.ts`, `README.md`, `packages/cozy-ui/README.md`. You run `pnpm -s spatial:collect` only to check, then revert them (gate script below).
- NEVER call session tools (no create_session, send_message, triggers, Artifact, SubagentHandback). Your only output is your final text report.
- NEVER invent a design value. Every number, colour, shadow, radius, duration comes from the 2D rule in `src/styles/components.css` / `src/styles/glass.css` / `src/tokens/tokens.json`, read by the state module and held by a test with `plastic.declares(...)` / `glass.declares(...)` (see `src/spatial/PLAYBOOK.md` section 1 and `tests/kit-css.mjs`). No `drei`. Text is a canvas texture (`SpatialText`).
- A component file writes no colour literal, gradient, shape, material or canvas (`tests/spatial-boundary.test.mjs`); arithmetic and the rule's words go in a dependency-free `<name>-state.ts` (tests run with NO `node_modules`, so a `tests/*.test.mjs` imports only `node:*`, the state module and `tests/kit-css.mjs`).
- Touch ONLY the files your tasks list. A file is owned by one stream; if you need a change in a file another stream owns, do not edit it: write the change as a patch in `/tmp/cozy-parity/<stream>-<topic>.patch` and name it in your report.
- Never edit `HANDOFF.md`, `.claude/work/**` (except reading), `src/spatial/PLAYBOOK.md`, `package.json`, `scripts/spatial-pointer/harness.mjs`, `scripts/spatial-pointer-proof.mjs`.
- No new dependency. Never run `playwright install`. Never write a file in the repository root except `vite.sow.config.ts` (never commit it; delete at the end). Scratch goes in `/tmp`.
- Never add `__dbg`, `window.*` hooks or `console.log` to `src/`.
- If a check fails and you cannot fix it in about 3 attempts, STOP that task, revert only what that task changed, write what failed (command + first error line) in your report, and go on to the next task. Never fake a proof, never weaken a test to pass, never delete a failing proof.

## 1. Setup (once)

`BASE` is the commit Opus gives you in your prompt (it already holds "Step 0" of plan-final.md: the hardened harness, the proofs glob entry, the mirror foundation, the price tag, `useSpatialNow` and the ring painter). Replace `X` by your letter and `N` by 0 (A), 1 (B), 2 (C), 3 (D):

```
git -C /home/user/cozy-ui worktree add /home/user/cozy-ui-D --detach BASE
ln -s /home/user/cozy-ui/node_modules /home/user/cozy-ui-D/node_modules
cd /home/user/cozy-ui-D
cp .claude/work/spatial-kit-parity/tools/vite.sow.config.ts ./vite.sow.config.ts      # never commit
mkdir -p /tmp/cozy-parity
```
Work ONLY inside `/home/user/cozy-ui-D`. Ports: dev server `4191+N`, pointer proofs `SPATIAL_POINTER_PORT=4195+N`.

```
# dev server (leave it running in the background while you work; stop only the one you started, by its pid)
VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port 4194 --strictPort &
# shoot.cjs also takes --click "label" (presses a mirror node first, repeatable; use it to open a board or move a clock) and --wait <ms>
# pictures: four views per page (1280 and 390 px, plastic and --glass); prints "no page errors" when clean; then READ each image
T=.claude/work/spatial-kit-parity/tools
node $T/shoot.cjs http://localhost:4194/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-1280.png 1280
node $T/shoot.cjs http://localhost:4194/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-390g.png 390 --glass
# the 2D page to compare: .../docs/components/<slug> (or .../docs/game/<slug> if that is where the sidebar puts it)
# the DOM mirror of a page (roles, names, states): must show the 2D roles and names
node $T/dom.cjs http://localhost:4194/cozy-ui/docs/components/spatial-<slug>
# pointer proofs (real mouse through the raycaster; starts its own server on the proof port)
SPATIAL_POINTER_ONLY=<proof-name>,<proof-name> SPATIAL_POINTER_PORT=4198 pnpm spatial:pointer    # leave ONLY= off to run all
```
If a docs page 404s, find its real path from `src/docs/content.ts` (`COMPONENT_SECTIONS`, `GAME_SECTIONS`).

## 2. How every new twin is built (read once; every NEW task below follows it)

1. Read `src/spatial/PLAYBOOK.md` fully (sections 1, 2, 3, 4, 6, 8, 10, 11, 12 matter most) and the task's SOW file (`.claude/work/spatial-kit-parity/sow-NN-*.md`): for tasks marked FINAL the SOW holds complete, already-run code to copy VERBATIM (files may also exist under `ref/` and `ref2/` there); for tasks marked NEW it holds the 2D file, the CSS ranges and the files to create, and the rest is written from reading the code (expect to fix small things: that is why you run every check).
2. Read the 2D component `src/components/ui/<name>.tsx` (props type, pure helpers, keyboard handling) and EVERY rule of its class in `src/styles/components.css` (and `glass.css`), plain, `[data-*]` states and the `@media (prefers-reduced-motion)` block. Line ranges below are from the plan; confirm with `grep -n '\.cz-<class>' src/styles/components.css src/styles/glass.css`.
3. A twin is FOUR files and a collect: `src/spatial/<name>-state.ts` (rule words + arithmetic, dependency-free, plus copies of the 2D pure helpers), `src/spatial/components/spatial-<name>.tsx` (ends with ONE `export { SpatialName };`; props = every prop of the 2D `<Name>Props`, SAME NAMES, plus `id`, `label`, `material`, `position`, `rotation`, `scale`, `box`, `lift` as the twins do), `src/docs/entries/spatial-<name>.ts` (`slug`, `title: "Spatial Name"` which must name the exported component, `file`, `section`, `order`, `short`, `card {what, props}`, `dependencies`, `description` under 100 words, `examples`, `usage`, `props` rows for every prop, `notes` saying what is carried and what is not) and `src/docs/examples/spatial-<name>-demo.tsx` (on `SpatialDemoFrame`, framed as PLAYBOOK section 11; its status line carries the text the proofs read), plus `tests/spatial-<name>.test.mjs` (every constant held to the stylesheet with `plastic.declares` and `glass.declares`; the arithmetic; the 2D pure helpers by sliced source; the component's wiring by source text; ONE negative test that fails if a constant is changed). Parts that are not pages (a chip, a tag) are `src/spatial/<name>.tsx` + state + test only.
4. Build order inside a task: state module -> its test (run it, green) -> component -> entry + demo -> `pnpm -s spatial:collect` + gates (below) -> shoot the four views and read them against the 2D page -> `dom.cjs` -> the pointer proof.
5. Every list is a `SpatialList` in a `SpatialScroller`. Every control is `useSpatialControl({ id, label, ... })` (role, name and state as the 2D element has them) inside the `useSpatialGroup(id, label, role)` the 2D role asks for (`SpatialGroupContext.Provider`); non-controls the 2D role names (status, timer, img, listitem) are `useSpatialNote`. `press(page, { label }, { nth })` in a proof finds a control by the `label` prop of its component: give each pressable a stable `label` that is NOT forwarded to a child with the same prop.
6. Pointer proof = an entry `{ name, page: "spatial-<slug>", async run({ page }) { ... return "evidence" } }` in YOUR proof module under `scripts/spatial-pointer/proofs-*.mjs` (the entry script loads every `proofs-*.mjs` by glob; names unique; copy the shape of `proofs-select.mjs`, `proofs-economy.mjs`). It presses with `press(page, {label})`, reads `status(page)` (the demo's status line), `mirrorNode(...)`, and `check(cond, message)`. It must prove the control changed the demo's state. Negative check: break the handler (`onPress: () => undefined`), the proof must print FAIL; put it back.
7. Keyboard: every interactive twin works from the DOM mirror (Tab to it, Enter/Space/arrows as the 2D element does). Check with `dom.cjs` and, where the 2D has arrow keys, press them in a proof with `page.keyboard`.
8. Under `prefers-reduced-motion` a piece shows its settled state (state module takes a `reduced` flag; test it).

## 3. Gate script (after every task; paste the tail of each output into your report)

```
pnpm -s spatial:collect
node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check      # exit 0, "everything is in step"
pnpm -s typecheck                                                              # prints nothing
node --import ./tests/resolve-ts.mjs --test tests/spatial-<name>.test.mjs       # "# fail 0" (report "# tests")
pnpm -s test                                                                   # "# fail 0" for the whole suite
git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r
git status --short                                                             # only YOUR files (+ vite.sow.config.ts)
```
Never-installed check once at the very end of your stream: ` git worktree add --detach /tmp/cozy-clean-D HEAD` is NOT possible without a commit, so instead run `mv node_modules node_modules.off` (it is a symlink: `mv` only moves the link) then `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (expect `# fail 0`; tests that need an installed program may skip), then `mv node_modules.off node_modules`.

## 4. Waiting for another stream (only where a task says so)

A needed piece from another stream is announced by a flag file `/tmp/cozy-parity/<name>.done`. If the flag is not there when you reach the task, do the NEXT task of your list first and come back. When it is there, copy the files the task names from the other worktree (`/home/user/cozy-ui-<other>/...`) into the same paths in yours; they are BORROWED: never edit them, never list them as yours; list them under "borrowed" in your report (Opus uses the owner's copy). When YOU finish a task that announces a flag, run `touch /tmp/cozy-parity/<name>.done` only after its gate script is green.

## 5. Your final report (plain text, short)

Per task: DONE / PARTIAL / SKIPPED, the test file with its `# tests` and `# fail`, `tsc` result, the pointer proofs with PASS/FAIL lines, which images you read and what was wrong, the negative checks you ran, files created/modified (`git status --short`), borrowed files, patches written to `/tmp/cozy-parity`, and every place you departed from this brief or a SOW and why. Then delete `vite.sow.config.ts` and stop the dev server you started.
