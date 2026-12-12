# SOW 10: batch 1 integration: collect on the merged tree and every gate

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 01 to 09 merged into one tree · Parallel-safe: no_
_Status: todo · Assignee: implementer_

## Goal
The one place the generated files are written for the batch. It runs `pnpm -s spatial:collect` on the merged tree, runs every gate and reports. It fixes nothing: a line that does not line up is reported to Opus, who sends it back to the SOW that owns the file. It serves "`pnpm -s spatial:collect` leaves no diff" and "all gates pass" for the batch.

## Files
| Action | Path | What goes in it |
|---|---|---|
| regenerate | `src/spatial/index.ts` (component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md` | whatever `pnpm -s spatial:collect` writes |

## Steps
This SOW is the one exception to protocol steps 2 and 3: it writes and keeps the generated files.
1. Merge the SOW worktrees into one worktree of the base (disjoint files: copy each SOW's listed files, or `git apply` a `git diff` of each), in the order 01, 02, 03, 04, 05, 06, 07, 08, 09.
2. `pnpm -s spatial:collect`, then `node --import ./tests/resolve-ts.mjs scripts/spatial-collect.mjs --check` (exit 0, "everything is in step").
3. `npx tsc -b`; `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs`; `pnpm -s contrast`.
4. The suite as the PR workflow sees it: Opus commits the merged tree first; then `git worktree add --detach /tmp/cozy-ui-clean HEAD`, and in it `node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs` (no `node_modules`; PLAYBOOK section 9), then `git worktree remove --force /tmp/cozy-ui-clean`. (Expected, observed by the reviewer: `# tests 623`, `# pass 618`, `# fail 0`, `# skipped 5`.)
5. `pnpm build` (it also rebuilds `packages/cozy-ui-mcp/data.json`: commit it).
6. With a dev server on the merged tree, run `pnpm spatial:pointer` (all proofs, the handoff's and the wallet's): every line PASS.

## Acceptance checks
- [ ] Step 2 prints `spatial-collect: 43 Spatial components, 100 foundation files, 113 component pages, everything is in step` (batch 1 on the plan's base), exit 0.
- [ ] Step 3: `npx tsc -b` prints nothing; `# tests 623`, `# pass 622`, `# fail 0`, `# skipped 1`; contrast prints no failure.
- [ ] Step 4: `# fail 0` with no `node_modules`.
- [ ] `git status --short` after step 5 lists only the batch's files and the generated ones; `git grep -nI "DBG\|__dbg" -- src scripts tests` prints nothing.
- [ ] The wallet's page, looked at in the four views of SOW 08, still reads as there described.

## Do not touch
Anything a SOW owns: report, do not fix.

## Commit
Opus commits per batch with the DEC-010 identity and the trailers: foundation first, then the component, then the page, then the generated files with the proof.

## Amendments
_none_

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
