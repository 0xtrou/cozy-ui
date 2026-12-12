# Review of parity SOW-01, 02, 03 as built (uncommitted worktrees p1-01, p1-02, p1-03, base c78b024)

All three: diff equals the SOW and `ref/` byte for byte (patches and test files; the one exception is below), only the SOW's files touched, `npx tsc -b` empty, full suite after check-only collect `# fail 0`, worktrees restored exactly afterwards (status identical to before).

## SOW-01 icon vars: PASS
- `spatial-icon-vars` + `spatial-icon` 7/7. Negative (`iconSvg(markup,`): `not ok 4 - SpatialIcon resolves the document...`, `# pass 6`, `# fail 1` (the SOW text says pass 3; the command also runs `spatial-icon.test.mjs`, so 6 is right: wording fix for the planner).
- Suite 601 tests, 600 pass, 0 fail, 1 skipped; collect `--check` in step.
- Visual: I took before (HEAD) and after myself in the batch-1 review (`review-plan-batch1.md`): inventory, item-card, gallery, character-info get their dark outline back and match the 2D pages.

## SOW-02 text spec: PASS
- `spatial-text-spec` + `spatial-text` 7/7; `grep -c SpatialTextVariant text.tsx` 0. Negative (delete the object line): `not ok 1 - a style given whole is the style...`, fail 1.
- Suite 600 tests, 599 pass, 0 fail, 1 skipped; in step.

## SOW-03 economy and game time: PASS, can be integrated as is
- 7/7. Negatives: summing in `canAfford` removed -> `not ok 3`; `Math.ceil` to `floor` -> `not ok 2` (the real parity test catches it), fail 1 each.
- Worktree's `tests/spatial-game-time.test.mjs` is the old SOW text (its `floored` negative cannot fail), differing from the amended `ref/`. I ran the amended `ref/` test against the same `game-time.ts`: passes 3/3 on the correct copy, and with `floor` it fails tests 2 and 3 (`formatDuration(1500)` must be "0:02", "2s"). So the code is right and the test swap is independent: integrate now, swap the test file in a follow-up (or in SOW-10) with no code change.
- Suite 604 tests, 603 pass, 0 fail, 1 skipped; collect in step (97 foundation files).
