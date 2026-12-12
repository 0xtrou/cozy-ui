# Conviction: the whole kit works in 2D, 3D, VR and AR

_Slug: spatial-kit-parity · Opened: 2026-12-12 · Owner confirmed: yes, 2026-12-12_

## Goal
- In the owner's words: "sau khi xong anh expect toàn bộ kit sẽ có compatible đủ cho 2d, 3d, vr, ar em nhé." Then, asked
  whether to do it before the "paper material" work and before or after PR A is merged: "làm đủ luôn em nhé, sau đó là merge vào chung 1 pr".
- Restated: every component of the kit that has a 2D page gets its Cozy Spatial twin (3D, VR and AR through the one
  input model and the DOM mirror), built on `feat/enhancement` right after the handoff work
  (`../feat-enhancement-handoff/`), and everything ships in the same single pull request, PR A.

## Why it matters
Cozy Spatial's promise is "the kit, in depth": one kit across 2D apps, games and XR. Today 42 pages have a twin; the
Game kit and the Moments section mostly do not, so a game built on the kit cannot move to VR/AR whole.

## The gap (read from the tree on 2026-12-12; the architect confirms it)
`COMPONENT_SECTIONS` and `GAME_SECTIONS` in `src/docs/content.ts` against `src/spatial/components/`:
- Game kit without a twin (19): perk-picker, skill-tree, buff-bar, quest-log, achievements, daily-reward, plot-grid,
  growth-timer, day-clock, game-shell, dialogue-box, reward-reveal, game-menu, currency-bar, shop, purchase-dialog,
  crafting, order-board, leaderboard.
- Moments (9 pages): game-moments, cut-in, skill-charge, victory-banner, combo-counter, scoreboard,
  character-portrait, speed-lines, screen-flash.
- Core "Motion & video": display-text, cozy-frame. Whether `card` is served by `SpatialPanel` and `toast` by
  `SpatialToaster` is for the architect to confirm from the entries.
Where a 2D piece has no meaning in depth (a full-screen flash, a video frame), the architect proposes how it is carried
(e.g. a layer in front of the camera, or a documented "2D only" with the reason) and Opus decides within this conviction
or asks the owner.

## Taste and principles
- `src/spatial/PLAYBOOK.md` is the recipe, all of it: the 2D rule is the source; nothing designed in 3D; nothing retyped
  by hand; every list a `SpatialList` in a `SpatialScroller`; the mirror carries the 2D role, name and state; keyboard works.
- Demos framed as PLAYBOOK §11 says, checked at 390 px and 1280 px in plastic and Liquid Glass.
- Same tactile, toy-like kit in every mode.

## Non-negotiables
- Everything in `../feat-enhancement-handoff/conviction.md` "Non-negotiables" holds here too (main untouched, hooks never
  bypassed, DEC-010 identity and trailers, no dependency, zero drei, boundary test, regenerated `public/r/*` and
  `registry.json` committed, tests run without node_modules).
