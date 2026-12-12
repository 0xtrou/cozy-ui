# Haiku C: progression, farm and story (perk picker, game menu, dialogue box, plot grid, game shell, crafting, skill tree)

**Read the common rules (sections 0 to 5, at the foot of this file) BEFORE task 1: they hold the setup commands, the way every twin is built, the gate script, the waiting convention and the report format. Everything below the title is yours; nothing here depends on any other document, though each task names the SOW file under `.claude/work/spatial-kit-parity/` whose code you copy or read.**

Worktree `/home/user/cozy-ui-C`, dev server 4193, pointer proofs `SPATIAL_POINTER_PORT=4197`. Letter X = C, N = 2.

You OWN only what you create: for each piece its `src/spatial/<name>-state.ts` (and `<name>-paint.ts` if a painter is needed), `src/spatial/components/spatial-<name>.tsx`, `src/docs/entries/spatial-<name>.ts`, `src/docs/examples/spatial-<name>-demo.tsx`, `tests/spatial-<name>.test.mjs`, and your proof modules `scripts/spatial-pointer/proofs-progress-<name>.mjs` (one file per piece). You edit NO existing file. Every piece is a composition of twins that already exist: use them, never edit them (`spatial-dialog.tsx`, `spatial-tabs.tsx`, `spatial-button.tsx`, `spatial-slider.tsx`, `spatial-switch.tsx`, `spatial-select.tsx`, `spatial-toggle-group.tsx`, `spatial-item-card.tsx`, `spatial-inventory.tsx`, `spatial-game-map.tsx`, `layer.tsx`, `scroller.tsx`, `spatial-sheet.tsx`, `spatial-progress.tsx`, `spatial-radio-group.tsx` belong to other owners or to the base). If a piece cannot be built without changing one, write the patch to `/tmp/cozy-parity/C-<topic>.patch`, build the piece as far as it goes, and say so.
Already in BASE: the mirror foundation (`useSpatialNote`, `useSpatialGroup` with roles `radiogroup`, `group`, `grid`, `list`, `listitem`, `timer`, `tablist`...), `price-tag.tsx`, `use-now.ts` (`useSpatialNow`), `ring-paint.ts`, `economy-state.ts`, `game-time.ts`, the hardened harness, the proofs glob entry.
No stream waits for you and you wait for none: do the pieces in this order (easiest first, skill tree last).

---

## C1. Perk picker (SOW 34, NEW)

- 2D: `src/components/ui/perk-picker.tsx` (278; imports button, game-core); CSS `.cz-perks*` components.css 1812-1975, 3 glass rules. Read `onKeyDown` in the 2D file: arrows move the choice, Enter confirms.
- Twin: `spatial-item-card.tsx` (rarity cards), `spatial-radio-group.tsx` (one-of-N), `spatial-button.tsx`. Parts: rarity cards (`rarityColour` of `item-info-state.ts`), `SpatialButton` confirm / reroll / skip. Mirror: a `radiogroup` of the cards, each card a `radio` (`useSpatialGroup` + `useSpatialToggle`).
- API: `SpatialPerkPicker`, every prop of 2D `PerkPickerProps`, same names.
- Create: `perk-picker-state.ts`, `spatial-perk-picker.tsx`, entry (`section: "Game kit"`, order 31) + demo, test.
- Proofs (`proofs-progress-perk-picker.mjs`): `perk-choose` (press a card: status names it), `perk-confirm`, `perk-reroll`, `perk-skip`, `perk-double-press` (the 2D double-press behaviour, read it in the 2D file), `perk-keys` (ArrowRight then Enter via `page.keyboard` on the mirror radio).

## C2. Game menu (SOW 39, NEW)

- 2D: `src/components/ui/game-menu.tsx` (314; imports button, dialog, game-core, select, slider, switch, tabs, toggle-group); CSS `.cz-gamemenu*` (`grep -n '\.cz-gamemenu' src/styles/components.css`), no glass rule.
- Composition only, no new painter: `SpatialDialog` holding `SpatialTabs` and the settings controls the 2D menu lists (read its item types: action, slider, switch, select, toggle group). Twin: `spatial-dialog.tsx`, `spatial-tabs.tsx`, `spatial-slider.tsx`, `spatial-switch.tsx`, `spatial-select.tsx`, `spatial-toggle-group.tsx`. Keep `onAction`, `onValueChange`, `onCheckedChange` as the 2D props.
- API: `SpatialGameMenu`, every prop of 2D `GameMenuProps`; open state through the `useOpenState` pattern (`src/spatial/use-open.ts`).
- Create: state, component, entry (order 73) + demo, test.
- Proofs: `game-menu-tab`, `game-menu-switch`, `game-menu-slider` (drag with the real mouse; follow `proofs-scroller.mjs` for a drag), `game-menu-select`, `game-menu-action`, `game-menu-escape`.

