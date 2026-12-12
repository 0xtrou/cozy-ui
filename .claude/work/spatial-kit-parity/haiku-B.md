# Haiku B: time and HUD, the buff bar, the shop, the lists (leaderboard, achievements, quest log), the character portrait

**Read the common rules (sections 0 to 5, at the foot of this file) BEFORE task 1: they hold the setup commands, the way every twin is built, the gate script, the waiting convention and the report format. Everything below the title is yours; nothing here depends on any other document, though each task names the SOW file under `.claude/work/spatial-kit-parity/` whose code you copy or read.**

Worktree `/home/user/cozy-ui-B`, dev server 4192, pointer proofs `SPATIAL_POINTER_PORT=4196`. Letter X = B, N = 1.

You OWN: `src/spatial/icon.tsx`, `src/spatial/icon-source.ts`, `src/spatial/components/spatial-tooltip.tsx`, `src/spatial/tooltip-state.ts`, their tests (`tests/spatial-icon*.test.mjs`, `tests/spatial-tooltip.test.mjs`), and everything NEW you create for: buff-bar, day-clock, season-calendar, growth-timer, shop, character-portrait, leaderboard, achievements, quest-log. Your proof modules: `scripts/spatial-pointer/proofs-buffs.mjs`, `proofs-hud.mjs`.
Already in BASE (read, do not redo): the mirror foundation (`useSpatialNote`, `useSpatialGroup` with roles `list`, `listitem`, `timer`, `group`...), `price-tag.tsx` (`SpatialPriceTag`), `use-now.ts` (`useSpatialNow`), `ring-paint.ts` (`paintRing`), `economy-state.ts`, `game-time.ts`, the hardened harness, the proofs glob entry.
Stream A owns `input.tsx` / `mirror-state.ts` / `layer*.ts` / `spatial-dialog.tsx` etc.: never edit them. (Stream A may send you a tooltip patch through Opus: ignore it, it is not your business.)

---

## B1. Icon box (SOW 21, FINAL)

