# STATUS AND STREAMS (this section supersedes the "Batches" table and the "SOW index" further down; read it first)

Owner's rule: ONE planning pass, four Haiku at once, one review at the end, one fix pass. So the rest of the milestone is **four streams**, each one Haiku in its own worktree, running its SOWs in order from start to finish at the same time: `stream-A.md`, `stream-B.md`, `stream-C.md`, `stream-D.md` (each lists its SOWs in order and marks which are FINAL and which are specified-not-run). Opus runs SOW 52 (final integration) after the four finish.

## What is final and what is not (plainly)
- **FINAL, written and run by the architect in scratch worktrees (outputs observed and pasted in the SOW):** batch-1 SOW 01 to 09 (as amended by the batch-1 review: glob entry in SOW 09, washes/drops/shadows held to the CSS, wrap-and-centre, polled announcement), the handoff's `sow-01b-harness-hardening.md` (the touch loop ran: the old harness failed 0 of 3 twice, the hardened one passed 3 of 3 three times; a reload is reported), SOW 11 (mirror groups), 12 (wallet group), 21 (icon box), 22 (ring painter and `useSpatialNow`), 23 (rich tooltip), 24 to 28 (buff bar: state, parts, component, page, three real-mouse proofs).
- **Code run once, never drawn:** SOW 13 (price tag).
- **Specified from reading the code, NOT run (14-20, 29-51 except the buff bar):** reward chip, order board, shop, purchase dialog, crafting, daily reward, reward reveal, growth timer, day clock, season calendar, quest log, achievements, leaderboard, perk picker, skill tree (with pan and zoom), plot grid, dialogue box, game shell, game menu, the moment foundation and the nine moments, display text, cozy-frame, game-moments, the interactive card. Each names the 2D file, the CSS selectors and line ranges, the pattern twin to copy, the parts it assembles, the files to create, ordered steps, acceptance commands and one negative check. Prop lists are "every prop of the 2D `<Name>Props`, same names": the implementer reads them from the 2D file. Line ranges marked with `grep` must be located by that command. Expect these to need the review and fix pass; none of their numbers was checked against the stylesheet by me.
- Not run by anyone yet: `pnpm build`, `pnpm contrast`, the never-installed suite on the merged tree, `pnpm spatial:pointer` as a whole, a screen reader, a headset.

## Streams and who owns what (disjoint files)
| Stream | Owns (new files unless said) | Shared files it alone edits |
|---|---|---|
| A economy and mirror | currency-bar finish, `reward-state`, `reward-chip`, `price-tag*`, order-board, shop, purchase-dialog, crafting, daily-reward, reward-reveal; proofs `proofs-economy*.mjs`; handoff `harness.mjs` (01b) | `input.tsx`, `mirror-state.ts` (SOW 11), `scripts/spatial-pointer-proof.mjs` (SOW 09) |
| B time and HUD | ring-paint, use-now, buff-bar, growth-timer, day-clock, season-calendar, quest-log, achievements, leaderboard; proofs `proofs-buffs*.mjs` | `icon.tsx`, `icon-source.ts` (SOW 21), `spatial-tooltip.tsx`, `tooltip-state.ts` (SOW 23) |
| C progression, farm, story | perk-picker, skill-tree, plot-grid, dialogue-box, game-shell, game-menu; proofs `proofs-progress-*.mjs` | none |
| D moments and motion | moment foundation, the nine moments, display-text, cozy-frame, game-moments; proofs `proofs-moments-*.mjs` | `src/docs/entries/spatial/sections.ts` (SOW 40), `spatial-panel.tsx` and its docs (SOW 50) |

No generated file is kept by any stream. Entry `order` values are reserved (list below); each entry file is new. Pointer-proof modules are new files named per stream; the entry loads them by glob (SOW 09): until SOW 09 is merged, apply `ref/scripts/spatial-pointer-proof.mjs` to the base (Opus does it before dispatching).

