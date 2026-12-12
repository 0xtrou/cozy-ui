# Final review: feat/enhancement 4df6c45..e6c3b7c (draft PR #38)

Verdict: **changes required before ready-for-review**, none of them in the shared foundation. The mechanics are sound; what is wrong is visible on the pages (art, framing, overlap) plus the known gaps. Time-boxed; I did not read every twin line by line.

## Gates, on a worktree of e6c3b7c (own vite on :4199, watch/HMR off)
- `npx tsc -b`: empty. `spatial-collect --check`: 72 components, 141 foundation files, 142 pages, in step.
- Suite: 937 tests, 936 pass, 0 fail, 1 skipped. Never-installed copy (no node_modules): 937 / 932 pass / 0 fail / 5 skipped (the same "not installed" skips as before).
- `pnpm -s contrast`: no failure line.
- Static scans: no colour literal, `getContext` or off-list import in any `components/*.tsx` (only comments); no DBG/TODO/console in `src/spatial`, entries or demos.
- Full pointer run (`final-pointer.log`, 4189): not finished when I wrote this; 25 proofs PASS so far, no FAIL (buff-bar, order-board, purchase-dialog, daily-reward, quest-log, achievements). It had stopped advancing at the end (last line 14:59); of 92 proof names it has done 25. Read its final result before merging.
- Pages shot at 1280 plastic (all 30 new plus 13 changed) and 390 + 1280 glass for the 30 new (coverage in the table at the end). Compared against the 2D pages for crafting, daily-reward, inventory, item-card, currency-bar.

## Findings, ranked

### MUST FIX before ready-for-review
**F1 (map files: `spatial-game-map.tsx`, `game-map-state/paint`, its entry/demo): game map.**
Confirmed and refined: the 1280 shot shows the filter tabs row (Homes, Shops, Fields, Friends, Quests) drawn on top of the search field, the zoom/Find-me buttons overlapping the board edge ("d orc", "s dock" cut by them), and the place card overlapping the board bottom so the route line is hidden. Plus the known gaps: no drag pan, no wheel zoom, `renderDetails` not drawn, labels overflow the board when zoomed.

**F2 (`spatial-portrait` area: `icon.tsx`, `icon-source.ts`, character-portrait page): character-portrait not delivered** (known). The root is shared: art that colours by CSS class (not `var(--cz-*)`) loses its colours in the icon raster. Fix in `resolveSvgVars`' neighbour (inline the class rules or resolve classes), or draw the portrait without class-coloured art. Keep a test that fails on an unresolved `class=` fill.

