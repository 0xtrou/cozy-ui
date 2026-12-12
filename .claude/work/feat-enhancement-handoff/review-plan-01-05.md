# Review of plan.md and SOW-01..05 (pointer proof)

Reviewer: Sonnet, separate from the architect. Scope: SOW-01..05 as they stood; SOW-06..08 ignored.

## Verdict: PASS, with two small changes recommended (neither blocks the implementers)

The reference code is correct, the run reproduces the expected 10/13 result, the negative checks fail as the SOWs claim, and the four fault proofs are sensitive. Two details are worth changing before Haiku starts (F1, F2). The rest are notes.

## Findings, most severe first

### F1 (medium, architect). One bad page aborts the whole run, with no FAIL line
`scripts/spatial-pointer-proof.mjs` calls `await openDemo(...)` outside the inner `try`. If a page cannot open (no canvas, 20 s or 60 s timeout, a renamed slug), the exception escapes the loop. I tested it by pointing `select-single` at a bad slug:
- Output was a raw Playwright stack trace. No `FAIL select-single` line was printed.
- The remaining proofs did not run, and there was no summary line.
- The exit code was 1 and the `finally` ran: port 4185 was `000` afterwards. So it fails safe, but unreadably.
- A page that fails to load in a proof module is exactly the failure a "repeatable" gate should report as one FAIL line and carry on.

Fix: move `openDemo` and `page` creation inside the `try` (declare `let page` before it), and close the page in a `finally`. This is the entry file, so it only touches SOW-01's code and `ref/scripts/spatial-pointer-proof.mjs`.

### F2 (low-medium, architect). `press` never checks that a lookup matched exactly one object
`press` takes `hits[nth]` and ignores `count`. The brief asked about this. Where the SOWs say "verified count 1" (Corn, Toppings, Mushrooms, Cheese, Menu, Decorate, Music, Fast, Morning market, Tea house), nothing asserts it at run time. If a later change adds a second component with the same `label`, the proof silently presses the first. Only the Status facet (nth 0 of 2) is a deliberate duplicate.
Suggested fix: add an `expect` (or `count`) option to `press`, defaulting to "exactly 1" unless `nth` is given. Without that, the plan's "Verified count" column is documentation only. The evidence checks still catch most wrong-object presses, because each proof reads a state change.

### F3 (low, architect). The SOW code blocks differ from `ref/scripts/` by one line each
Every SOW code block differs from the ref file only by an extra first line, `// FILE: ...`, which the ref files lack. I checked all 8 blocks with a script; everything else is byte-identical. The "byte for byte" claim in plan.md is therefore slightly untrue, and so is "no comments" in the SOW rules. Harmless, but make ref and SOW agree (add the header to ref, or drop it from the SOWs) so SOW-05 or Opus can diff mechanically.

### F4 (low, architect). `proofs-menu.mjs` has a stray double blank line after `OPEN`
Cosmetic. It is identical in ref, so it is not a transcription error. If prettier or lint ever covers `scripts/`, tidy it.

### F5 (low, note). `SPATIAL_POINTER_ONLY` with a partly wrong list is not reported
`ran === 0` exits 1, but `SPATIAL_POINTER_ONLY=select-single,typo` runs one proof and says nothing about `typo`. Optional: warn on unknown names.

### F6 (low, note). Wait semantics are sound
- `waitWhere` returns `null` on timeout, and `press` turns that into a thrown check. It does not swallow the timeout.
- After a press the evidence is read through fresh `page.evaluate` calls. I found no stale-state read.
- One timing exposure remains: `press` projects the position as soon as a row object exists, without waiting for the board's open animation to finish. Every board was given 1200 to 1500 ms `settle` by the previous press, and the run was stable here. I did not repeat the full run for flakiness; I ran it once in full plus single proofs.

### F7 (info). The `pnpm spatial:pointer <dir>` forwarding works
`pnpm spatial:pointer ../shots` forwarded the argument and resolved it relative to the cwd. In my symlinked-`node_modules` worktree, pnpm printed an "installing dependencies / workspace hoist directory is not a real directory" error before the script. That came from my symlink setup, not from the plan: the script still ran. The brief did not ask me to test an install in a real tree.

## Checks run

| Check | Result |
|---|---|
| Diff of the 8 SOW code blocks against `ref/scripts/*` | PASS except F3 (header line only) |
| Reference run in a throwaway worktree (HEAD, symlinked `node_modules`), `pnpm spatial:pointer ../shots` | PASS: 10 of 13 passed, exit 1, 13 screenshots, about 3 m 55 s |
| Output against `ref/expected-run-on-head.txt` | PASS: identical on all 13 lines, apart from camera delta 2.398 against 2.432 (the SOW allows this) and the screenshot path. The three FAILs are `data-table-facet`, `game-map-no-errors` and `game-map-pin-no-subtitle`, with the expected messages |
| `package.json` line inserted after `spatial:check` | PASS: valid, one added line |
| Port 4185 after the run, and after the F1 abort | PASS: `000` both times; 4184 still answers 200 |
| Repo writes: `git status` in the worktree after the run | PASS: only the scripts, the `package.json` line and `node_modules` (my symlink). Screenshots went to the given dir. The real repo `git status` is clean |
| Negative 1: thumb drag changed to 0 px | PASS (check can fail): `FAIL scroller-thumb-drag: the thumb moved 0 px down; expected more than 50`, exit 1 |
| Negative 2 (SOW-02's): `Music` changed to `Menu` | PASS: `FAIL menu-checkbox-row: Music aria-checked after the press and a reopen is true, expected false`, exit 1 |
| Facet sensitivity: patched the two source faults in the scratch worktree | The proof first failed with half the fix (counts only): `the Ripe checkbox is false after the press`, because the rows were still stacked. With both edits it PASSED: `Ripe/Ripe/Growing/... -> Ripe/Ripe/Ripe/...`. This confirms the plan's Findings 1 and 2 and shows the proof is not fooled by half a fix |
| Bad-slug abort | Raw stack trace, exit 1, server cleaned up (F1) |
| Not run | SOW-05's `pnpm test` and `git grep DBG` (no code was written in the real repo). `game-map` faults 3 and 4 were not diagnosed or fixed. A second full run for flakiness was not done |

## Faithful / sized / pinned / ordered / verifiable

- **Faithful:** yes. Nothing in `src/` is touched, no new dependency, the script lives under `scripts/` (not `tests/`), the proofs use the real mouse, and failures are reported as failures (no weakened asserts).
- **Sized:** SOW-01 is about 330 lines of pasted code, which is large for Haiku but has no free design. SOW-02 to 04 are small.
- **Pinned:** the trickiest code (hook, thumb lookup, drag) is given complete and I ran it.
- **Ordered:** SOW-01 creates the four stubs, so 02, 03 and 04 each own one file and are parallel-safe. Confirmed from the file tables.
- **Verifiable:** every SOW has commands with expected output and a negative check. SOW-02 has one for the menu only, and the facet proof expects a FAIL, which is by design.

## Note for the SOW-05 amendment

The plan says SOW-05 accepts 10 of 13 or 13 of 13. After SOW-06..08 land, the F1 fix will matter more, because a crash on a fixed page should still print a FAIL line rather than a stack trace.
