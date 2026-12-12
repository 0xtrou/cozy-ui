# Handoff: Cozy Spatial components on `feat/enhancement`

A note for whoever picks this branch up. It belongs to this branch: delete it when the branch is merged.
Written 2026-12-12 (local time about 18:00). Everything below was read from the tree, the tests or the
browser on that date; nothing here is a plan that was not started unless it says so.

## Where it stands

- `feat/enhancement` on `origin` carries the whole history of `wt/spatial-components`, the integration
  branch, on top of `main` `c2de0a7` (merged in). Worktree: `/private/tmp/cozy-ui-wt-spatial-components`.
- **Nothing is merged and no pull request is open.** The owner merges, and only he touches `main`.
- 42 docs pages have a spatial twin. What has none yet: 19 Game kit components (perk-picker, skill-tree,
  buff-bar, quest-log, achievements, daily-reward, plot-grid, growth-timer, day-clock, dialogue-box,
  reward-reveal, game-menu, game-shell, currency-bar, purchase-dialog, shop, crafting, order-board,
  leaderboard) and the pages of the Moments section. The canonical lists are `COMPONENT_SECTIONS` and
  `GAME_SECTIONS` in `src/docs/content.ts`.
- The recipe a component is built and reviewed by is `src/spatial/PLAYBOOK.md`. Read it before building one.
- **Left out of the commits on purpose:** the temporary `__dbgScenes` hook in
  `src/docs/spatial/demo-stage.tsx`. It is an uncommitted local change in the worktree that exposes the live
  scene to probes. `git checkout -- src/docs/spatial/demo-stage.tsx` removes it. Never commit it.

## The last stretch: the DOM mirror (the commits after `8bab47d`)

A keyboard user and a screen reader reach a spatial component only through the DOM mirror
(`SpatialA11yMirror` in `src/spatial/input.tsx`). Reading the mirror's real DOM on the docs pages showed
five faults, all there before this stretch. Each is fixed and each fix was read again in the browser.

1. **Roles and states did not match what the 2D kit renders.** Every row of a select and of a menu read
   `role="menuitem" aria-checked="false"`, the chosen option included; a select's board read `menu`; the
   pager's page and the breadcrumb's page had no `aria-current`; a menu's or popover's trigger had no
   `aria-haspopup` or `aria-expanded`. Now: an option is `option` with `aria-selected`, a checkbox or radio
   row of a menu is `menuitemcheckbox` or `menuitemradio` with `aria-checked`, a select's board is `listbox`
   (`SpatialLayer` takes a `role`), triggers say what they open and whether it is open. The 2D attributes
   were read from the installed Radix (`react-select` 2.4.2, `react-menu` 2.2.2, `react-popover` 1.3.2):
   Radix Select's trigger writes no `aria-haspopup`, so the mirror writes none either.