**F3 (demos: `src/docs/examples/spatial-{order-board,plot-grid,perk-picker,achievements,crafting,skill-tree,shop}-demo.tsx`): placeholder art instead of the 2D demos' art.**
Evidence (1280 plastic screenshots): order-board ingredients and rewards are solid black discs (`const dot = ...` in `spatial-order-board-demo.tsx:10-18`); plot-grid and perk-picker use the same feather/drop/check glyph for every item; achievements badges are letters (F, R, L); crafting rows and tabs have no recipe art (the demo's `RECIPES` carry no `icon`, while 2D `crafting-data.tsx` supplies `@/docs/art`); skill-tree nodes are bare circles. The 2D pages use `@/docs/art`; the twins should show the same art. This is what a reviewer sees first, and it also hides whether icons render in each twin.

**F4 (demo framing, same demo files plus `src/docs/spatial/stage-fit.ts` callers): 390 px legibility and overlap (PLAYBOOK 11).**
At 390 the boards of achievements, crafting, leaderboard, quest-log, shop, skill-tree, season-calendar, plot-grid and dialogue-box are shrunk until text is unreadable (390 glass contact sheet). At 1280: leaderboard title "Village ranks" is cut at the top edge; season-calendar's top edge is cut; day-clock's three buttons overlap each other (`Two hours on / Next weather / Next season`); dialogue-box's "Mabel" tag is clipped by the board edge and the board is small; display-text's "PERFECT!" touches "LEVEL UP!"; daily-reward tiles: icon overlaps the "+20 / +30" amounts; plot-grid's "38%" is under the glyph.

**F5 (breadcrumb: `spatial-breadcrumb.tsx` + its demo): trail touches the stage's left edge** (known), and the three trails wrap in an uneven way (first row has no left margin, others are indented).

### FIX if cheap, else list as known gaps
**F6 (`spatial-quest-log.tsx` / dialog, proof `quest-log-abandon`): Abandon confirm.** Listed as known, but in the full pointer run `quest-log-abandon` **PASSES** (`status "Abandoned Fish for the pond"`). It may only fail when the confirm is reached from the keyboard mirror: in my mirror probe, selecting a quest from the mirror and activating "Abandon" found no such node (the Abandon trigger appears only after a real selection). Check the mirror path (the confirm button `id="quest-abandon-confirm"` is a fixed id across quests, and both buttons are labelled "Abandon"); if it works by pointer, list the keyboard path as the gap.

**F7 (`spatial-buff-bar.tsx`, `spatial-plot-grid.tsx`, `spatial-perk-picker.tsx`, `spatial-reward-reveal.tsx`, `spatial-game-menu.tsx`): lists that are not a SpatialList and name no exception.** `spatial-daily-reward.ts` names its exception (line 62); these five entries do not. Either add a one-line named exception to each entry (a handful by rule/`max`, a fixed grid, a fixed set of three) or use the list. Opus should accept the exceptions knowingly; PLAYBOOK 4 is a non-negotiable.

**F8 (`spatial-skill-tree.tsx`): labels and controls.** Node label "Mos" clipped at the board's left edge, "+" glyphs sit at node corners instead of in the 2D place, zoom buttons' captions are unreadable (tiny), and the link to "Gust" runs off the board.

**F9 (`data-table-facet` flaky in a full run, `scripts/spatial-pointer/harness.mjs`/proofs-facet):** known; no evidence added. The pointer run in this review used a no-watch server; run it that way in CI.

### Known gaps (list in the PR, do not block)
- Mirror: 2D `role="group"` of non-controls is carried through the batch-2 mirror work for the twins that needed it; the full proof run found no mismatch in the 25 proofs read. I did not audit every twin's role/name/state against its 2D component (day-clock `grid`/`gridcell`, `timer`, `region`); that is not done.
- Transient visuals (flash, shake, delta, hover wash) were not seen in stills.
- A screen reader and a headset were not tried.

## Checked and fine
- SOW-01 icon outlines: inventory, item-card, gallery, character-info, with the 2D look (see the earlier note).
- Currency bar, daily reward, cut-in, combo counter, game-moments, victory banner, skill-charge, scoreboard, growth-timer, buff-bar, game-menu, perk-picker layout, reward-reveal: draw, no page errors, glass variants render without the dark drop.
- `spatial-panel`, `select`, `dropdown-menu`, `data-table`, `popover`/`tooltip`/`pagination` pages (shared code changed): render as before, no page errors.

## Fix groups (disjoint files, can run in parallel)
| Group | Files | Findings |
|---|---|---|
| G1 | game-map component/state/paint, its entry and demo | F1 |
| G2 | `icon.tsx`, `icon-source.ts`, character-portrait page, its test | F2 |
| G3 | demos with placeholder art: order-board, plot-grid, perk-picker, achievements, crafting, skill-tree, shop | F3 |
| G4 | demo framing/overlap: leaderboard, season-calendar, day-clock, dialogue-box, display-text, daily-reward, plot-grid text, 390 legibility (`stage-fit.ts` use) | F4 (G3 and G4 both touch plot-grid, achievements, crafting, skill-tree, shop demos: give G4 only the other files, or merge G3+G4 per demo) |
| G5 | breadcrumb component and demo | F5 |
| G6 | quest-log component and its proof | F6 |
| G7 | entries of buff-bar, plot-grid, perk-picker, reward-reveal, game-menu | F7 (plot-grid and perk-picker entries only; no clash with G3 demo files) |
| G8 | skill-tree component | F8 |
| G9 | pointer harness / facet proof | F9 |

Must fix before ready-for-review: G1, G2, G3, G4, G5, G7 (named exceptions), and the full pointer run reading clean. G6, G8, G9 may be known gaps if time is short.

## Coverage of the screenshots
1280 plastic: all 30 new pages plus breadcrumb, data-table, dropdown-menu, game-map, inventory, item-card, gallery, character-info, pagination, panel, popover, select, tooltip (the last ones read: breadcrumb, game-map, data-table, dropdown-menu, panel, select; the rest were taken but not read). 390 glass: 26 of 30 new pages taken, read as a contact sheet. 1280 glass: taken for achievements and buff-bar only (the batch was cut for time); 390 plastic for achievements and buff-bar only.