Apply `sow-21-icon-box.md` verbatim (patches in `ref2/src/spatial/icon-source.ts.patch`, `icon.tsx.patch`, `ref2/tests/spatial-icon-vars.test.mjs.patch`, `spatial-icon.test.mjs.patch`, new test `ref2/tests/spatial-icon-box.test.mjs`): `SpatialIcon` gets a `height` so a 2D svg of another ratio (the day clock's 200x120 sky, a map, a banner) is drawn by the browser from the 2D component. Prove: the three icon tests, gate script, then re-shoot `spatial-inventory` and `spatial-item-card` at 1280 plastic once and confirm nothing changed (report).

## B2. Rich tooltip (SOW 23, FINAL)

Apply `sow-23-rich-tooltip.md` verbatim (`ref2/src/spatial/tooltip-state.ts.patch`, `ref2/src/spatial/components/spatial-tooltip.tsx.patch`, `ref2/tests/spatial-tooltip.test.mjs.patch`): a tooltip can hold a rich body (title, lines, tags), laid out by `layoutTip`. Prove: `tests/spatial-tooltip.test.mjs` green, gate script, re-shoot `spatial-tooltip` (1280, plastic and glass), read it against `/docs/components/tooltip`.

## B3. Buff bar (SOW 24, 25, 26, 27, 28: all FINAL; the code is in the SOWs and `ref2/`)

Run in this order, copying verbatim: `sow-24-buff-bar-state.md` (`src/spatial/buff-bar-state.ts`, `tests/spatial-buff-bar.test.mjs`), `sow-25-buff-bar-parts.md` (`src/spatial/buff-bar-parts.tsx`), `sow-26-buff-bar-component.md` (`src/spatial/components/spatial-buff-bar.tsx`, appends to the test), `sow-27-buff-bar-page.md` (entry order 33 + `spatial-buff-bar-demo.tsx`), `sow-28-buff-bar-proofs.md` (`scripts/spatial-pointer/proofs-buffs.mjs`: three real-mouse proofs).
- 2D: `src/components/ui/buff-bar.tsx` (269), `.cz-buffs*` components.css 1910-1978, 2 glass rules.
- API: `SpatialBuffBar({ id?, buffs, onExpire?, onSelect?, max?, size?, orientation?, sort?, emptyText?, labels?, material?, position?, rotation?, scale?, box?, lift? })` (`ref2/src/spatial/components/spatial-buff-bar.tsx` lines 43-).
- Prove: `SPATIAL_POINTER_PORT=4196 pnpm spatial:pointer` with `SPATIAL_POINTER_ONLY=` the proofs the SOW names: all PASS; four views; `dom.cjs` shows a `list` of `listitem`s.

## B4. Day clock (SOW 30, NEW)

- 2D: `src/components/ui/day-clock.tsx` (430 lines; the `DayClock` part, NOT `SeasonCalendar`, which is B5); CSS `.cz-clock*` components.css 2903-2977, 2 glass rules (`grep -n cz-clock src/styles/glass.css`).
- What it is: the SKY is the 2D component's own `<svg viewBox="0 0 200 120">`: draw it through `SpatialIcon` with `height` (B1) given `<DayClock .../>` (the first `<svg` it renders; `svgIn` in `icon-source.ts` finds it); readout text; season and weather tags using the 2D `SeasonIcon` and `WeatherIcon` (exported by `day-clock.tsx`) through `SpatialIcon`. Animations (twinkle, drift, rain, flash) are NOT carried: the sky is a still picture redrawn when `minutes` changes; say so in the notes.
- Copy the PURE functions (`formatTime`, `daylight`, `skyColors` are private in the 2D file: copy to `day-clock-state.ts`, test by slicing the 2D source as `tests/spatial-game-time.test.mjs` does).
- Twin: `spatial-status-indicator.tsx` (pills), `spatial-badge.tsx`. Mirror: a `group` named `${labels.clock}: ${spoken}`.
- API: `SpatialDayClock`, every prop of 2D `DayClockProps`, same names.
- Create: `src/spatial/day-clock-state.ts`, `src/spatial/components/spatial-day-clock.tsx`, entry `spatial-day-clock.ts` (order 62, `section: "Game kit"`), `src/docs/examples/spatial-day-clock-demo.tsx`, `tests/spatial-day-clock.test.mjs`. No pointer proof (not interactive); `dom.cjs` shows the group.

## B5. Season calendar (SOW 51, NEW)

- 2D: `src/components/ui/day-clock.tsx`, `SeasonCalendar` (from the line `/* ---------- SeasonCalendar ---------- */` to the end, about 160 lines); CSS `.cz-cal*` (`grep -n '\.cz-cal' src/styles/components.css`, about 2936-2975) and its glass rules.
- Twin: `spatial-calendar.tsx` (grid of days in a list, keyboard roving), `spatial-badge.tsx`. Parts: month grid (`layoutGrid`), today and past days styled by the rule, event marks (festival `--cz-reward`, birthday `--cz-primary`, market `--cz-info`), the selected day's events as a `SpatialList` in a `SpatialScroller`, heading.
- API: `SpatialSeasonCalendar`, props as 2D `SeasonCalendarProps`: `day`, `season`, `year`, `daysInSeason`, `weekdays`, `startWeekday`, `events`, `selectedDay`, `defaultSelectedDay`, `onSelectDay`, `title`, `showList`, `labels`, `clockLabels`. An event's `icon` is a node or an image URL.
- Create: `src/spatial/season-calendar-state.ts`, `spatial-season-calendar.tsx`, entry (order 63) + demo, test.
- Proof (`proofs-hud.mjs`): `season-calendar-select-day` (press a day: the status line names it and the events list changes).

## B6. Growth timer (SOW 29, NEW)

- 2D: `src/components/ui/growth-timer.tsx` (188; imports button, economy-core, game-core, glyphs); CSS `.cz-timer*` 2848-2899, 4 glass rules.
- Variants ring / bar / chip; ring painted by `paintRing` (BASE; ring dash when paused `[4, 3.2]`, see `ring-paint.ts`); speed-up `SpatialButton` with a `SpatialPriceTag` (BASE); done pop (`cz-pop`). Twin: `spatial-progress.tsx` (bar), `buff-bar-parts.tsx` (ring, from B3), `spatial-button.tsx`.
- Mirror: a `timer` group named `${label}: ${spoken}` holding the speed-up button. `onComplete` fires once per end time and not for a timer already over when first shown (copy the 2D `track` logic with a test).
- API: `SpatialGrowthTimer`, every prop of 2D `GrowthTimerProps`.
- Create: state, component, entry (order 61) + demo, test. Proof: `growth-timer-speedup` (press speed-up: status changes).

## B7. Shop (SOW 16, NEW)

- 2D: `src/components/ui/shop.tsx` (420; imports economy-core, game-core); CSS `.cz-shop*` 1689-1808, 5 glass rules.
- Twin: `spatial-gallery.tsx` (grid of cards in a list + tabs), `spatial-tabs.tsx`. Parts: `SpatialTabs` (categories, `tablist`), `SpatialList` grid of cards in a `SpatialScroller` (`autoFill` / `layoutGrid`), `SpatialPriceTag` (BASE), `SpatialButton`, rarity edge (`rarityColour` of `item-info-state.ts`). A card that cannot be afforded shows the danger price (`wallet`) and its buy button is disabled (`aria-disabled`).
- API: `SpatialShop`, every prop of 2D `ShopProps` (`onBuy`, ...).
- Create: state, component, entry (order 91) + demo, test. Proofs: `shop-category` (press a tab: the list changes), `shop-buy` (press buy on an affordable card: status changes), `shop-buy-disabled` (an unaffordable buy does not change the status).

## B8. Character portrait (SOW 46, NEW)

- 2D: `src/components/ui/character-portrait.tsx` (145); CSS `.cz-portrait*` 342-365. READ `src/spatial/character-state.ts` first: the character sheet's portrait is the same rule family; reuse its exports (`GLASS_FLOAT`, the portrait words) before writing new ones.
- Twin: `spatial-avatar.tsx`, `spatial-character-info.tsx`. A framed `SpatialImage` with the 2D `toppers` prop.
- API: `SpatialCharacterPortrait`, every prop of 2D `CharacterPortraitProps`. Static, not interactive.
- Create: `src/spatial/portrait-state.ts` only if `character-state.ts` lacks words, `spatial-character-portrait.tsx`, entry (order 86) + demo, test.

## B9. Leaderboard (SOW 33, NEW)

- 2D: `src/components/ui/leaderboard.tsx` (246; imports game-core); CSS `.cz-ranks*` 2268-2341, 11 glass rules.
- Twin: `spatial-table.tsx` / `spatial-data-table.tsx` (rows in a list), `spatial-avatar.tsx`, `spatial-tabs.tsx`, `spatial-skeleton.tsx`. Parts: podium, `SpatialList` rows, `SpatialAvatar`, period tabs, load-more, skeleton rows. Mirror: a `list` of `listitem`s (role from the mirror foundation).
- API: `SpatialLeaderboard`, every prop of 2D `LeaderboardProps`.
- Create: state, component, entry (order 100) + demo, test. Proofs: `leaderboard-period` (press a period tab), `leaderboard-select` (press a row), `leaderboard-load-more`.

## B10. Achievements (SOW 32, NEW)

- 2D: `src/components/ui/achievements.tsx` (260; imports game-core, toggle-group); CSS `.cz-ach*`, `.cz-ach-toast*` 2467-2531, 11 glass rules.
- Twin: `spatial-toggle-group.tsx` (filter), `spatial-gallery.tsx` (badge grid), `spatial-toaster.tsx` (the unlock toast through `toast()` of `SpatialToaster`). Parts: filter `SpatialToggleGroup`, badge grid in a `SpatialList` in a `SpatialScroller`, `SpatialProgress`.
- API: `SpatialAchievements`, every prop of 2D `AchievementsProps`.
- Create: state, component, entry (order 51) + demo, test. Proofs: `achievements-filter`, `achievements-select`.

## B11. Quest log (SOW 31, NEW; LAST; needs stream A's reward chip)

Before starting: `ls /tmp/cozy-parity/A-reward-chip.done`. If missing, wait by re-checking after each gate of your own tasks (do your leftovers first). When present, copy these from `/home/user/cozy-ui-A/` into your tree (BORROWED): `src/spatial/reward-state.ts`, `src/spatial/reward-chip.tsx`, `tests/spatial-reward-chip.test.mjs`.
- 2D: `src/components/ui/quest-log.tsx` (415; imports button, dialog, economy-core, game-core, glyphs, reward-core, tabs); CSS `.cz-quests*`, `.cz-qtrack*` 2356-2463, 11 glass rules.
- Twin: `spatial-tabs.tsx`, `spatial-dialog.tsx` (the abandon confirm), `spatial-progress.tsx`, `spatial-inventory.tsx` (list). Parts: `SpatialTabs`, quests as a `SpatialList`, `SpatialProgress`, `SpatialRewardChip` (borrowed), `SpatialDialog`, the tracker chip row. (`SpatialDialog` is stream A's file: use it, never edit it.)
- API: `SpatialQuestLog`, every prop of 2D `QuestLogProps`.
- Create: state, component, entry (order 50) + demo, test. Proofs: `quest-log-tab`, `quest-log-claim`, `quest-log-track`, `quest-log-abandon` (opens the confirm; confirm changes status).

---

## Wrap-up for B

Full `SPATIAL_POINTER_PORT=4196 pnpm spatial:pointer` once (all PASS), gate script, never-installed check. In the report list the pages Opus must look at: every new page, plus `spatial-inventory`, `spatial-item-card`, `spatial-gallery`, `spatial-item-info`, `spatial-character-info`, `spatial-tooltip` (B1 and B2 change shared drawing).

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
git -C /home/user/cozy-ui worktree add /home/user/cozy-ui-B --detach BASE
ln -s /home/user/cozy-ui/node_modules /home/user/cozy-ui-B/node_modules
cd /home/user/cozy-ui-B
cp .claude/work/spatial-kit-parity/tools/vite.sow.config.ts ./vite.sow.config.ts      # never commit
mkdir -p /tmp/cozy-parity
```
Work ONLY inside `/home/user/cozy-ui-B`. Ports: dev server `4191+N`, pointer proofs `SPATIAL_POINTER_PORT=4195+N`.

```
# dev server (leave it running in the background while you work; stop only the one you started, by its pid)
VITE_CONFIG_NATIVE_IGNORE_WARNING=true pnpm exec vite --config vite.sow.config.ts --port 4192 --strictPort &
# shoot.cjs also takes --click "label" (presses a mirror node first, repeatable; use it to open a board or move a clock) and --wait <ms>
# pictures: four views per page (1280 and 390 px, plastic and --glass); prints "no page errors" when clean; then READ each image
T=.claude/work/spatial-kit-parity/tools
node $T/shoot.cjs http://localhost:4192/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-1280.png 1280
node $T/shoot.cjs http://localhost:4192/cozy-ui/docs/components/spatial-<slug> /tmp/x-<slug>-390g.png 390 --glass
# the 2D page to compare: .../docs/components/<slug> (or .../docs/game/<slug> if that is where the sidebar puts it)
# the DOM mirror of a page (roles, names, states): must show the 2D roles and names
node $T/dom.cjs http://localhost:4192/cozy-ui/docs/components/spatial-<slug>
# pointer proofs (real mouse through the raycaster; starts its own server on the proof port)
SPATIAL_POINTER_ONLY=<proof-name>,<proof-name> SPATIAL_POINTER_PORT=4196 pnpm spatial:pointer    # leave ONLY= off to run all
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
Never-installed check once at the very end of your stream: ` git worktree add --detach /tmp/cozy-clean-B HEAD` is NOT possible without a commit, so instead run `mv node_modules node_modules.off` (it is a symlink: `mv` only moves the link) then `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (expect `# fail 0`; tests that need an installed program may skip), then `mv node_modules.off node_modules`.

## 4. Waiting for another stream (only where a task says so)

A needed piece from another stream is announced by a flag file `/tmp/cozy-parity/<name>.done`. If the flag is not there when you reach the task, do the NEXT task of your list first and come back. When it is there, copy the files the task names from the other worktree (`/home/user/cozy-ui-<other>/...`) into the same paths in yours; they are BORROWED: never edit them, never list them as yours; list them under "borrowed" in your report (Opus uses the owner's copy). When YOU finish a task that announces a flag, run `touch /tmp/cozy-parity/<name>.done` only after its gate script is green.

## 5. Your final report (plain text, short)

Per task: DONE / PARTIAL / SKIPPED, the test file with its `# tests` and `# fail`, `tsc` result, the pointer proofs with PASS/FAIL lines, which images you read and what was wrong, the negative checks you ran, files created/modified (`git status --short`), borrowed files, patches written to `/tmp/cozy-parity`, and every place you departed from this brief or a SOW and why. Then delete `vite.sow.config.ts` and stop the dev server you started.