- A component is four files and a collect (PLAYBOOK §10); done means PLAYBOOK §12.
- Workflow (owner, 2026-12-12, solo-engineer-hq PR #4 / DEC-012): Sonnet architect plans in depth with complete, run
  code for tricky parts; Haiku implements one scope; a separate Sonnet reviewer reviews the plan and every finished
  scope; Opus does not review, integrates only on "pass", runs the final gates.
- The pointer proofs of the handoff (`pnpm spatial:pointer`) are extended to every new interactive twin.

## Done means
- [ ] Every slug in `COMPONENT_SECTIONS` and `GAME_SECTIONS` has a spatial twin page, or a written, owner-visible reason why not.
- [ ] Each twin passes PLAYBOOK §12, its tests, the boundary and dependency-free tests; `pnpm -s spatial:collect` leaves no diff.
- [ ] Each interactive twin has a pointer proof in `pnpm spatial:pointer` and a keyboard/mirror check.
- [ ] All gates of the handoff pass again at the end (build, contrast, typecheck, test, never-installed suite).
- [ ] Every new page looked at, 390 px and 1280 px, plastic and Liquid Glass, by the reviewer.
- [ ] One PR, PR A, carries both convictions' work; its body lists the new twins and their public surface.

## Out of scope
- The "paper material" work (after this).
- Fixing the HANDOFF "Known gaps" of existing twins, unless a new twin needs it.

## Open questions
- None yet; the architect's inventory may raise some (pieces with no meaning in depth).

## Decisions
- 2026-12-12: do the whole kit now, before the paper material, and ship it in the same PR as the handoff work (by owner).

- 2026-12-12 (by Opus, within "Done means"; none needs the owner):
  1. Pieces with no obvious meaning in depth are carried as the architect recommends: screen-flash and speed-lines on a
     view-anchored moment layer, game-shell as `SpatialGameShell`, cozy-frame as a docs page over `SpatialClock`,
     game-moments as the moment layer plus the scrubbed combo demo, and `.cz-card--interactive` as a batch-2 SOW.
  2. The pointer-proof entry script loads `proofs-*.mjs` by glob; parity SOW-09 owns that change (the handoff SOWs only
     fill their own proof files).
  3. display-text and cozy-frame get a new "Motion & video" section in `SPATIAL_SECTION_ORDER`, as in the 2D sidebar.
  4. Skill-tree pan and zoom is carried (pointer-drag pan and zoom controls, as the 2D one has): "đủ" means the whole piece.
  5. The 2D `role="group"` "Wallet" (and every such group) is carried before PR A, through the batch-2 mirror foundation;
     currency-bar's page names the gap until then.
  6. SOW-01's icon-outline fix changes existing twins visibly; the reviewer checks those pages before and after.

- 2026-12-12: "qúa nhiều plan, anh muốn 1 planner, 1 reviewer, và rất nhiều haiku implemneter em nhé" (by owner). One
  architect (the parity planner) and one reviewer serve both tracks for the rest of the session; the pointer-proof
  architect and the first reviewer were stopped. Haiku implementers run in parallel, each in its own worktree.
  Workflow updated in solo-engineer-hq PR #4.

- 2026-12-12: "em dừng agent plan và reviewer, và bảo agent plan làm tiếp, plan cho full luôn 1 lân thôi. sau đó implement, rồi
  reviewer + fix lại 1 lần nữa là xong luôn" (by owner). From here: one full planning pass for the whole milestone (both
  tracks), then all implementation by Haiku (integrated by Opus once each scope's own checks pass), then one review
  of everything, one fix pass, done. No per-scope review loop.

- 2026-12-12: "plan agent không cần build example" then "không ổn em nhé, SOW chia ra cho 4 haiku implement 1 lúc là
  xong" (by owner). The planner specifies from reading the code (not run), and splits all remaining work into four
  parallel streams (A–D), one Haiku each, own worktree, disjoint files; Opus integrates and runs the final gates.

- 2026-12-12: "sau khi ready thì merge và deploy và publish luôn em nhé (check env vars để lấy tokens)" (by owner). After PR #38
  is ready: merge it into main, publish with `pnpm release` (NPMJS_API_KEY from the environment, never printed;
  @0xtrou/cozy-ui 0.11.0 -> 0.12.0, a minor for the new components; @0xtrou/cozy-ui-mcp 0.1.14 -> 0.1.15 for its
  data), push the tag, and dispatch the docs deploy (`pages.yml`), then `npm run deploy:check`.

## Outcome
Merged 2026-12-12 as PR #38 (https://github.com/Cozy-UI-Framework/cozy-ui/pull/38, merge commit 60addfa), replacing
draft #37. Published @0xtrou/cozy-ui 0.12.0 and @0xtrou/cozy-ui-mcp 0.1.15 (npm holds them staged until the owner
approves with 2FA). Docs deployed by pages.yml run 48994691810 (success); `npm run deploy:check`: live state matches
deploy/production.json. The tag v0.12.0 exists locally on 60addfa but could not be pushed from the cloud session (the
proxy refuses tag writes): the owner runs `git push origin v0.12.0`, or creates the tag on GitHub. Left for the owner:
the Mac cleanup of HANDOFF item 5, the 2FA approval, the tag, and the known gaps listed in HANDOFF.md. This note is
committed on feat/enhancement after the merge, so it is not in main.
