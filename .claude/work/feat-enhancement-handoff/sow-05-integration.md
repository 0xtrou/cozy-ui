# SOW 05: integration run and report

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01, 02, 03, 04 · Parallel-safe: no (runs last, needs all files)_
_Status: todo · Assignee: implementer_

## Goal
Run the whole proof on the assembled script, confirm it prints exactly what the plan expects on today's source, and confirm nothing outside the allowed files changed. Serves "exits non-zero if any fails" and the rule that the repo stays clean.

## Rules for this SOW (read first)
- Write the file contents below **exactly as given**. Do not rename, reorder, "improve", add comments, or change a number or a string. If something looks wrong, stop and report it; do not fix it.
- Leave everything **uncommitted** (no `git add`, no `git commit`). Opus commits.
- Never write a file into the repository root. Scratch files go in `/tmp`.
- Do not touch anything under `src/`, `public/`, `packages/`, `tests/`, `registry.json`. Do not stop or restart the dev server on port 4184 (it is the owner's).
- The dev-only React error "Hydration failed ..." is noise. The harness already filters it; do not add code for it.
- Port 4185 must be free (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/` prints `000`) before a run; the script starts and stops its own server there.
- A full run takes minutes; give long commands a timeout of at least 300000 ms (or run them in the background and wait).
- Known traps (each one is already handled in the code below, which is why you must not edit it): in R3F 9.8.2 a host fiber's `stateNode` is an instance and the THREE object is `.object`; the canvas is scrolled into view before anything is projected (off-screen y misses silently); `mouse.move` comes before `mouse.down` so pointerover fires; a board is given time to open before a row is pressed.

## Files
| Action | Path | What goes in it |
|---|---|---|
| none | | this SOW changes no file unless a check below fails because of a typo in the script files (then fix only that typo, in `scripts/spatial-pointer*`, and say which) |

## Steps
1. Make sure port 4185 is free. Run the full proof into `/tmp/sp-all`, in the background or with a timeout of at least 400000 ms (it takes about 3.5 minutes): `pnpm spatial:pointer /tmp/sp-all 2>&1 | tee /tmp/sp-all.txt; echo "exit ${PIPESTATUS[0]}"`.
2. Compare `/tmp/sp-all.txt` with `.claude/work/feat-enhancement-handoff/ref/expected-run-on-head.txt` line by line.

## Acceptance checks
- [ ] The run prints 13 `PASS`/`FAIL` lines and the summary `10 of 13 proofs passed. Screenshots: /tmp/sp-all`, and `exit 1`.
- [ ] The three FAIL lines are exactly `data-table-facet`, `game-map-no-errors`, `game-map-pin-no-subtitle`, with the messages in `ref/expected-run-on-head.txt`. Every other line is PASS. (Opus may have fixed the source defects before this SOW runs; then the expected result is `13 of 13 proofs passed` and `exit 0`. If the result is neither, report the differing lines verbatim and stop.)
- [ ] `ls /tmp/sp-all/*.png | wc -l`: prints 13.
- [ ] `git status --short`: lists only `package.json` (modified), `scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/` (new) and `.claude/` (untracked). No file in the repository root is new.
- [ ] `git diff package.json`: exactly one added line, `+    "spatial:pointer": "node scripts/spatial-pointer-proof.mjs",`.
- [ ] `git grep -nI "DBG\|__dbg" -- src scripts tests`: prints nothing.
- [ ] `pnpm test 2>&1 | tail -9`: shows `# fail 0` (observed: tests 597, pass 596, fail 0, skipped 1).
- [ ] `curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/`: prints `000` (the script closed its server), and the owner's server on 4184 still answers: `curl -s -o /dev/null -w "%{http_code}" http://localhost:4184/cozy-ui/` prints 200.
- [ ] Report back: the full text of `/tmp/sp-all.txt`, and the list of screenshots.

## Do not touch
- `src/**` and every file not named above.

## Commit
Leave uncommitted.

## Amendments
_none_