2. **Enter or Space on a trigger opened nothing** — not a menu, a popover, a dialog or a sheet. They opened
   only on the pointer's press. Now the board the trigger opens is told when the mirror activates it, through
   `SpatialTriggerOpensContext`. That context is separate from the tooltip's on purpose: a tooltip round the
   same trigger stands nearer to it, and while both were told through one context the tooltip took what was
   meant for the board (read in the browser: Enter on the data table's "Choose columns" opened nothing).
3. **A board the app holds open itself could not be closed by the board's own means.** With `open` given,
   the Close control, Escape and a press outside never reached `onOpenChange`: the board compared its own
   state with itself. The sheet of its page is held open by the demo and stayed open under all three, on the
   build before this stretch too. Every board (dialog, sheet, popover, menu, select, tooltip) now holds
   its state through `useOpenState` (`src/spatial/use-open.ts`) and plays an ask on what the board is now.
4. **A named group held nothing.** Table, data table, calendar, gallery, pagination and breadcrumb
   registered a named `grid` or `group` node, and every control stood outside it. A control inside a
   component's scope now belongs to that component's group (`SpatialGroupContext`), and a grid is read in
   rows (`gridRows`, with `aria-rowindex` the row's place in its list).
5. **The focus did not come back to the trigger when a board closed**, and a select's board was read, and
   reached by Tab, before its own trigger. Layers are now drawn after the other nodes of their level, and
   the layer's node gives the focus back on close. The focus never came back because the app runs in
   `StrictMode`: React runs the effect twice on mount, the second run found the node already focused and
   left without registering the return.

The state attributes and the reading order are pure functions in `src/spatial/mirror-state.ts`
(`mirrorMarks`, `inReadingOrder`, `insideLayer`, `gridRows`); the arithmetic of an ask is `askedOpen` in
`src/spatial/open-state.ts`. Tests: `tests/spatial-mirror.test.mjs`, `tests/spatial-use-open.test.mjs`.

New public surface of this stretch, to name in the pull request: `SpatialHaspopup` (type),
`SpatialTriggerOpensContext`, `SpatialGroupContext`, `SpatialLayer` prop `role`, `SpatialButton` prop
`current`, `SpatialMenuCheckboxItem` prop `role`, `useSpatialControl` options `haspopup` and `current`,
`useSpatialGroup` returning the value the component stands round its controls.

## What was verified, and how

- `pnpm -s typecheck`: clean. `pnpm -s test`: 597 tests, 596 pass, 1 skipped (the skip needs an installed
  program). `pnpm -s spatial:collect` was run, so `public/r/*` and `registry.json` match the sources.
- The same suite in a checkout that was never installed, which is how the pull request check runs it:
  597 tests, 592 pass, 0 fail, 5 skipped (the ones that need something installed).
- About sixty single-line mutations of the new pins, each restored after: every one that applied was caught.
- The mirror's DOM read on the docs pages select, dropdown-menu, popover, pagination, breadcrumb, table,
  radio-group, tabs, calendar, gallery, data-table and sheet.
- Real key presses in the in-app browser: Enter opens the data table's popover and its menu (the menu's
  trigger has a tooltip round it) and the sheet; Escape closes each and the focus is back on the trigger;
  the sheet the demo holds open closes by its Close control and by Enter on its trigger, and opens again by
  Enter. `aria-expanded` is absent once a board is closed, by design.
- All 42 pages were looked at before this stretch at 390 px in plastic and under Liquid Glass (no new
  fault). **The pages were not looked at again after the mirror changes**; those changes touch the DOM
  mirror and the open state, not what the scene draws, but that is a reading of the diff, not a look.

## What is left

In the order it was planned. The first three were promised for the pull request and are not done.

1. **Proof by pointer events is not done.** Menu and select rows, facet rows, dragging the scrollbar's
   thumb with the navigation locked, and the game map's Waypoint were to be proven with synthetic pointer
   events. The recipe is unresolved: a synthetic press (`pointerdown`, `pointerup`, `click` with
   `offsetX`/`offsetY` overridden) on a map pin did nothing, and `st.events.connected` was `null`. Keyboard
   and DOM proofs are done instead (above).
2. **Remove the `__dbgScenes` hook** (`src/docs/spatial/demo-stage.tsx`) and run
   `git grep -n "DBG\|__dbg"` until it is empty. It is uncommitted, so nothing needs reverting on the
   branch; it is only in the worktree.
3. **The final gates** before a pull request: `pnpm build` and commit `packages/cozy-ui-mcp/data.json`
   (it is stamped with the build date and holds every docs page), `pnpm contrast`, the suite in a
   never-installed checkout again, and a look at the pages after the mirror changes.
4. **Open PR A** against `main` from this branch, or from `wt/spatial-components` once it is pushed: body
   per `scripts/check-pr.mjs`, screenshots in `.github/readme`. The body has to name the test pins changed
   on the owner's behalf, the workflow-fixer commits that were kept, the merge of `main` `c2de0a7`, and the
   new surface: this stretch's (above) and the earlier one's — props `viewerDistance`, `actions`, `size`,
   `centredFrame`, `stageDistance`, `layoutAccordionRows`, `accordionHeight`, `boardRowsEnd`,
   `MeasuredBoard`, `MeasuredRow`, `lookAtWall`, `wallFloor`, `rowPlaces`, `rowSize`,
   `SPATIAL_MATERIAL.hiddenAlpha`, `STATUS_RING_SIDE`, `SpatialLayer` prop `maxHeight`, `SpatialIcon` prop
   `renderOrder`, `MAP_LAYERS`, `mapSheetHeight`, `mapLabelLineHeight`.
5. **Clean up with evidence:** the two dev servers, the read-only copy, the scratch directories and the
   browser tab listed below.
6. After the owner merges PR A: the two-stage workflow for the components that have no twin yet.

## Known gaps, not fixed

- On the mirror: `aria-controls` is not carried (a layer's node has no id); `aria-posinset` and
  `aria-setsize` of a menu's or a listbox's rows count the label and separator rows; ArrowDown on a menu's
  trigger and ArrowRight/ArrowLeft on a sub-menu's row are not carried; a select's groups have no
  `role="group"` nodes; the pager reads as a `group`, where the 2D one is a `navigation` landmark; a grid's
  members are buttons inside `role="row"`, with no `gridcell`; a tooltip's trigger gets no
  `aria-describedby`; the inventory's named group was not looked at after the group scope was added.
- Spatial game-map has no search field, filter chips, zoom or locate controls, marker actions or pan and
  zoom, where the 2D demo has them. Its place sheet is the narrow map's sheet at the foot of the view (the
  board is 384 design px wide, under the 2D rule's 560 px). Map labels and bubbles were judged at this board
  size only.
- Gradient bands on layer faces (sheet, dialog) were not compared with the 2D ones.
- Never exercised in a browser: `prefers-reduced-motion`, a real WebXR session (no device).
- Default sizes still draw content under kit size (panel, gauge); raising them is the owner's decision.

## What is running and where things are

- Dev server on port 4184 serves this worktree
  (`pnpm -C /private/tmp/cozy-ui-wt-spatial-components -s dev --port 4184 --strictPort`).
- Dev server on port 4183 serves a read-only copy for the owner, `/private/tmp/cozy-ui-wt-look`, detached
  at `8bab47d`. It was **not** moved to the newer commits, so it shows the pages before the mirror changes.
- Scratch, never committed: `/Users/khangtd/Workspace/Cabin/0xtrou/SoloEngineer/.tmp/cozy-ui-qa-shots/`
  holds the browser probes (`probe.mjs`, `capture.mjs`, `a11y.mjs` reads the mirror's DOM, `sheet.mjs`),
  the captures of all 42 pages at 390 px in both materials and the QA notes; `/tmp/cozy-ui-mut/` holds the
  mutation harness; `/tmp/cozy-ui-commit-group.sh` splits a working tree into commits by path.
  `/private/tmp` is emptied at boot.
- One controlled tab in the in-app browser, used only for QA.

## Rules from the owner that stand

- He merges; nobody else pushes to or touches `main`. He reads Vietnamese; answer short and concrete.
- No self-invented design values: everything comes from `src/tokens/tokens.json` and the 2D kit CSS,
  mirrored rule by rule with tests. Zero drei. Text by canvas texture.
- The scrollbar stands at the window's inner edge. Every list is a `SpatialList` in a `SpatialScroller`
  from the start.
- Fix directly; read-only reviewers are fine, delegating fixes is not.
- A component file writes no colour, gradient, shape, material or canvas (`tests/spatial-boundary.test.mjs`);
  arithmetic and the rule's words go in a dependency-free `<name>-state.ts`. The pull request check runs the
  tests with nothing installed.
- Commits carry the regenerated `public/r/*` and `registry.json` (`pnpm -s spatial:collect`); the hooks
  (`commit-msg`, `pre-commit`, `pre-push`) are never bypassed.
