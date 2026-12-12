# Haiku A: economy and rewards, the DOM mirror's known gaps, the pager and breadcrumb faults, layer bands, the interactive card

**Read the common rules (sections 0 to 5, at the foot of this file) BEFORE task 1: they hold the setup commands, the way every twin is built, the gate script, the waiting convention and the report format. Everything below the title is yours; nothing here depends on any other document, though each task names the SOW file under `.claude/work/spatial-kit-parity/` whose code you copy or read.**

Worktree `/home/user/cozy-ui-A`, dev server 4191, pointer proofs `SPATIAL_POINTER_PORT=4195`. Letter X = A, N = 0.

You OWN these files (nobody else edits them): `src/spatial/input.tsx`, `src/spatial/mirror-state.ts`, `src/spatial/layer.tsx`, `src/spatial/layer-rule.ts`, `src/spatial/layer-layout.ts`, `src/spatial/components/spatial-{dropdown-menu,select,pagination,breadcrumb,inventory,dialog,sheet,panel,currency-bar}.tsx`, the state modules next to them (`pagination-state.ts`, `breadcrumb-state.ts`, `menu-state.ts`, `select-state.ts`, `dialog-state.ts`), `src/docs/examples/spatial-{pagination,breadcrumb,currency-bar,panel}-demo.tsx`, their `src/docs/entries/spatial-*.ts`, `tests/spatial-mirror*.test.mjs`, `tests/spatial-{pagination,breadcrumb,select,menu,dialog,sheet,panel,layer*}.test.mjs`, and everything NEW you create for: currency-bar, reward-chip, order-board, purchase-dialog, daily-reward, reward-reveal. Your proof modules: `scripts/spatial-pointer/proofs-economy.mjs`, `proofs-economy-rewards.mjs`, `proofs-mirror.mjs`.
Already in BASE (do not redo; read them): `economy-state.ts`, `game-time.ts`, `currency-bar-state.ts`, `currency-bar-paint.ts`, the mirror foundation (`useSpatialNote`, `useSpatialGroup` holding notes and groups, `membersOf`, `noteView`), `price-tag-state.ts` / `price-tag.tsx` (`SpatialPriceTag`, `usePriceTagSize`), `use-now.ts` (`useSpatialNow(intervalMs, enabled)`), `ring-paint.ts`, the hardened harness, the proofs glob entry.

Order matters: task A1 first, because stream B and stream C wait for its flag.

---

## A1. Reward chip (SOW 14, NEW) -> announces flag `A-reward-chip`

