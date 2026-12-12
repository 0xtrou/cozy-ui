# Plan: finish everything left on `feat/enhancement` with four Haiku at once

_Written 2026-12-12 from HEAD `c3663fd`. Supersedes `stream-A..D.md` and the "Streams" part of `plan.md`; keeps the `sow-*.md` files as the detail each brief points to. Conviction: `conviction.md` (whole kit in 2D, 3D, VR, AR; one PR; no invented values)._

## The four streams (each is one self-contained file: `haiku-A.md` .. `haiku-D.md`)

| | Stream | Tasks, in order | New twins | Weight |
|---|---|---|---|---|
| A | economy, rewards, mirror gaps | A1 reward chip (flag) - A2 currency bar (SOW 05-09, copy) - A3 wallet group (SOW 12, copy) - A4 the 8 mirror gaps - A5 pagination label + breadcrumb edge - A6 layer bands - A7 order board - A8 purchase dialog - A9 daily reward - A10 reward reveal - A11 interactive card | reward chip, currency bar, order board, purchase dialog, daily reward, reward reveal (+ card `interactive`) | 11.4 |
| B | time, HUD, lists | B1 icon box (copy) - B2 rich tooltip (copy) - B3 buff bar (SOW 24-28, copy) - B4 day clock - B5 season calendar - B6 growth timer - B7 shop - B8 character portrait - B9 leaderboard - B10 achievements - B11 quest log (waits for A1) | buff bar, day clock, season calendar, growth timer, shop, portrait, leaderboard, achievements, quest log | 11.7 |
| C | progression, farm, story | C1 perk picker - C2 game menu - C3 dialogue box - C4 plot grid - C5 game shell - C6 crafting - C7 skill tree (state, then stage with pan/zoom, then panel) | 7 | 11.1 |
| D | moments, motion, map | D1 moment foundation (+ "Motion & video" section) - D2 display text - D3 speed lines + flash - D4 cut-in - D5 skill charge - D6 victory banner - D7 scoreboard + combo counter - D8 cozy-frame - D9 game moments - D10 game-map controls (view, zoom, locate, search, legend, marker actions, cluster zoom, pan, wheel) | 10 pages (display-text, speed-lines, screen-flash, cut-in, skill-charge, victory-banner, scoreboard, combo-counter, cozy-frame, game-moments) + map | 11.7 |