## Dependency graph: which can start together
All four streams start at once, at the base commit. Cross-stream needs are late in the needing stream and Opus merges the needed SOW first:
- B's SOW 29 (growth-timer) needs A's SOW 13 (price tag); B's SOW 31, 32 (quest-log, achievements) need A's SOW 11 (mirror lists) and 14 (reward chip); B's 33 (leaderboard) needs SOW 11. Stream B reaches them last; until A's SOWs are merged into B's base, B stops at SOW 30/51.
- Within the streams: A: 05 to 09 (after 04, being done) then 11, 12, 13, 14, then 15 to 20 (15 needs 13, 14 and B's 22 `useSpatialNow`: if B's 22 is not merged, A uses `Date.now()` with its own interval and says so, or does 16 to 20 first). B: 21, 22, 23 are independent, then 24 to 28 in order, then 30, 51, 29, 31, 32, 33. C: no dependencies, any order (listed easiest first, skill-tree last). D: 40, 41, 47 first (foundation, display text, speed lines and flash), then 42 to 46, 50, 49, 48 last.
- Batch-1 SOW 01, 02, 03 are integrated; 04 is in progress; 10 (batch-1 integration) is superseded by SOW 52.
- Entry `order`: perk-picker 31, skill-tree 32, buff-bar 33, quest-log 50, achievements 51, daily-reward 52, plot-grid 60, growth-timer 61, day-clock 62, season-calendar 63, game-shell 70, dialogue-box 71, reward-reveal 72, game-menu 73, game-moments 80, combo-counter 84, cut-in 81, skill-charge 82, victory-banner 83, scoreboard 85, character-portrait 86, speed-lines 87, screen-flash 88, currency-bar 90, shop 91, purchase-dialog 92, crafting 93, order-board 94, leaderboard 100; "Motion & video": display-text 10, cozy-frame 20.

## Decisions taken (conviction, Decisions 1 to 6) and where they land
Moment layer pieces (flash, speed lines) carried: SOW 40, 47. game-shell as `SpatialGameShell`: SOW 38. cozy-frame page over `SpatialClock`: SOW 49. game-moments: SOW 48. interactive card: SOW 50. glob entry: SOW 09. "Motion & video": SOW 40. skill-tree pan/zoom: SOW 35. Wallet group and every 2D group: SOW 11, 12 (and each later twin uses `useSpatialGroup`).

---

# Plan: every page of the kit gets its Cozy Spatial twin (phase 1: inventory, strategy, batch 1)

_Conviction: ./conviction.md (and ../feat-enhancement-handoff/conviction.md, whose non-negotiables apply) · Repo: /home/user/cozy-ui · Branch: feat/enhancement · Base the SOWs were run on: `34694f3` (src identical to `872f9b6`)_

## Approach
- **"Goal / Done means: every slug in `COMPONENT_SECTIONS` and `GAME_SECTIONS` has a twin page or a written reason."** The tree was read slug by slug (section "Gap inventory"). 70 pages are listed; 40 are twinned or covered, 30 are real gaps; every gap is assigned to a batch below, and the pieces with no meaning in depth carry a written recommendation (section "Pieces with no obvious meaning in depth") for Opus to decide.
- **"`src/spatial/PLAYBOOK.md` is the recipe, all of it."** Every twin is the four files and a collect (state module with the rule's words, component, entry, demo, test) built from `SpatialSurface`, `SpatialText`, the layout functions, `SpatialList` in `SpatialScroller`, `SpatialLayer`; nothing is designed in 3D. Batch 1 is built exactly so and is the template for the rest (`currency-bar-state.ts` + its test that reads the stylesheet).
- **"The mirror carries the 2D role, name and state; keyboard works."** Where the mirror cannot say what the 2D component says (a `role="group"` of non-controls, `list`/`listitem`, `timer`), the gap is named in the page's notes and a foundation SOW (F4, batch 2) closes it for all twins at once, rather than every twin touching `input.tsx`.
- **"Same tactile, toy-like kit in every mode."** Found by looking, not by reading: the kit's own art draws with `stroke="var(--cz-outline)"`, which `SpatialIcon` lost in 3D (the inventory's items had no outline). SOW 01 fixes it for every twin that shows game art; without it the economy, buffs, rewards and perks would all look flat.
- **"Pointer proofs extended to every new interactive twin."** Each interactive twin gets a proof SOW placed after the handoff's `scripts/spatial-pointer/*` (SOW 09 here); they extend the harness by one module per batch and never edit another module.
- **Workflow (Sonnet architect, Haiku implementer, Sonnet reviewer, Opus integrates).** Every tricky part of batch 1 is complete code that was run in a scratch worktree (`ref/`, byte-identical to the SOW blocks); every SOW has a negative check whose failing output was observed.

## Gap inventory (confirmed against the tree, 2026-12-12)
`COMPONENT_SECTIONS` lists 36 pages (Forms 11, Simulation & controls 4, Layout 4, Overlays 5, Feedback 4, Data display 4, Navigation 2, Motion & video 2); `GAME_SECTIONS` lists 34 (Items 4, Characters and progression 4, Quests and goals 3, World 1, Farm and time 3, Story and screens 4, Moments 9, Economy 5, Social 1). `src/docs/entries/spatial-*.ts` has 42 entries (two have no 2D page: `spatial-tree`, `spatial-camera-path`). For every slug the entry `spatial-<slug>.ts` was looked for: 32 are absent.