## C3. Dialogue box (SOW 37, NEW)

- 2D: `src/components/ui/dialogue-box.tsx` (253; imports button, game-core); CSS `.cz-dialogue*` 2602-2683, 9 glass rules.
- Twin: `spatial-dialog.tsx` / `spatial-panel.tsx` (a board), `spatial-button.tsx` (choices). Parts: board, portrait (`SpatialImage`), typewriter text (`visibleChars(elapsedMs, charsPerSecond)` in the state module: read the 2D speed; use the frame-loop clock, `SpatialClock` / `useSpatialTime` or `useSpatialNow`), choices, advance and skip. Under reduced motion the whole line shows.
- API: `SpatialDialogueBox`, every prop of 2D `DialogueBoxProps` (`onAdvance`, `onChoose`, `onSkip`...).
- Create: state (typewriter arithmetic with a test), component, entry (order 71) + demo, test.
- Proofs: `dialogue-advance`, `dialogue-choose`, `dialogue-skip` (skip shows the whole line at once).

## C4. Plot grid (SOW 36, NEW)

- 2D: `src/components/ui/plot-grid.tsx` (384; imports game-core); CSS `.cz-plot*` 2793-2844, 3 glass rules.
- Twin: `spatial-inventory.tsx` for the drag of an item onto a slot (`applyMove`, `slotAtContent` and its pointer-drag wiring: copy the wiring, not the file). Parts: tile `SpatialSurface` grid (`layoutGrid`), states empty / growing / ready, keyboard roving (mirror `grid` group with `gridcell`s), drop of an item on a tile.
- API: `SpatialPlotGrid`, every prop of 2D `PlotGridProps` (`onDropItem`, `onTileAction`, `onTilesAction`, ...).
- Create: state, component, entry (order 60) + demo, test.
- Proofs: `plot-tile-press`, `plot-keys` (arrow roving then Enter), `plot-drop-item` (real-mouse drag from an item to a tile: `page.mouse.down/move/up` with several moves; the status line names the tile).

## C5. Game shell (SOW 38, NEW)

- 2D: `src/components/ui/game-shell.tsx` (583; imports button, glyphs, sound); CSS `.cz-gameshell*` 2983-3169, 1 glass rule.
- `SpatialGameShell`: stage = children; `hud` a `SpatialLayer` anchored to the view (`anchor="view"`); `panels` sheet-kind layers (side, bottom); `overlay` a dialog-kind layer; back / close; layers state `onLayersChange`. Read `onLayersChange`, `onStageFocus` and the Escape handling in the 2D file and copy their rules into `game-shell-state.ts` with a test. Twin: `SpatialLayer` (`kind` sheet / dialog), `spatial-sheet.tsx`, `spatial-dialog.tsx`. A view-locked HUD does not follow the head in a real XR session (`SpatialLayer anchor="view"` already behaves so): say it in the entry notes.
- API: every prop of 2D `GameShellProps`, same names, plus the twin's usual `id`, `material`, `position`, `rotation`, `scale`.
- Create: state, component, entry (order 70) + demo, test.
- Proofs: `shell-open-panel`, `shell-close-panel`, `shell-overlay-escape`, `shell-hud-press`.

## C6. Crafting (SOW 18, NEW)

- 2D: `src/components/ui/crafting.tsx` (344; imports game-core only); CSS `.cz-craft*` 2132-2206, 9 glass rules.
- Twin: `spatial-inventory.tsx` (slots grid), `spatial-tabs.tsx`, `spatial-progress.tsx`. Parts: recipe `SpatialList` in a `SpatialScroller`, detail board, ingredient slots, queue with `SpatialProgress` and a timer per entry (`useSpatialNow`, `formatDuration` from `game-time.ts`), `SpatialButton` craft / collect.
- API: `SpatialCrafting`, every prop of 2D `CraftingProps` (`onCraft`, `onCollect`, `onSelectedChange`, ...).
- Create: state, component, entry (order 93) + demo, test.
- Proofs: `crafting-select`, `crafting-craft`, `crafting-collect`.

## C7. Skill tree (SOW 35, NEW; the largest piece: do it LAST; three deliverables in order)

