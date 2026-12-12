# SOW 52: final integration: every gate of both convictions

_Plan: ./plan.md · Depends on: the four streams merged (and the handoff's SOW-05..08) · Parallel-safe: no · Assignee: Opus (not a Haiku SOW)_
_Status: todo · SPECIFIED, NOT RUN_

## Goal
Regenerate once, run every "Done means" of both convictions, and report. It fixes nothing: a failure goes back to the stream that owns the file.

## Steps (in order, in one worktree with the four streams' files merged; streams own disjoint files, so a merge is a copy)
1. Apply `ref/scripts/spatial-pointer-proof.mjs` (the glob entry) if stream A's SOW 09 is not in yet; the entry exists once.
2. `pnpm -s spatial:collect`, then `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` (exit 0, "everything is in step"), then a second `pnpm -s spatial:collect` leaves no diff (`git status`/`git diff` md5 identical). Every slug of `COMPONENT_SECTIONS` and `GAME_SECTIONS` has an entry `spatial-<slug>.ts` or a written reason: `for s in $(...); do test -f src/docs/entries/spatial-$s.ts; done` (card -> spatial-panel and toast -> spatial-toaster are the two covered ones).
3. `npx tsc -b`; `pnpm -s test` (every file, including the boundary, keyframes and dependency-free tests); `pnpm -s contrast`.
4. After committing: the never-installed suite, `git worktree add --detach /tmp/cozy-ui-clean HEAD`, there `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (no `node_modules`): 0 fail.
5. `pnpm build` (rebuilds `packages/cozy-ui-mcp/data.json`: commit it).
6. `pnpm spatial:pointer` on a dev server of the merged tree: every proof PASS (the handoff's, the wallet's, each stream's `proofs-*.mjs`).
7. Look at every new page at 390 and 1280 px in plastic and Liquid Glass (`tools/shoot.cjs`), and at the pages the icon-outline change touched (inventory, item card, gallery, item info, character info).
8. `git grep -nI "DBG\|__dbg" -- src scripts tests` prints nothing; `git status` clean after the commits; draft PR A per the handoff conviction.

## Acceptance
Every box of "Done means" in `conviction.md` and `../feat-enhancement-handoff/conviction.md` is checked by one of the steps; the report lists each with its output, and says which pages were looked at.