**Covered, no work (2):**
- `card` is served by `SpatialPanel`: `spatial-panel.tsx` says "the .cz-card of the kit with real depth" and reads `.cz-card` through `layout.ts` (`CardMetrics`, `layoutCard`). One thing of the 2D page is not carried: `.cz-card--interactive` (hover rise, press sink, components.css 255-267; the 2D page has the `card-interactive` example). Recommendation: a small SOW in batch 2 (`interactive` prop on `SpatialPanel` through `useSpatialControl`); Opus decides whether the card page needs it to count.
- `toast` is served by `SpatialToaster` (`toast-state.ts`: "the .cz-toast skin", `toast()` and `toast.success` ... as sonner's). Complete.

**Real gaps (30), by the 2D rule, the parts they assemble and what they need.** Line numbers are `src/styles/components.css`; "glass N" is the count of rules in `glass.css`. Interactive = needs a pointer proof and a keyboard check. SOW counts are estimates of this plan's own granularity (state + test, parts, component, page, proof).

| Slug (2D lines) | 2D rule | Spatial parts it assembles | New foundation | Interactive | Batch | SOWs |
|---|---|---|---|---|---|---|
| currency-bar (258) | `.cz-currency*` 1608-1685, glass 1 | pill `SpatialSurface`, `SpatialIcon`, `SpatialText`, `SpatialGlyph`, `SpatialPoseGroup` | F1 icon vars, F2 text spec, F3 economy | chip button, + | **1** | 10 (pinned) |
| buff-bar (269) | `.cz-buffs*` 1910-1978, glass 2 | round `SpatialSurface`, ring painter, tooltip layer, `SpatialText` | F4 mirror roles (`list`/`listitem`), F5 ring painter, F9 rich tooltip, F11 `useNow` | buttons (`onSelect`), hover tip | 2 | 6 |
| growth-timer (188) | `.cz-timer*` 2848-2899, glass 4 | ring painter, `SpatialProgress`-like bar, `SpatialButton`, price tag | F4 (`role="timer"`), F5, F7a price tag, F11 | speed-up button | 2 | 5 |
| day-clock (430) | `.cz-clock*`, `.cz-cal*` 2903-2977, glass 2 | dial painter, `SpatialCalendar`-like day strip, `SpatialSurface` | F5, F11 | day select | 2 | 6 |
| daily-reward (197) | `.cz-daily*` 2535-2577, glass 9 | day tiles (`SpatialSurface`), `SpatialButton`, reward chips, countdown | F7b reward chip, F11 | claim | 3 | 4 |
| reward-reveal (189) | `.cz-reward*` (grep `.cz-reward`, ~38 rules), glass 4 | `SpatialDialog`, reward chips, `SpatialButton` | F7b | claim | 3 | 4 |
| order-board (230) | `.cz-orders*` 2210-2264, glass 8 | order cards, price/reward chips, `SpatialButton`, timers | F7a, F7b, F11 | deliver, discard, refresh | 3 | 4 |
| shop (420) | `.cz-shop*` 1689-1808, glass 5 | `SpatialTabs`, `SpatialList` grid of cards, price tag, `SpatialButton` | F7a | buy, category | 3 | 7 |
| purchase-dialog (407) | `.cz-purchase*` 1645-1684, glass 2 | `SpatialDialog`, quantity stepper (long press), price tag, wallet | F7a | confirm, stepper | 3 | 5 |
| crafting (344) | `.cz-craft*` 2132-2206, glass 9 | recipe `SpatialList`, detail board, queue, `SpatialTabs`, `SpatialProgress` | F7a, F11 | select, craft, collect | 3 | 7 |
| quest-log (415) | `.cz-quests*`, `.cz-qtrack*` 2356-2463, glass 11 | `SpatialTabs`, `SpatialList`, `SpatialProgress`, `SpatialDialog`, reward chips | F4, F7b, F11 | tab, claim, track, abandon | 3 | 7 |
| achievements (260) | `.cz-ach*`, `.cz-ach-toast*` 2467-2531, glass 11 | `SpatialToggleGroup`, `SpatialList` grid, `SpatialProgress`, `SpatialToaster` | F4 | filter, select | 3 | 5 |
| perk-picker (278) | `.cz-perks*` 1812-1975, glass 3 | rarity cards (as `SpatialItemCard`), `SpatialButton` x3 | F4 (radiogroup of cards) | choose, confirm, reroll, skip, double press | 4 | 5 |
| skill-tree (853) | `.cz-skill*` 1982-2129, glass 3 | node `SpatialSurface`, edge painter (`map-path.ts`), side panel, `SpatialWindow` | pan/zoom of a window (see Open questions), ring painter F5 | node press, drag-pan, wheel zoom, keys | 4 | 9 |
| leaderboard (246) | `.cz-ranks*` 2268-2341, glass 11 | `SpatialList`, `SpatialAvatar`, `SpatialTabs`, `SpatialSkeleton` | F4 (list roles) | period tab, row select, load more | 4 | 5 |
| game-menu (314) | `.cz-gamemenu*` (grep), glass 0 | `SpatialDialog`, `SpatialTabs`, `SpatialSlider`, `SpatialSwitch`, `SpatialSelect`, `SpatialToggleGroup` | none (composition) | all | 4 | 5 |
| plot-grid (384) | `.cz-plot*` 2793-2844, glass 3 | tile `SpatialSurface` grid, item drop (as the inventory's drag) | none | tile press, keys, drag an item on a tile | 5 | 6 |
| dialogue-box (253) | `.cz-dialogue*` 2602-2683, glass 9 | board `SpatialSurface`, typewriter text, portrait, choices (`SpatialButton`) | F11 (clock), text reveal | advance, choose, skip | 5 | 4 |
| game-shell (583) | `.cz-gameshell*` 2983-3169, glass 1 | stage + `SpatialLayer` anchored to the view (HUD), sheet-kind panels, dialog-kind overlay | none; decision below | panel/overlay open, close, keys | 5 | 6 |
| game-moments (page) | none (docs): `moment-core.tsx`, `lib/moments.ts` | `SpatialMomentLayer` + the scrubbed combo | F6 | clock scrubber only | 6 | 3 |
| cut-in (94) | `.cz-cutin*` 374-397, glass 0 | banner `SpatialSurface`, `SpatialBadge`, display text | F6 | no | 6 | 3 |
| skill-charge (100) | `.cz-charge*` 432-442 | radial wash, portrait, `SpatialProgress`, speed lines | F6, F5 | no | 6 | 3 |
| victory-banner (141) | `.cz-banner*` 452-458, `.cz-confetti*` 446-448 | letters (display text) with the rise/pop/bob poses, confetti (`particles.ts`) | F6 | no | 6 | 4 |
| combo-counter (61) | `.cz-combo*` 400-402 | `SpatialBadge` + scale pop | F6 | no | 6 | 2 |
| scoreboard (62) | `.cz-scoreboard*` 405-428 | card face, two scores, bump | F6 | no | 6 | 3 |
| character-portrait (145) | `.cz-portrait*` 342-365 | framed `SpatialImage`, toppers | none | no | 6 | 3 |
| speed-lines (57) | `.cz-speed-lines` 336-337 | `SpatialPaint` of radial lines on the moment layer | F6 | no | 6 | 2 |
| screen-flash (26) | `.cz-flash` 338-339 | one plane on the moment layer | F6 | no | 6 | 2 |
| display-text (36) | `.cz-display*` 300-324 | `SpatialText` with weight 900, outline stroke, wall shadow, all in em of the size | F6 text style (`letterSpacing`, em decor) | no | 6 | 3 |
| cozy-frame (66) | `.cz-frame` 328 | `SpatialClock` + `useSpatialTime` already exist | none | scrub only | 6 | 2 |

**Foundation, in the order it unblocks:** F1 `SpatialIcon` resolves `var(--cz-*)` (SOW 01); F2 `SpatialText` takes a rule's own type (SOW 02); F3 `economy-state.ts`, `game-time.ts` (SOW 03); F4 mirror roles (`list`, `listitem`, `timer`, a `group` that holds non-controls) in `input.tsx` and `mirror-state.ts`, one owner for the whole programme; F5 ring painter `ring-paint.ts` (buff ring r17/40 stroke 4.5, timer ring r18/44 stroke 5, both `pathLength=100` dashed, rotated -90 degrees) and `SpatialRing`; F7a `SpatialPriceTag` (`.cz-price*` 1597-1603), F7b `reward-state.ts` + reward chip (`.cz-rwd*` 2347-2354, copy of `reward-core.tsx`'s pure part); F9 a tooltip board with rows (name, description, meta) on `SpatialLayer kind="tooltip"`; F11 `useSpatialNow(intervalMs, enabled)` (the 2D `useNow`); F6 the moment foundation: `moment-state.ts` (a copy of `src/lib/moments.ts`, held to it as `timing.ts` is held to `timeline.ts`), `SpatialMomentLayer` (a layer in front of the camera, `at`/`scale`, reduced-motion = settled), and the display text style.

## Batches
| Batch | Contents | Foundation SOWs | Component SOWs (est.) | Total (est.) | Independent of |
|---|---|---|---|---|---|
| **1 (pinned here)** | F1, F2, F3, currency-bar | 3 | 6 + 1 integration | **10** | |
| 2 Time and HUD | F4 (2), F5 (1), F7a (1), F9 (1), F11 (1); buff-bar, growth-timer, day-clock; the `SpatialPanel` interactive prop (1) | 6 | 17 | ~24 | 3, 4, 5, 6 once F4 lands |
| 3 Rewards and economy | F7b (2); daily-reward, reward-reveal, order-board, shop, purchase-dialog, crafting, quest-log, achievements | 2 | 43 | ~46 | needs 2 (F4, F7a) |
| 4 Progression | perk-picker, skill-tree, leaderboard, game-menu | 0 | 24 | ~25 | needs 2 (F4) |
| 5 Farm and story | plot-grid, dialogue-box, game-shell | 0 | 16 | ~17 | needs 2 (F11) |
| 6 Moments and motion | F6 (5); the nine moments, display-text, cozy-frame, game-moments | 5 | 34 | ~40 | independent of 2 to 5 |

About 160 SOWs in all. Batches 3 to 5 can run in parallel with 6 once batch 2's foundation is merged. Each batch has its own architect pass, which pins its SOWs with run code as this one did; "to be written" in the SOW index below.

## Pieces with no obvious meaning in depth: decisions for Opus, with a recommendation
| Piece | 2D | Recommendation | Why |
|---|---|---|---|
| screen-flash | a full-viewport wash that spikes and fades | **Carry** as a plane on the moment layer, a fixed distance in front of the camera, whose opacity is `flashOpacity(t)`; cap the peak at what the 2D peak is, and under VR show it at half strength | It is a clock-driven opacity; the layer exists anyway (F6). A flash in front of both eyes is a comfort question, so the cap is a documented decision, not a silent one |
| speed-lines | radial streaks over the view | **Carry** as one painted plane (`SpatialPaint`) on the moment layer, edge-faded | Same layer; pure paint |
| cut-in, victory-banner, skill-charge, combo-counter, scoreboard | screen-space overlays | **Carry** on the moment layer; scoreboard and combo-counter are also usable as world pieces (`position`/`box`) | They are boards and text; only their anchor differs |
| cozy-frame | a div that sets a clock for video renders | **Carry as a page, not a new renderer**: the twin already exists as `SpatialClock` and `useSpatialTime` (`clock.tsx`, PLAYBOOK section 15). Add `spatial-cozy-frame` as a docs entry whose component file re-exports `SpatialClock`, with a scrubbing demo (a slider driving a `SpatialTree`) | Nothing in depth to draw; the page makes it discoverable and satisfies "every slug has a twin page" |
| game-moments | an overview page of the moment pieces on one timeline | **Carry** as `SpatialMomentLayer` (the component that anchors a moment to the view and gives it `at` and `scale`) with the 2D page's scrubbed combo as its demo | The container is real (`.cz-banner`, `.cz-charge` are `position: absolute; inset: 0` containers) |
| display-text | outlined heavy lettering | **Carry** (`SpatialText` with a rule-read style) | Needs F6's text work: weight 900, stroke and wall in em of the size, letter spacing |
| game-shell | a container: stage, HUD, panels, overlay | **Carry** as `SpatialGameShell`: the stage is the children, `hud` a view-anchored `SpatialLayer`, `panels` sheet-kind layers, `overlay` a dialog-kind layer | It composes layers that exist; "2D only" would leave a game without its frame. Flag the VR comfort of a view-locked HUD: `SpatialLayer anchor="view"` already stops following the head inside a real session |
| `.cz-card--interactive` | hover rise, press sink of a card | **Carry** through `SpatialPanel` (batch 2, one SOW) | The card page is otherwise covered |

None of these needs the owner (they stay inside "every slug has a twin page or a written reason"); Opus decides, and the reasons are written on each page's notes.

## Integration strategy (many parallel SOWs, shared generated files)
**What is shared.** Written by `pnpm -s spatial:collect` (`scripts/spatial-collect.mjs`, then `shadcn build`): the component block of `src/spatial/index.ts` (between `// spatial:components:start` and `:end`), `registry.json` (the foundation list of `spatial-core` and one item per page), `public/r/*` (`registry.json`, `spatial-core.json`, one `spatial-<name>.json` each), the component list and count in `README.md`, `packages/cozy-ui/README.md`. Derived at load, not written: the docs sidebar, the Spatial overview and each page's foundation list (`src/docs/entries/spatial/index.ts` globs `../spatial-*.ts`; `content.ts` takes `SPATIAL_COMPONENTS` from it), so a new entry file adds a page and a sidebar row without any edit. `packages/cozy-ui-mcp/data.json` is rebuilt by `pnpm build` (the handoff's final gate does it once at the end).