- 2D: `src/components/ui/skill-tree.tsx` (853 lines; imports nothing from the kit); CSS `.cz-skill*` 1982-2129, 3 glass rules.
- Deliverable 1, `src/spatial/skill-tree-state.ts` + its test FIRST: copy from the 2D file, with a parity test that slices the 2D source, the layout, the rank rules and the reachability; add the pan/zoom arithmetic: `panBy(view, dx, dy)`, `zoomAbout(view, point, factor)`, `clampPan(view, bounds)`, with unit tests for each (zoom about a point leaves that point fixed; clamp never exposes outside the bounds; zoom limits as the 2D `minZoom` / `maxZoom`).
- Deliverable 2, the stage: node `SpatialSurface`s, edges painted from `map-path.ts` and `game-map-paint.ts` (colours handed in, never literal; pattern `spatial-game-map.tsx`), ranks / points bar. PAN: a `SpatialWindow` whose content is translated by pointer drag (the pattern is `scroller.tsx`'s own drag with navigation held, so the camera does not orbit while you drag: see `proofs-scroller.mjs` for what is proven there). ZOOM: a scale about the pointer from the wheel (`onWheel` of `SpatialSurface`) and `+` / `-` / reset buttons, and the 2D keyboard keys.
- Deliverable 3, the side panel (the chosen node's description, rank buttons) and the page. Mirror: each node a control with the 2D role, name and state (rank, locked, available).
- API: `SpatialSkillTree`, every prop of 2D `SkillTreeProps`, same names.
- Create: `skill-tree-state.ts`, `skill-tree-paint.ts` (only if a painter is needed), `spatial-skill-tree.tsx`, entry (order 32) + demo, `tests/spatial-skill-tree.test.mjs`, proofs.
- Proofs (`proofs-progress-skill-tree.mjs`): `skill-node-press`, `skill-drag-pan` (a real-mouse drag changes the pan shown in the status line and the camera did NOT move), `skill-wheel-zoom` (`page.mouse.wheel` over the stage changes the zoom), `skill-zoom-buttons`, `skill-keys`, `skill-reset`. If after 3 honest attempts pan or wheel does not pass, ship deliverables 1, 3 and the buttons, mark pan/wheel "PARTIAL" in your report with the failing output, and say what you tried.

---

## Wrap-up for C

Full `SPATIAL_POINTER_PORT=4197 pnpm spatial:pointer` once (all PASS), gate script, never-installed check. Report per piece. Pages Opus must look at: all seven new ones.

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
git -C /home/user/cozy-ui worktree add /home/user/cozy-ui-C --detach BASE
ln -s /home/user/cozy-ui/node_modules /home/user/cozy-ui-C/node_modules
cd /home/user/cozy-ui-C
cp .claude/work/spatial-kit-parity/tools/vite.sow.config.ts ./vite.sow.config.ts      # never commit
mkdir -p /tmp/cozy-parity
```
Work ONLY inside `/home/user/cozy-ui-C`. Ports: dev server `4191+N`, pointer proofs `SPATIAL_POINTER_PORT=4195+N`.

```
# dev server (leave it running in the background while you work; stop only the one you started, by its pid)
VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port 4193 --strictPort &
# shoot.cjs also takes --click "label" (presses a mirror node first, repeatable; use it to open a board or move a clock) and --wait <ms>
# pictures: four views per page (1280 and 390 px, plastic and --glass); prints "no page errors" when clean; then READ each image
T=.claude/work/spatial-kit-parity/tools
node $T/shoot.cjs http://localhost:4193/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-1280.png 1280
node $T/shoot.cjs http://localhost:4193/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-390g.png 390 --glass
# the 2D page to compare: .../docs/components/<slug> (or .../docs/game/<slug> if that is where the sidebar puts it)
# the DOM mirror of a page (roles, names, states): must show the 2D roles and names
node $T/dom.cjs http://localhost:4193/cozy-ui/docs/components/spatial-<slug>
# pointer proofs (real mouse through the raycaster; starts its own server on the proof port)
SPATIAL_POINTER_ONLY=<proof-name>,<proof-name> SPATIAL_POINTER_PORT=4197 pnpm spatial:pointer    # leave ONLY= off to run all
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
Never-installed check once at the very end of your stream: ` git worktree add --detach /tmp/cozy-clean-C HEAD` is NOT possible without a commit, so instead run `mv node_modules node_modules.off` (it is a symlink: `mv` only moves the link) then `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (expect `# fail 0`; tests that need an installed program may skip), then `mv node_modules.off node_modules`.

## 4. Waiting for another stream (only where a task says so)

A needed piece from another stream is announced by a flag file `/tmp/cozy-parity/<name>.done`. If the flag is not there when you reach the task, do the NEXT task of your list first and come back. When it is there, copy the files the task names from the other worktree (`/home/user/cozy-ui-<other>/...`) into the same paths in yours; they are BORROWED: never edit them, never list them as yours; list them under "borrowed" in your report (Opus uses the owner's copy). When YOU finish a task that announces a flag, run `touch /tmp/cozy-parity/<name>.done` only after its gate script is green.

## 5. Your final report (plain text, short)

Per task: DONE / PARTIAL / SKIPPED, the test file with its `# tests` and `# fail`, `tsc` result, the pointer proofs with PASS/FAIL lines, which images you read and what was wrong, the negative checks you ran, files created/modified (`git status --short`), borrowed files, patches written to `/tmp/cozy-parity`, and every place you departed from this brief or a SOW and why. Then delete `vite.sow.config.ts` and stop the dev server you started.
