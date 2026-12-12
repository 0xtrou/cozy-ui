# Second review: amendments to SOW-01..05 and SOW-06..08 (commit 34694f3)

Reviewer: Sonnet, separate from the architect. Nothing in `/home/user/cozy-ui` was modified; all work ran in throwaway worktrees of HEAD (removed afterwards).

## Verdict: PASS (no changes required)

F1 to F5 are fixed. SOW-06..08 apply cleanly, typecheck passes, the suite is 597/0, `spatial:collect` is idempotent, the full pointer run is 13 of 13 with exit 0, every negative check fails as claimed, and the layer change behaves identically to HEAD on the dialog, popover, sheet and dropdown-menu pages.

## 1. F1 to F5

| Finding | Status | Evidence |
|---|---|---|
| F1: a page that fails to open aborts the run | fixed | In the entry, `openDemo` is now inside the per-proof `try`, and the page is closed in a `finally`. With `page: "spatial-selectx"` the run printed `FAIL select-single: page.waitForSelector: Timeout 20000ms exceeded.`, then `PASS select-multiple`, then `1 of 2 proofs passed`, exit 1. No stack trace |
| F2: `press` ignores match count | fixed | `press` asserts `count === 1` (or `> nth`). With `{label:"Crop"}`: `FAIL select-single: {"label":"Crop"} matched 10 objects; expected exactly 1`, exit 1 |
| F3: SOW blocks differ from ref by a header line | fixed | A script diff of all 8 code blocks in SOW-01..04 against `ref/scripts/*`: all SAME |
| F4: stray double blank line | fixed | Part of the same byte-identical diff (the blocks are now the files) |
| F5: unknown names in `SPATIAL_POINTER_ONLY` | fixed | `WARN unknown proof name in SPATIAL_POINTER_ONLY: typo` is printed |

One remaining nit (not a finding): `waitWhere` returns as soon as one match exists, so the count assertion could in principle run before a second match mounts. It has not shown up in any run.

## 2. SOW-06..08 on a fresh worktree of HEAD (ref scripts copied in, `package.json` line added)

I applied the exact old/new edits of each SOW, with a script that asserts every old text occurs the stated number of times. They all matched. The SOW-08 blocks were taken from the markdown.

- `pnpm -s typecheck`: PASS (`$ tsc -b` only; the extra pnpm "hoist directory" warning comes from my symlinked `node_modules`).
- `pnpm -s spatial:collect`: PASS. It ends with `Building registry`. The changed files are exactly the ones the SOWs list (`public/r/spatial-core.json`, `spatial-data-table.json`, `spatial-game-map.json`, the three `src` files, the three test files) plus `package.json` and the scripts. `registry.json` is unchanged.
- A second `spatial:collect` leaves the same `git status`: IDEMPOTENT.
- `pnpm -s test`: `# pass 597`, `# fail 0` (matches the SOW).
- Full run: `node scripts/spatial-pointer-proof.mjs`: **13 of 13 proofs passed, exit 0**. All 13 lines match `ref/expected-run-all-fixed.txt` except the camera-control delta (2.411 against 2.400, which the tolerance allows).

Negative checks (each restored afterwards, status identical to before):

| SOW | Break | Result |
|---|---|---|
| 06 | `frame.place` back to `x: 0, y: 0` | `FAIL data-table-facet: the Ripe checkbox is false after the press`, exit 1. Test `the 3D data table is the kit's parts, ...` is `not ok` |
| 07 | `descBox = rows[hasImage ? 3 : 2]` | `FAIL game-map-pin-no-subtitle: status ... "(no status line: the page is blank, the app crashed)"`. Test `the sheet's own lines are the rule's: ...` is `not ok` |
| 08 | `layer.tsx` back to the HEAD file | `FAIL game-map-no-errors: 6 uncaught errors ... Maximum call stack size exceeded`. Test `a scrim's raycast does not ask itself: ...` is `not ok` |

Minor note for the SOW text: in all three negative cases `pnpm -s test | grep "^not ok"` also lists `the built registry that the docs serve is what the sources build today` (test 141), because the breaks make `src` differ from the committed `public/r`. The SOWs mention only one line each. Expected and harmless, but an implementer should not be surprised.

## 3. Does the SOW-08 change to `veilRaycast` alter any other layer? Same harness, real mouse

The code reads correctly. `meets()` sets `asking` around a nested `intersectObject`, `veilRaycast` returns early while it is set, and the flag is cleared in `finally`. Nothing re-enters `meets`, because a nested veil returns first.

I wrote a scratch probe (not added to the repo, at `.../scratchpad/review2/scrim-probe.mjs` and `scrim-probe2.mjs`). It runs the same harness (`openDemo`, `press`, `status`) against two worktrees at once: HEAD without the fix (B) and HEAD with SOW-06..08 (A), each on its own port (4187, 4186). Per page it does:
1. moves the mouse over five canvas points and counts uncaught errors;
2. presses in the middle of the canvas;
3. presses outside, in the top-left corner;
4. presses the trigger (`press` by label);
5. presses outside again, in the top-right corner.

The JSON output of A and B was **identical** on every page, in both probe versions (`diff` printed nothing):

| Page | Start | Centre press | Outside press | Trigger press | Second outside press | Errors |
|---|---|---|---|---|---|---|
| spatial-dialog | `Dialog open — ...` | stays open | `Closed — press Rename village` | reopens | `Closed` | 0 |
| spatial-popover | `Popover open — ...` | stays open | `Closed — press Plot size` | reopens | `Closed` | 0 |
| spatial-sheet | `Sheet from the right — ...` | stays open | `Closed — press Build` | reopens | still open (identical at HEAD: the top-right corner is on the sheet's side, not a scrim press) | 0 |
| spatial-dropdown-menu | `Type to search, ...` | `The menu is closed.` (the press lands on a row, which closes the menu; the same at HEAD) | `The menu is closed.` | `The menu is open.` | `The menu is closed.` | 0 |

So scrim dismissal, board presses, trigger reopening and pointer moves behave the same with the fix, with no new errors. This is not a full audit of every layer (tooltip, alert and select boards were not run through this probe; select, menu and facet are covered by the 13 proofs).

## Findings

None blocking. The minor notes are the extra `not ok` line in the negative checks and the `waitWhere` count timing nit above. Both are for the architect to take or leave.

## Cleanup

Both worktrees are removed and pruned. Ports 4185, 4186 and 4187 are closed. :4184 still answers 200. The real repo `git status` is clean. The two worktrees from the earlier session (`scratchpad/clean`, `scratchpad/wt`) are not mine and I left them.