- Build: `SpatialRewardChip`, a part (not a page) like `SpatialPriceTag`: the 2D reward chip with `layout: "inline"` (icon, then `<b>amount</b> name`) or `"stack"` (icon over a short amount `+12.5K`, `x3`), letter fallback when there is no icon.
- 2D source: `src/components/ui/reward-core.tsx` (82 lines): copy its pure helpers (`isCurrencyReward`, `isItemReward`, `isRewardValue` minus the React check, `rewardLabel`) into the state module; CSS `.cz-rwd*` `src/styles/components.css` 2347-2354 and 3 rules in `glass.css` (`grep -n 'cz-rwd' src/styles/glass.css`).
- Twin to copy: `src/spatial/price-tag.tsx` + `price-tag-state.ts` (in BASE), `spatial-badge.tsx`.
- API (exact): `SpatialRewardChip({ reward, currencies, layout?: "inline" | "stack", at: { x: number; y: number }, lift?, material? })`; `useRewardChipSize(reward, currencies, layout, material?) => { width, height }` so a board lays out round it.
- Create: `src/spatial/reward-state.ts` (the pure copies + the rule's lengths in em resolved against the rule's font size, as `price-tag-state.ts` does), `src/spatial/reward-chip.tsx`, `tests/spatial-reward-chip.test.mjs`.
- Prove: the test (`plastic.declares` for each constant; parity of the copied 2D functions by slicing the 2D source as `tests/spatial-economy.test.mjs` does; layout cases; one negative), gate script. No page and no proof here (the daily reward's page shows it). Then `touch /tmp/cozy-parity/A-reward-chip.done`.

## A2. Currency bar (SOW 05, 06, 07, 08, 09: all FINAL, code complete in the SOWs and under `ref/`)

Run the five SOWs in this order, copying each SOW's code verbatim: `sow-05-currency-bar-state-test.md` (`tests/spatial-currency-bar.test.mjs`; also replaces the last test of `tests/spatial-game-time.test.mjs`), `sow-06-currency-bar-parts.md` (`src/spatial/currency-bar-parts.tsx`), `sow-07-currency-bar-component.md` (`src/spatial/components/spatial-currency-bar.tsx`, appends two tests), `sow-08-currency-bar-page.md` (entry order 90 + demo `spatial-currency-bar-demo.tsx`), `sow-09-currency-bar-proofs.md` (`scripts/spatial-pointer/proofs-economy.mjs`; the glob entry is already in BASE, so skip that part of SOW 09). `src/spatial/currency-bar-state.ts` and `currency-bar-paint.ts` already exist: diff them against `ref/src/spatial/` and report any difference.
- 2D: `src/components/ui/currency-bar.tsx` (258 lines), `.cz-currency*` components.css 1608-1685, 1 glass rule.
- API: `SpatialCurrencyBar({ id?, wallet, currencies?, show?, onAdd?, addable?, caps?, highlight?, onHighlightEnd?, compact?, size?, orientation?, maxWidth?, onCurrencySelect?, labels?, material?, position?, rotation?, scale?, box?, lift? })` (type `SpatialCurrencyBarProps`, ref file lines 37-).
- Prove: `SPATIAL_POINTER_ONLY=<the proofs the SOW lists> SPATIAL_POINTER_PORT=4195 pnpm spatial:pointer` all PASS; the four views; `dom.cjs` shows the chips.

## A3. Wallet group (SOW 12, FINAL)

Apply `sow-12-wallet-group.md` verbatim (the patches are also in `ref2/wallet/*.patch` and `ref2/wallet/proofs-economy.final.mjs`): the bar is a `role="group"` named "Wallet" in the mirror, each chip a note; adds the proof `currency-bar-group`. Prove: the changed test, gate script, `SPATIAL_POINTER_ONLY=currency-bar-group ... pnpm spatial:pointer` PASS, `dom.cjs` on `spatial-currency-bar` shows `group "Wallet"`. Negative: remove the group wrapper, the proof FAILs; put it back.

## A4. The DOM mirror's known gaps (NEW; HANDOFF.md "Known gaps, on the mirror")

Read first: `HANDOFF.md` section "The last stretch" (how the mirror works), `src/spatial/mirror-state.ts` (pure functions `mirrorMarks`, `inReadingOrder`, `insideLayer`, `gridRows`, `membersOf`, `noteView`), `src/spatial/input.tsx` (find by symbol: `SpatialGroupRole`, `SpatialTriggerOpensContext`, `useSpatialControl`, `useSpatialGroup`, the `SpatialA11yMirror` component with its `aria-posinset`, `role="row"` and `onKeyDown` blocks), `tests/spatial-mirror.test.mjs`, `tests/spatial-mirror-roles.test.mjs`. For every attribute copy what the INSTALLED Radix writes, read from `node_modules/@radix-ui/react-select`, `react-menu`, `react-popover`, `react-tooltip` (dist), as the handoff did; where Radix writes nothing, write nothing. Put every new rule in a pure function of `mirror-state.ts` and pin it in `tests/spatial-mirror.test.mjs` (the file pins `input.tsx` import lines by text: update the pin when you change the import). Do the eight items in this order; each ends with the gate script and `dom.cjs` on the pages named.

1. `aria-controls`: a layer's mirror node gets a stable DOM id (derived from the layer id, e.g. `mirror-layer-<id>`); the trigger of a menu, popover, select or dropdown names it as Radix does (read when Radix writes it: open only, or always). Pages: `spatial-select`, `spatial-dropdown-menu`, `spatial-popover`.
2. `aria-posinset` / `aria-setsize` of a menu's or listbox's rows must count only the rows that are `option` / `menuitem` / `menuitemcheckbox` / `menuitemradio`, never the label or separator rows (change the source of `list.row` / `list.count` or the function that reads it; one pure function + test with a label and a separator in the list).
3. Keyboard on menus: Enter/Space/ArrowDown on a menu's trigger opens the board and puts the focus on its first row (Radix: ArrowDown opens, ArrowUp opens on the last); ArrowRight on a sub-menu's trigger row opens the sub-menu and focuses its first row; ArrowLeft inside a sub-menu closes it and returns the focus to its trigger row; Escape unchanged. Files: `input.tsx` (key handlers of the mirror) and `spatial-dropdown-menu.tsx` (the sub-menu rows). Pure part: a function that maps (key, role, haspopup, open) to an action, tested for each Radix case.
4. Select groups: a select's `SelectGroup` is `role="group"` named by its label, holding its options in the mirror (`useSpatialGroup(id, label, "group")` inside `spatial-select.tsx`; the 2D label row is not an option). Page `spatial-select` (it has groups in the demo; if not, add one group to the demo).
5. Navigation landmark: add `"navigation"` to `SpatialGroupRole` and render the group as `<nav aria-label=...>`; `spatial-pagination.tsx` and `spatial-breadcrumb.tsx` use it (the 2D pager and breadcrumb are `<nav aria-label>`). Update the two components' `useSpatialGroup(..., "group")` calls and their tests.
6. `gridcell`: in a `grid` group each member is wrapped in `<div role="gridcell">` inside its `role="row"` (the mirror block that renders `role="row"` with `aria-rowindex`), so the tree is grid > row > gridcell > button. Pages: `spatial-calendar`, `spatial-gallery`, `spatial-table`, `spatial-data-table`. Keep names and tab order unchanged (the existing tests for them must stay green).
7. Tooltip `aria-describedby`: while a tooltip is open its trigger's mirror node says `aria-describedby=<id of the tooltip text's mirror node>` (Radix tooltip does exactly this). Do it inside `input.tsx` with what the tooltip layer already registers. `spatial-tooltip.tsx` is owned by stream B: if the change needs an edit there, write it as `/tmp/cozy-parity/A-tooltip.patch` (a `git diff` of that file) and say so in the report; do not edit the file.
8. The inventory's named group: open `spatial-inventory` with `dom.cjs`, read the mirror against the 2D inventory (`src/components/ui/inventory.tsx`: the grid is `role="grid"`/`group`, slots `gridcell`/button with names), and fix `spatial-inventory.tsx` where it differs; if nothing differs, add one test line that pins what is there and say "already matches".

Then update the `notes` of `src/docs/entries/spatial-{select,dropdown-menu,pagination,breadcrumb,tooltip}.ts` where they say a thing "is not carried" that you now carry (`grep -n "not carried\|aria-controls\|landmark" src/docs/entries/spatial-*.ts`).
- Proofs: new module `scripts/spatial-pointer/proofs-mirror.mjs` with real key presses (`page.focus` on the mirror node then `page.keyboard.press`): `mirror-menu-arrowdown` (ArrowDown on the menu's trigger: `aria-expanded` becomes `true` and a menu item has the focus), `mirror-submenu-arrows` (ArrowRight opens, ArrowLeft closes, focus back on the sub-trigger), `mirror-select-group` (a `[role="group"]` node holds its options), `mirror-pager-nav` (`nav[aria-label="Pagination"]` exists). Run `SPATIAL_POINTER_PORT=4195 pnpm spatial:pointer` once with no filter at the end: ALL existing proofs (select, menu, facet, scroller, map, economy) must still PASS; report the count.
- Negative: for item 3, comment out the ArrowDown branch; `mirror-menu-arrowdown` FAILs; restore.

## A5. Two visual faults on the docs pages (pagination label, breadcrumb edge)

1. Pagination: the "Previous" / "Next" label sits lower than its chevron. Cause (read from the code): in `spatial-pagination.tsx`, `StepFace` passes `box={{ x: textX, y: frame.height / 2, width: text.width, height: text.height }}` to `SpatialText`; with a width and height the text is centred INSIDE that box, so its top is set at the vertical centre of the face and the label hangs half a line low. `SpatialText`'s own comment: "with only x and y ... y its vertical centre". Fix: pass `box={{ x: textX, y: frame.height / 2 }}` (left aligned, vertical centre), as `spatial-breadcrumb.tsx` does. Pin it in `tests/spatial-pagination.test.mjs` (the box carries no `height`). Prove: `shoot.cjs` of `spatial-pagination` at 1280 and 390, plastic and glass: read the image, the label and the chevron share one centre line; compare with the 2D `/docs/components/pagination`.
2. Breadcrumb touches the stage's left edge at 390 px. Open `spatial-breadcrumb` at 390 (`shoot.cjs ... 390`) next to `spatial-pagination` and `spatial-tabs` at 390 and read PLAYBOOK section 11 on how a demo is framed. Find which of these is the cause and fix THAT: (a) the demo gives the trail a `box` as wide as the stage with no inset the other demos keep (fix in `spatial-breadcrumb-demo.tsx`, using the same inset the sibling demos use: a token such as `tokens.space[...]`, never a new number); (b) `breadcrumbLayout` places the first link's face at x = 0 whereas in 2D `.cz-breadcrumb__link { padding: 2px 4px; margin: -2px -4px }` puts the label's ink at x = 0 and the face 4px OUTSIDE it, so the face of the first link reaches past the trail (fix in `breadcrumb-state.ts` and its test, from the rule's own margin, not a guess). Say in the report which it was. Prove: the 390 image (plastic and glass) shows a visible gap between the stage's left edge and the first crumb; hover the first crumb in the browser if you can (or read the face's box in the test) and its face stays inside the stage.

## A6. Gradient bands on layer faces (HANDOFF "not compared with the 2D ones")

Compare the band (the `--cz-band` / gradient strip along a layer's face) of the sheet and the dialog in `src/styles/components.css` (`grep -n '\.cz-dialog\|\.cz-sheet' src/styles/components.css src/styles/glass.css`; read every rule, plain and glass) with what `src/spatial/layer-rule.ts`, `layer.tsx` and `SpatialSurface`'s `band` prop draw for the dialog and sheet layers. Write the test first: `tests/spatial-layer-band.test.mjs` holds each band declaration of the 2D rules (`plastic.declares` / `glass.declares`) against the words `layer-rule.ts` keeps. Then fix `layer-rule.ts` / `layer.tsx` where they differ. If they already match, the test pins it and you say so. Prove: test green; `shoot.cjs` of `spatial-dialog` and `spatial-sheet` (plastic and glass, 1280), read against `/docs/components/dialog` and `/docs/components/sheet`. Stream B's tooltip and your menu/select/popover layers use the same code: after the change re-shoot `spatial-select` and `spatial-dropdown-menu` once and report any change you did not intend.

## A7. Order board (SOW 15, NEW)

- 2D: `src/components/ui/order-board.tsx` (230 lines; imports `economy-core`, `game-core`); CSS `.cz-orders*` components.css 2210-2264, 8 glass rules.
- Twin to copy: `spatial-inventory.tsx` (board with a `SpatialList` in a `SpatialScroller`), `spatial-item-card.tsx`, `spatial-button.tsx`; parts: `SpatialPriceTag`, `SpatialRewardChip` (A1), `SpatialProgress`, `useSpatialNow` (countdown per order, `formatDuration` from `game-time.ts`).
- API: `SpatialOrderBoard` with every prop of 2D `OrderBoardProps`, same names (`onDeliver`, `onDiscard`, `onRefresh`, ...).
- Create: `src/spatial/order-board-state.ts`, `src/spatial/components/spatial-order-board.tsx`, `src/docs/entries/spatial-order-board.ts` (`section: "Game kit"`, order 94), `src/docs/examples/spatial-order-board-demo.tsx`, `tests/spatial-order-board.test.mjs`.
- Proofs (module `proofs-economy-rewards.mjs`): `order-board-deliver`, `order-board-discard`, `order-board-refresh` (each changes the demo's status line); negative as in section 2.6.

## A8. Purchase dialog (SOW 17, NEW)

- 2D: `src/components/ui/purchase-dialog.tsx` (407; imports button, dialog, economy-core, game-core); CSS `.cz-purchase*` 1645-1684, 2 glass rules.
- Twin: `spatial-dialog.tsx`; the quantity stepper is two buttons with long-press repeat: put `stepperRepeat(elapsedMs)` in `purchase-dialog-state.ts`, numbers copied from the 2D `onPointerDown` / `onLong` code with a test. Parts: `SpatialPriceTag`, the wallet line, `SpatialButton` confirm.
- API: `SpatialPurchaseDialog`, every prop of 2D `PurchaseDialogProps` (`open`, `onOpenChange`, `onConfirm`, ...), through `useOpenState` like the other boards.
- Create: `src/spatial/purchase-dialog-state.ts`, `spatial-purchase-dialog.tsx`, entry (order 92) + demo, `tests/spatial-purchase-dialog.test.mjs`.
- Proofs: `purchase-dialog-confirm`, `purchase-dialog-stepper-plus` (one press adds one), `purchase-dialog-stepper-hold` (a held press repeats: use `page.mouse.down()`, wait, `up()`), `purchase-dialog-cancel`.

## A9. Daily reward (SOW 19, NEW)

- 2D: `src/components/ui/daily-reward.tsx` (197; imports button, economy-core, game-core, glyphs, reward-core); CSS `.cz-daily*` 2535-2577, 9 glass rules. Tile states claimed / today / missed / future are data attributes: read each rule.
- Twin: `spatial-item-card.tsx` (tiles), `spatial-button.tsx`; parts: `SpatialRewardChip` (A1), countdown (`formatDuration`, `useSpatialNow`).
- API: `SpatialDailyReward`, every prop of 2D `DailyRewardProps` (`onClaim`, ...).
- Create: state, component, entry (order 52) + demo, test.
- Proofs: `daily-reward-claim` (the claim button changes the status line and the today tile becomes claimed).

## A10. Reward reveal (SOW 20, NEW)

- 2D: `src/components/ui/reward-reveal.tsx` (189); CSS `.cz-reward*` (`grep -n '\.cz-reward' src/styles/components.css`, 38 rules), 4 glass rules. Animations `cz-reward-pop` and `cz-reward-glow`: PLAYBOOK section 6 names the five shorthands not carried whole; compute each piece's `delayMs` (the stagger `calc()`) in the state module with a test.
- Twin: `spatial-dialog.tsx`; parts: `SpatialRewardChip` / `SpatialItemCard`, `SpatialButton`.
- API: `SpatialRewardReveal`, every prop of 2D `RewardRevealProps`.
- Create: state, component, entry (order 72) + demo, test.
- Proofs: `reward-reveal-claim` (claim closes the board and sets the status), `reward-reveal-escape`.

## A11. Interactive card (SOW 50, NEW; you own `spatial-panel.tsx`)

- 2D: `.cz-card` and `.cz-card--interactive` rules, `src/styles/components.css` 236-269 (hover rise, press sink, `translate: 0 3px`); example `src/docs/examples/card-interactive.tsx`.
- Modify `src/spatial/components/spatial-panel.tsx`: new props `interactive?: boolean` and `onPress?: () => void`; with `interactive` the panel registers `useSpatialControl({ id, label: title, onPress })` (role button) and maps `state.phase` (rest, hover, pressed) to the surface's `depth` as `AddButton` in your `currency-bar-parts.tsx` (task A2) does. New `src/spatial/panel-interactive-state.ts` holds the rule's hover and active words (do not grow `layout.ts`).
- Modify `src/docs/entries/spatial-panel.ts` (two props rows and a note), `src/docs/examples/spatial-panel-demo.tsx` (add one interactive card whose press sets the status line). Create `tests/spatial-panel-interactive.test.mjs`.
- Proof `panel-interactive` in `proofs-economy-rewards.mjs`: a press on the card changes the status. Negative: `onPress: () => undefined`.

---

## Wrap-up for A

Run the full `SPATIAL_POINTER_PORT=4195 pnpm spatial:pointer` once (all PASS), the gate script, the never-installed check, and report. Pages you changed that need Opus' eyes (list them in the report with your own reading of each): spatial-select, dropdown-menu, pagination, breadcrumb, dialog, sheet, inventory.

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
git -C /home/user/cozy-ui worktree add /home/user/cozy-ui-A --detach BASE
ln -s /home/user/cozy-ui/node_modules /home/user/cozy-ui-A/node_modules
cd /home/user/cozy-ui-A
cp .claude/work/spatial-kit-parity/tools/vite.sow.config.ts ./vite.sow.config.ts      # never commit
mkdir -p /tmp/cozy-parity
```
Work ONLY inside `/home/user/cozy-ui-A`. Ports: dev server `4191+N`, pointer proofs `SPATIAL_POINTER_PORT=4195+N`.

```
# dev server (leave it running in the background while you work; stop only the one you started, by its pid)
VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port 4191 --strictPort &
# shoot.cjs also takes --click "label" (presses a mirror node first, repeatable; use it to open a board or move a clock) and --wait <ms>
# pictures: four views per page (1280 and 390 px, plastic and --glass); prints "no page errors" when clean; then READ each image
T=.claude/work/spatial-kit-parity/tools
node $T/shoot.cjs http://localhost:4191/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-1280.png 1280
node $T/shoot.cjs http://localhost:4191/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-390g.png 390 --glass
# the 2D page to compare: .../docs/components/<slug> (or .../docs/game/<slug> if that is where the sidebar puts it)
# the DOM mirror of a page (roles, names, states): must show the 2D roles and names
node $T/dom.cjs http://localhost:4191/cozy-ui/docs/components/spatial-<slug>
# pointer proofs (real mouse through the raycaster; starts its own server on the proof port)
SPATIAL_POINTER_ONLY=<proof-name>,<proof-name> SPATIAL_POINTER_PORT=4195 pnpm spatial:pointer    # leave ONLY= off to run all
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
Never-installed check once at the very end of your stream: ` git worktree add --detach /tmp/cozy-clean-A HEAD` is NOT possible without a commit, so instead run `mv node_modules node_modules.off` (it is a symlink: `mv` only moves the link) then `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (expect `# fail 0`; tests that need an installed program may skip), then `mv node_modules.off node_modules`.

## 4. Waiting for another stream (only where a task says so)

A needed piece from another stream is announced by a flag file `/tmp/cozy-parity/<name>.done`. If the flag is not there when you reach the task, do the NEXT task of your list first and come back. When it is there, copy the files the task names from the other worktree (`/home/user/cozy-ui-<other>/...`) into the same paths in yours; they are BORROWED: never edit them, never list them as yours; list them under "borrowed" in your report (Opus uses the owner's copy). When YOU finish a task that announces a flag, run `touch /tmp/cozy-parity/<name>.done` only after its gate script is green.

## 5. Your final report (plain text, short)

Per task: DONE / PARTIAL / SKIPPED, the test file with its `# tests` and `# fail`, `tsc` result, the pointer proofs with PASS/FAIL lines, which images you read and what was wrong, the negative checks you ran, files created/modified (`git status --short`), borrowed files, patches written to `/tmp/cozy-parity`, and every place you departed from this brief or a SOW and why. Then delete `vite.sow.config.ts` and stop the dev server you started.