**Who regenerates, and when.**
1. An implementer never commits a generated file and never edits one. In its own worktree it runs *check-only collect* (`pnpm -s spatial:collect`, the suite, then `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`). This is needed because a new foundation file fails `tests/spatial-boundary.test.mjs` ("the registry carries each foundation file") and `tests/spatial-collect.test.mjs` until collect has run: observed, in a tree with SOW 04 to 06 applied and no collect. The demo of a page also imports its component from `@/spatial`, which exists only after collect.
2. Exactly one SOW per batch (the integration SOW, 10 for batch 1) runs `pnpm -s spatial:collect` on the merged tree, then every gate (typecheck, suite, contrast, the never-installed suite, `pnpm build`, `pnpm spatial:pointer`), and is the only one whose diff holds generated files. Opus commits that diff in the batch's last commit.
3. The final integration of the whole programme re-runs collect once more and `pnpm spatial:check` (exit 0, "everything is in step").

**How worktrees merge without conflicts.** (a) Each SOW names the files it creates or edits; no file is named by two SOWs of a batch except where one SOW *appends* to a file the previous one created (SOW 07 appends to SOW 05's test) and says "depends on". (b) A new file is the only way a component is added: four files plus a proof module, each created by one SOW. (c) A shared foundation file (`input.tsx`, `mirror-state.ts`, `text-style.ts`, `icon.tsx`, `paint.ts`) is edited by exactly one SOW per programme, listed in the batch that owns it; no twin SOW edits one. (d) The entry file `scripts/spatial-pointer-proof.mjs` is the one place every proof SOW would touch: recommendation to the handoff track, make it load `scripts/spatial-pointer/proofs-*.mjs` by glob, then no proof SOW edits it (SOW 09 step 2 is then skipped). (e) Entry `order` values are reserved per twin (table below), so `spatial-collect` never reports two pages with one order in one section. (f) Worktrees start from one base commit; Opus merges by copying each SOW's listed files (or applying its `git diff`), in dependency order, which is conflict-free by (a) to (c).

**Entry `order` values reserved in "Game kit"** (existing: game-map 10, item-info 20, character-info 30, inventory 40, item-card 41, gallery 42): perk-picker 31, skill-tree 32, buff-bar 33, quest-log 50, achievements 51, daily-reward 52, plot-grid 60, growth-timer 61, day-clock 62, game-shell 70, dialogue-box 71, reward-reveal 72, game-menu 73, game-moments 80, cut-in 81, skill-charge 82, victory-banner 83, combo-counter 84, scoreboard 85, character-portrait 86, speed-lines 87, screen-flash 88, currency-bar 90, shop 91, purchase-dialog 92, crafting 93, order-board 94, leaderboard 100. display-text and cozy-frame: a new section "Motion & video" added to `SPATIAL_SECTION_ORDER` (`src/docs/entries/spatial/sections.ts`), orders 10 and 20, by the batch-6 foundation SOW (the only SOW to edit that file).

**Traps found while running this (every one is in the SOWs that meet it).**
- Two vite servers on one `node_modules` (the worktrees symlink it) rewrite `node_modules/.vite` under each other and under the owner's 4184: use `tools/vite.sow.config.ts` (a `cacheDir` of its own).
- `pnpm` in a worktree whose `node_modules` is a symlink prints "installing dependencies ... not a real directory" and then runs the script anyway; judge by the script's output and exit code.
- `plastic.declaration(sel, "animation")` is the *last* rule's value and the reduced-motion rules end with `animation: none`: tests read animations with `declares`.
- `useSpatialFrame()` is null outside a `SpatialSurface`: anything that places by the frame is a component inside the surface (`At`).
- A pointer proof's lookup by `label` also matches a pressable nested in the labelled component (the chip holds the +): use `nth`.
- A canvas screenshot takes about a second: a transient animation (a delta, a shake) is gone; lengthen it in the worktree for the check only.
- `tests/spatial-boundary.test.mjs` forbids `rgb(`/`#hex`/`getContext(` in `components/*.tsx`; the glass drop of the chip is the existing `GLASS_FLOAT`, the rest is in foundation modules.

## Architecture (batch 1)
```
src/spatial/icon-source.ts      + resolveSvgVars (SOW 01)             src/spatial/icon.tsx   resolves with the theme's `read`
src/spatial/text-style.ts       + SpatialTextSpec (SOW 02)            src/spatial/text.tsx   takes a role or a style
src/spatial/economy-state.ts    Currency/Wallet/Price, formatAmount, canAfford, spend, priceLabel   (SOW 03)
src/spatial/game-time.ts        formatDuration                                                      (SOW 03)
src/spatial/currency-bar-state.ts   the rule's em lengths, layoutChip, layoutCurrencyBar, countAt, deltas, labels (SOW 04)
src/spatial/currency-bar-paint.ts   paintCap                                                       (SOW 04)
src/spatial/currency-bar-parts.tsx  useCount, DeltaPill, At, AddButton, ChipBody                    (SOW 06)
src/spatial/components/spatial-currency-bar.tsx   Chip, SelectableChip, SpatialCurrencyBar          (SOW 07)
src/docs/entries/spatial-currency-bar.ts, src/docs/examples/spatial-currency-bar-demo.tsx           (SOW 08)
scripts/spatial-pointer/proofs-economy.mjs                                                          (SOW 09)
tests/spatial-{icon-vars,text-spec,economy,game-time,currency-bar}.test.mjs
```
Dependencies: 04 needs 03; 05 needs 04; 06 needs 01, 02, 04; 07 needs 01 to 06; 08 needs 07; 09 needs 08 and the handoff harness; 10 needs all. The component imports only React, `@/components/ui/economy-core` (the kit's currencies), foundation modules and its parts, as `tests/spatial-boundary.test.mjs` requires; `currency-bar-parts.tsx` is a foundation module (it holds `ChipBody`, which paints the face) so the component file holds no look.

### Public API (batch 1)
```ts
// icon-source.ts
export function resolveSvgVars(svg: string, resolve: (name: string) => string | null | undefined): string;
// text-style.ts
export type SpatialTextSpec = SpatialTextVariant | SpatialTextStyle;   // SpatialText variant?: SpatialTextSpec; useSpatialMeasure()(text, variant: SpatialTextSpec, maxWidth?)
// economy-state.ts / game-time.ts: see SOW 03
// spatial-currency-bar.tsx
export type SpatialCurrencyBarProps = {
  id?: string; wallet: Record<string, number>; currencies?: Record<string, Currency>; show?: string[];
  onAdd?: (id: string) => void; addable?: string[]; caps?: Record<string, number>;
  highlight?: string | null; onHighlightEnd?: (id: string) => void; compact?: boolean;
  size?: "sm" | "md" | "lg"; orientation?: "horizontal" | "vertical"; onCurrencySelect?: (id: string) => void;
  labels?: Partial<CurrencyBarLabels>; material?: CozySpatialMaterial;
  position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; box?: SpatialBox; lift?: number;
};
export { SpatialCurrencyBar };
```

## Repository rules that apply
| Rule | Where enforced | How this plan meets it |
|---|---|---|
| A component is four files and a collect; done is PLAYBOOK section 12 | PLAYBOOK 10, 12; `spatial-collect.mjs` | SOW 04-08 create exactly these; collect run by SOW 10 |
| No colour, gradient, canvas or material in a component; imports only React, three, fiber, `@/components/ui/*`, `../module`, `./spatial-*` | `tests/spatial-boundary.test.mjs` | the face, the well, the cap are in `currency-bar-parts.tsx`/`-paint.ts`; the glass drop is `GLASS_FLOAT`; SOW 07 runs the boundary test; its own negative test checks no literal in component or parts |
| Every list a `SpatialList` in a `SpatialScroller` | PLAYBOOK 4 | the wallet is a bar of a handful of chips, not a list; the test says so (and every later list twin follows the rule) |
| Tests run with no `node_modules` | `.github/workflows/pr.yml`, `tests/dependency-free.test.mjs` | every module a test imports is dependency-free; the 2D parity tests slice the 2D function's source (`stripTypeScriptTypes`, Node >= 22.13) instead of importing a React module |
| Nothing retyped by hand; the rule is read | PLAYBOOK 1 | `plastic.declares` for every em and word; weights are tokens (`weightHeavy` 800, asserted) |
| Mirror: the 2D role, name, state; keyboard | PLAYBOOK 8 | buttons and statuses registered; the group gap is named (see Risks) |
| Regenerated `public/r/*` and `registry.json` committed; never hand-edited | conviction, PLAYBOOK 10 | integration SOW only |
| No new dependency; Playwright pre-installed | conviction | none added |
| Husky, DEC-010 identity and trailers, never `main` | conviction | SOWs say "leave uncommitted"; Opus commits |

## Risks and judgment calls
- **A chip is as wide as its final amount.** The 2D chip grows with its digits while it counts; a bar that re-lays itself every frame would shift. Chosen: lay out for the final amount, count inside. Alternative rejected: re-layout each frame (jitter, texture rebuilds). Written in the page's notes.
- **Mirror gap (the riskiest design assumption).** The 2D `role="group"` "Wallet" is not carried: the mirror's group node holds press-kind controls only, so a bar of statuses cannot be inside one. Chosen: ship with the gap named on the page (a status per chip, buttons for pressable ones) and close it in F4 for all twins, instead of editing `input.tsx` from a component SOW. If Opus wants the group now, F4 moves into batch 1 (about 2 SOWs, owner of `input.tsx`).
- **Status chip announces on a settle of 500 ms, as the 2D region does.** The announcement is a second `status` item for a pressable chip; a screen reader may not announce an element that is inserted. Not verified with a screen reader (no device).
- **Icon var resolution changes existing twins' look** (inventory, item card, gallery: the art gets its outline back). That is the 2D look; but it is a visible change to pages already accepted. Opus should look at `spatial-inventory`, `-item-card`, `-gallery`, `-item-info`, `-character-info` once (the SOW 01 screenshot shows the inventory).
- **`stripTypeScriptTypes`** is experimental in Node 22 (no warning observed on 22.23.5) and needs 22.13+; the PR workflow pins `node-version: 22`. Alternative rejected: a copy with no parity test (drifts).
- **Pointer proofs depend on a prop name** (`label`) the lookup uses: `SelectableChip`, `AddButton` carry it; a rename makes the proofs FAIL ("nothing pressable"), not pass.
- **Size of SOW 06 and 07:** 327 and 329 lines of which most is a verbatim file (276 and 249 lines of code); the rule "about 400" holds, the code cannot be split further without splitting a component across two worktrees.
- **Hover and press of the chip's main part** is a wash read from the rule (7% and 12% of `--cz-text`); it was not seen in a screenshot (a screenshot takes longer than the hover). Proven by the pointer proof only for the press path.

## Open questions
- For Opus: the nine recommendations in "Pieces with no obvious meaning in depth" (all inside the conviction).
- For Opus/handoff track: make `scripts/spatial-pointer-proof.mjs` load `proofs-*.mjs` by glob (removes the one shared edit of every proof SOW).
- For Opus: skill-tree pan and zoom. The 2D tree pans by pointer drag and zooms by wheel and buttons; the game map twin carries neither (HANDOFF "Known gaps"). Recommendation: carry it with a `SpatialWindow` whose content is translated and scaled by the same pointer-drag the scroller already implements, scoped to batch 4's first skill-tree SOW; if that proves too costly, ship the tree fitted to its window with the zoom buttons only and say so.
- For Opus: add the "Motion & video" section to `SPATIAL_SECTION_ORDER`, or put display-text and cozy-frame under "Components"? Recommendation: the new section, so a 2D page and its twin sit under the same title (the file's own comment says so).

## SOW index
| # | Title | Depends on | Parallel-safe | Size |
|---|---|---|---|---|
| 01 | `SpatialIcon` writes out `var(--cz-*)` (F1) | none | yes (own files) | S (~25 lines + test 38) |
| 02 | `SpatialText` takes a rule's own type (F2) | none | yes | S (~12 lines + test 29) |
| 03 | `economy-state.ts`, `game-time.ts` and their parity tests (F3) | none | yes | M (4 files, 175 lines) |
| 04 | Wallet bar state and cap painter | 03 | no with 05-07 | M (262 lines) |
| 05 | Wallet bar state test (reads the stylesheet) | 04 | no with 04, 07 | M (198 lines) |
| 06 | Wallet chip parts: count, delta, +, `At`, `ChipBody` | 01, 02, 04 | no with 07 | M (276 lines) |
| 07 | `SpatialCurrencyBar` component + component tests | 01-06 | no | M (249 + 21 lines) |
| 08 | Docs page: entry and demo; collect, gates, four views | 07 | no | S (112 lines) |
| 09 | Pointer proofs for the wallet (after the handoff harness) | 08, handoff SOW 01 | no (edits the proof entry) | S (46 lines) |
| 10 | Batch 1 integration: collect, every gate | 01-09 | no | S (no code) |
| 11+ | Batches 2 to 6 | | | to be written, one architect pass per batch |

Order to run: 01, 02, 03 in parallel; 04; 05 and 06 in parallel (06 needs 01, 02, 04); 07; 08; 09; 10.

## What was run (so a reviewer can re-run it)
Scratch worktrees of `34694f3` (never the real tree), one dev server on 4190/4191 with its own vite cache. In a fresh worktree the `ref/` files were applied SOW by SOW: tests 7, 7, 7, 10, 12 as the SOWs say; `npx tsc -b` empty; collect; the full suite `# tests 623 / # pass 622 / # fail 0 / # skipped 1` (597 before, 26 new tests); `spatial-collect --check` "43 Spatial components, 100 foundation files, 113 component pages, everything is in step". The page was read in plastic and glass at 1280 and 390 px, vertical and horizontal, with the delta pill, the alert and the + (screenshots read); three real-mouse pointer proofs pass against the dev server; the negative of each SOW was run and its failing output pasted. Not run: `pnpm build`, `pnpm contrast` (SOW 10), a screen reader, a headset.
