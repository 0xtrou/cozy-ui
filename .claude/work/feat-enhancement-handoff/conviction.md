# Conviction: finish the handoff of `feat/enhancement`

_Slug: feat-enhancement-handoff · Opened: 2026-12-12 · Owner confirmed: yes, 2026-12-12 (the task is HANDOFF.md "What is left", which the owner wrote and asked to finish with this workflow)_

## Goal
- In the owner's words: "spawn 1 cloud agent, sử dụng conviction workflow để hoàn thành handoff note trong này"
- Restated: finish what `HANDOFF.md` lists under "What is left" (items 1–4 and 6 of this brief; item 5 is on the owner's Mac),
  prove the spatial components' pointer paths with real pointer events, pass every gate, open PR A as a draft, and
  leave the branch clean for the next work (a "paper material").

## Why it matters
PR A carries the whole Cozy Spatial twin set. The handoff promised three things for it that were not done: proof by
pointer events, the final gates, a look at the pages after the mirror changes. A reviewer must be able to re-run the
pointer proof, not take it on trust.

## Taste and principles
- Truth first: failed is failed, skipped is skipped; never fake a proof. A proof that cannot be made is reported with evidence.
- A proof is repeatable: a script in the repo, not a one-off probe.
- Short, concrete reporting in Vietnamese to the owner ("anh"/"em").

## Non-negotiables
- Never push to, merge into, or touch `main`; never merge a PR. Push only `feat/enhancement` (`git push -c push.negotiate=true origin feat/enhancement` style).
- Never bypass husky (`commit-msg`, `pre-commit`, `pre-push`).
- Commit identity DEC-010: author and committer `trou <109982124+0xtrou@users.noreply.github.com>`; Conventional Commits subject; message ends with a blank line then
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01Go55CWp9X4rspuDmLke63W`.
- No app code change to make a probe possible: no `__dbg*` hook, no window global in `src/`. `git grep -nI "DBG\|__dbg"` stays empty outside the handoff notes.
- No self-invented design values; `tests/spatial-boundary.test.mjs` holds; commits carry regenerated `public/r/*` and `registry.json`.
- No new dependency. Playwright is the pre-installed one (`require("playwright")`, as `scripts/screenshots.mjs` does); never `playwright install`.
- `tests/*.test.mjs` must keep running with no `node_modules` (CI). A browser proof is therefore a script under `scripts/`, not a `tests/*.test.mjs`.

## The proven recipe (found by Opus, 2026-12-12)
The old attempt dispatched synthetic DOM events and read `st.events.connected` = `null`. What works in headless Chromium
(`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`):
1. `page.addInitScript` installs a minimal `window.__REACT_DEVTOOLS_GLOBAL_HOOK__` before the app loads. @react-three/fiber
   9.8.2 calls `reconciler.injectIntoDevTools()`, and its container is the zustand store, so each committed R3F root's
   `containerInfo.getState()` is the live store (`events.connected` is the canvas's parent DIV, not null).
2. Walk that root's fiber tree: the component fiber whose `memoizedProps.label` is the control's label, then its
   descendant host fiber that has `memoizedProps.onPointerDown`; in R3F 9 the host `stateNode` is an instance whose
   `.object` is the THREE object.
3. Project the centre of that mesh's bounding box with the store's camera into page coordinates (canvas scrolled into view).
4. Press with Playwright's real mouse (`page.mouse.move/down/up`), which goes through R3F's own raycaster: if anything
   covers the control, the press lands there and the proof fails honestly.
Proven: on `/cozy-ui/docs/components/spatial-select`, a real press on the "Corn" row changed the demo's status from
"Crop: rice. …" to "Crop: corn." and the trigger reads "Corn" (screenshot read by Opus). Reference: `recipe-lib.cjs`,
`recipe-select-proof.cjs` in this folder (scratch, not for `src/`).

## Done means
- [ ] `pnpm spatial:pointer` (new script) runs every pointer proof against a dev server it starts itself and prints PASS/FAIL per proof; exit 0 only if all pass. Proofs: select rows (single and multiple), menu rows (dropdown-menu, incl. a checkbox/radio row), data-table facet rows, scrollbar thumb drag with navigation held (scroll moved, camera did not), game map Waypoint.
- [ ] `git grep -nI "DBG\|__dbg"` prints only lines in HANDOFF.md / this folder (notes), nothing in code.
- [ ] `pnpm build` passes and the regenerated `packages/cozy-ui-mcp/data.json` is committed; `pnpm contrast`, `pnpm typecheck`, `pnpm test` pass; the suite in a never-installed worktree shows 0 fail; `pnpm -s spatial:collect` leaves no diff.
- [ ] The 42 spatial pages screenshotted at 390 px in plastic and Liquid Glass after the mirror changes, read by Opus, faults reported.
- [ ] Draft PR A `feat/enhancement` → `main`, body passes `scripts/check-pr.mjs`, names everything HANDOFF item 4 lists; screenshots under `.github/readme`.
- [ ] `HANDOFF.md` updated to the new state and committed; working tree clean.

## Out of scope
- HANDOFF item 5 (owner's Mac: ports 4183/4184, /private/tmp worktrees, scratch folders, browser tab) and item 6 (twins of the remaining components).
- Fixing the "Known gaps" of HANDOFF.md, unless a proof shows a real fault that blocks it (then report first).

## Open questions
- None that change the plan.

## Decisions
- 2026-12-12: the owner's instruction to use this workflow supersedes the handoff's "delegating fixes is not fine" (by owner, via the brief).
- 2026-12-12: "vấn đề của haiku là code bị lỗi em nhé. architecture nên plan thật kỹ" (by owner). So every SOW carries
  the complete code of its tricky parts, each snippet run by the architect against the dev server with the observed
  output pasted as the expected result; it names the known traps, and its checks include a negative case that proves a
  check can fail.
- 2026-12-12: "em khoong review mà có 1 sonnet agent khác sẽ review, updat lại workflow luôn nhé" (by owner). A Sonnet
  reviewer agent, separate from the architect, reviews the plan and every finished scope; Opus does not review, it acts
  on the verdicts, runs the final gates and reports. The workflow was updated in solo-engineer-hq PR #4 (DEC-012).
- 2026-12-12: this work folder is committed on the branch next to HANDOFF.md, both branch-only notes to delete at merge (by Opus).

- 2026-12-12: "sau khi xong anh expect toàn bộ kit sẽ có compatible đủ cho 2d, 3d, vr, ar em nhé" (by owner). After this
  handoff is done, the target is the whole kit working in 2D, 3D, VR and AR: today 19 Game kit components and the Moments
  pages have no spatial twin (HANDOFF.md, `COMPONENT_SECTIONS` / `GAME_SECTIONS` in `src/docs/content.ts`). That is a new,
  large goal with its own conviction; it is not part of PR A. Its order against the "paper material" work and against
  the merge of PR A is asked of the owner.
- 2026-12-12: "làm đủ luôn em nhé, sau đó là merge vào chung 1 pr" (by owner). The whole-kit work is done now, before the
  paper material, on this branch, and ships in the same PR A. Its conviction: `../spatial-kit-parity/conviction.md`.
- 2026-12-12: the four `src/` faults the pointer proofs found (facet counts, facet rows stacked, game-map stack overflow
  on pointer move, Tea house blanks the page) are fixed before PR A, as SOW-06..08 (by Opus, within "done means").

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
