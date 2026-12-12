# SOW 05: integration run and report

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01, 02, 03, 04 and, for 13 of 13, 06, 07, 08 · Parallel-safe: no (runs last, needs all files)_
_Status: todo · Assignee: implementer_

## Goal
Run the whole proof on the assembled script, confirm it prints exactly what the plan expects, and confirm nothing outside the allowed files changed. Serves "exits non-zero if any fails" and the rule that the repo stays clean.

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
- [ ] Run this SOW after SOWs 06, 07 and 08 (the source fixes). Expected: 13 `PASS` lines, the summary `13 of 13 proofs passed. Screenshots: /tmp/sp-all`, and `exit 0`. Compare with `.claude/work/feat-enhancement-handoff/ref/expected-run-all-fixed.txt`: identical apart from the screenshot path and the camera number of `scroller-camera-control` (anything above 0.5).
- [ ] If SOWs 06 to 08 were not applied (only 01 to 04): expected `10 of 13 proofs passed`, `exit 1`, and the three FAIL lines `data-table-facet`, `game-map-no-errors`, `game-map-pin-no-subtitle` exactly as in `ref/expected-run-on-head.txt`.
- [ ] Any other result: report the differing lines verbatim and stop.
- [ ] `ls /tmp/sp-all/*.png | wc -l`: prints 13.
- [ ] `git status --short`: lists `package.json` (modified), `scripts/spatial-pointer-proof.mjs`, `scripts/spatial-pointer/` (new), `.claude/` (untracked) and, if SOWs 06 to 08 were applied, their files (`public/r/spatial-core.json`, `public/r/spatial-data-table.json`, `public/r/spatial-game-map.json`, the three `src/spatial` files and three `tests` files). No file in the repository root is new.
- [ ] `git diff package.json`: exactly one added line, `+    "spatial:pointer": "node scripts/spatial-pointer-proof.mjs",`.
- [ ] `git grep -nI "DBG\|__dbg" -- src scripts tests`: prints nothing.
- [ ] `pnpm test 2>&1 | tail -9`: shows `# fail 0` (observed: 597 tests; before SOWs 06 to 08 pass 596, skipped 1; after them pass 596 or 597 as the SOWs' Observed lines say).
- [ ] `pnpm -s spatial:collect && git status --short | wc -l`: the same number as before it ran (idempotent), and `pnpm -s typecheck` exits 0.
- [ ] `curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/`: prints `000` (the script closed its server), and the owner's server on 4184 still answers: `curl -s -o /dev/null -w "%{http_code}" http://localhost:4184/cozy-ui/` prints 200.
- [ ] Report back: the full text of `/tmp/sp-all.txt`, and the list of screenshots.

## Do not touch
- `src/**` and every file not named above.

## Commit
Leave uncommitted.

## Amendments
- After the source-fix SOWs 06 to 08 were added: the expected result is 13 of 13 (see above); the 10 of 13 result remains the expected one only if SOWs 06 to 08 are not applied. Because of the F1 amendment of SOW 01, a page that crashes during a run now gives one FAIL line instead of a stack trace.