Weight = rough effort units (one new twin from scratch is about 1; a "copy" SOW with run code about 0.3). The 29 missing pages are all covered: Game kit 19 (A: currency-bar, order-board, purchase-dialog, daily-reward, reward-reveal; B: buff-bar, day-clock (+ season-calendar page), growth-timer, shop, leaderboard, achievements, quest-log; C: perk-picker, skill-tree, plot-grid, dialogue-box, game-shell, game-menu, crafting), Moments 9 (D, plus B's character-portrait), Motion & video 2 (D). `card` and `toast` were already served (`SpatialPanel`, `SpatialToaster`); A11 adds the card's `interactive` face.

## Step 0: Opus, before the four start (about 15 minutes, one commit, no Haiku)

All four need these; they are FINAL code already run by the architect, so applying them once avoids three cross-stream waits. On `feat/enhancement` at `c3663fd`:
1. SOW 01b: `.claude/work/feat-enhancement-handoff/sow-01b-harness-hardening.md` (patch to `scripts/spatial-pointer/harness.mjs`).
2. The proofs glob entry: copy `.claude/work/spatial-kit-parity/ref/scripts/spatial-pointer-proof.mjs` over `scripts/spatial-pointer-proof.mjs` (loads every `scripts/spatial-pointer/proofs-*.mjs`; the part of SOW 09 that is not `proofs-economy.mjs`).
3. SOW 11 (mirror foundation): `sow-11-mirror-group-foundation.md` (patches to `src/spatial/mirror-state.ts`, `src/spatial/input.tsx`, the one pinned import line of `tests/spatial-mirror.test.mjs`, new `tests/spatial-mirror-roles.test.mjs`; same patches in `ref2/src/spatial/*.patch`, `ref2/tests/`).
4. SOW 13 (price tag): `ref2/src/spatial/price-tag-state.ts`, `price-tag.tsx`, `ref2/tests/spatial-price-tag.test.mjs` into `src/spatial/` and `tests/`.
5. SOW 22 (ring painter, `useSpatialNow`): `ref2/src/spatial/ring-paint.ts`, `use-now.ts`, `ref2/tests/spatial-ring-paint.test.mjs`.
Then `pnpm -s typecheck` and `pnpm -s test` green, commit locally with the DEC-010 identity and trailers (this is the only commit before the end), and give that sha as `BASE` to each Haiku in its prompt: "Read `.claude/work/spatial-kit-parity/haiku-X.md` and do it. BASE is <sha>." Create `/tmp/cozy-parity/`.

## Order and waits

All four start together and run top to bottom. File ownership is disjoint (each brief lists its files; shared files have one owner: `input.tsx`, `mirror-state.ts`, `layer*`, `spatial-dialog/select/dropdown-menu/pagination/breadcrumb/inventory/panel` = A; `icon*`, `spatial-tooltip`, `tooltip-state` = B; `sections.ts`, `spatial-game-map*`, `game-map-*` = D; C edits no existing file). Entry `order` values are reserved in the briefs and in `plan.md`. Waits are by a flag file, and a Haiku that finds a flag missing does its next task first:
1. **B11 (quest log) waits for A1 (reward chip).** A does A1 first; it writes `/tmp/cozy-parity/A-reward-chip.done`; B copies three files as BORROWED. B reaches B11 last, so in practice there is no stall.
2. Nothing else: C and D wait for no one; B's other tasks and A's later tasks use only what Step 0 put in BASE.
3. One soft hand-off: A4 item 7 (tooltip `aria-describedby`) may need a line in B's `spatial-tooltip.tsx`; A writes a patch file instead of editing it and Opus applies it at integration.

Integration (Opus, SOW 52, `sow-52-final-integration.md`, after the four reports): copy each stream's files into one tree (disjoint, so a copy; take A's `input.tsx` and B's tooltip), apply A's tooltip patch, `pnpm -s spatial:collect` once, then the gates of SOW 52: `spatial:check`, typecheck, tests, `pnpm contrast`, the never-installed suite, `pnpm build` and commit `packages/cozy-ui-mcp/data.json`, `pnpm spatial:pointer` whole, a look at every new page (390 and 1280 px, plastic and glass) and at the pages whose shared code changed (inventory, item card, gallery, item info, character info, tooltip, select, dropdown menu, dialog, sheet, pagination, breadcrumb, game map), `git grep -nI "DBG\|__dbg"` empty, HANDOFF.md updated, draft PR A. Then the one review and the one fix pass the owner asked for.

## Pointer proofs

Every new interactive twin has proofs in its stream's own module (`proofs-economy*.mjs`, `proofs-mirror.mjs` A; `proofs-buffs.mjs`, `proofs-hud.mjs` B; `proofs-progress-*.mjs` C; `proofs-moments.mjs`, `proofs-map-view.mjs` D), each pressing with the real mouse through the raycaster (and `page.keyboard` on the mirror where the 2D has keys) and reading the demo's status line; each brief names the proofs and a negative (break the handler, the proof must FAIL). Non-interactive twins (display text, speed lines, flash, cut-in, skill charge, banner, scoreboard, combo, portrait, day clock, reward chip) get tests, four views and a mirror read instead.

## Known gaps (HANDOFF.md): done or left

| Gap | In this plan? | Where / why |
|---|---|---|
| mirror: `aria-controls` not carried | DONE | A4.1, copies what the installed Radix writes |
| mirror: `aria-posinset` / `aria-setsize` count label and separator rows | DONE | A4.2 |
| mirror: ArrowDown on a menu trigger | DONE | A4.3, with a real-key proof |
| mirror: ArrowRight / ArrowLeft on a sub-menu row | DONE | A4.3 |
| mirror: select groups have no `role="group"` | DONE | A4.4 |
| mirror: pager is a `group`, 2D is a `navigation` landmark (the breadcrumb too) | DONE | A4.5 |
| mirror: grid members are buttons in `row`, no `gridcell` | DONE | A4.6 |
| mirror: tooltip trigger has no `aria-describedby` | DONE (in `input.tsx`; a patch to B's tooltip file only if needed) | A4.7 |
| mirror: inventory's named group not looked at | DONE (read, fixed or pinned) | A4.8 |
| game map: search, filter chips, zoom, locate, marker actions | DONE | D10.1-5 |
| game map: pan and wheel zoom | DONE if the real-mouse proof passes (scheduled last; D reports PARTIAL with evidence otherwise) | D10.6 |
| game map: place sheet 384 design px against the rule's 560 | LEFT | it follows the board's width (1.44 m), a decision that changes every map demo; the owner decides, noted in the entry |
| game map: labels and bubbles judged at one board size | DONE (looked at two widths, plastic and glass) | D10.7 |
| gradient bands on layer faces not compared with 2D | DONE (compared; fixed or pinned by a test) | A6 |
| `prefers-reduced-motion` never exercised in a browser | LEFT | every new state module takes a `reduced` flag and is unit-tested; a browser emulation needs a harness option (`scripts/spatial-pointer/harness.mjs` is frozen after Step 0). One follow-up proof after merge |
| a real WebXR session | LEFT | no headset or emulator in the sandbox; the input model and mirror are the same path in every mode |
| default sizes draw content under kit size (panel, gauge) | LEFT | the owner's decision per HANDOFF.md |
| pointer proofs for new twins | DONE | per brief |
| two visual faults: pagination label low, breadcrumb at the stage edge | DONE | A5 (cause of the first read from `spatial-pagination.tsx`: the label's box has a height, so it hangs half a line low; the second is diagnosed by the Haiku between the demo's framing and the 2D link's `margin: -2px -4px`) |
| HANDOFF "What is left" 2, 3, 4, 5, 6 (`__dbgScenes` removal, final gates, PR A, cleanup, the rest of the twins) | Opus | SOW 52; item 6 is this plan |

## What is left out, and why

- The four LEFT rows above (sheet width, reduced-motion in a browser, WebXR, default sizes): each needs the owner's decision or hardware, none blocks parity.
- The "paper material" work (out of scope in the conviction).
- Specified-not-run risk: Most of the new twins (about 30) were written from reading the code and never run. The briefs make each Haiku run every check and report honestly; the one review and one fix pass after integration are where the rest is caught.
