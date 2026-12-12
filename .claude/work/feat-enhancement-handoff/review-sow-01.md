# Review of SOW-01 as implemented (commit 96b56dc)

Reviewer: Sonnet, separate from the architect and implementer. I changed no repo file except this note.

## Verdict: PASS on the code, with one harness hardening recommended

The diff is the SOW and the reference, byte for byte. The reported blank `select-single.png` is not a defect of the code or of `src/`. It is most likely a mid-run hot reload of the dev server, caused by another process rewriting `src/spatial/tokens.ts` in the shared tree. I could not reproduce the blank image itself, but I reproduced the hot update and one failed run with the same cause.

## Diff review
- `package.json`: exactly one added line, `"spatial:pointer": "node scripts/spatial-pointer-proof.mjs",`, after `spatial:check`. The JSON is valid.
- `scripts/spatial-pointer-proof.mjs`, `browser-hook.mjs`, `harness.mjs`, `proofs-select.mjs`: `cmp` against `ref/scripts/*` shows identical bytes.
- The four stubs (`proofs-menu`, `-facet`, `-scroller`, `-map`) each hold exactly `export const proofs = [];` plus a newline (checked with `cat -A`).
- Commit 96b56dc touches only those 9 files. Nothing is written into the repo root, and the screenshots went to the directory given as the argument.
- `node --check` on every file: clean.

## Acceptance checks
| Check | Result |
|---|---|
| `JSON.parse` of `package.json` and the grep | PASS |
| `node --check` on all scripts | PASS |
| `SPATIAL_POINTER_ONLY=select-single,select-multiple pnpm -s spatial:pointer <dir>`, run 3 times | run 1 PASS (exit 0), **run 2 FAIL**, run 3 PASS (exit 0) |
| Screenshots exist (2 files per run) | PASS |
| Port 4185 closed after the runs | PASS (`000`) |
| The SOW-01 negative checks | Not re-run. The second review ran them on the same code (F1 and F2 ones), and they passed |

Run 2 failed as `FAIL select-single: status after pressing Corn is "Crop: rice. Toppings: eggs. Press a trigger, ...", expected "Crop: corn."`. Its screenshot shows the Crop board open, Rice still ticked, Corn untouched: the demo was back at its start state. Runs 1 and 3 show the expected result: the Crop board closed, "Corn" and "Eggs" triggers visible, and the grey floor below. In neither image is the canvas blank.

## Why the screenshot can be blank, and why run 2 failed

Evidence:
1. **The press lookup is stable.** In 8 consecutive fresh pages, Corn's page position is identical at all four samples (705, 398), 300 ms apart, and all 8 presses gave `Crop: corn.`. So it is not an animation moving the row, and not capture timing after the board closes.
2. **The status line in the failure matches the page being reset.** The status in run 2 is the page's initial text, and the board is open as it is at load. The demo state had been thrown away after the press, or the press landed on a scene that was about to be replaced.
3. **A hot update hit one of my runs mid-test.** The vite log in my fourth instrumented run shows `hmr update /src/docs/examples/spatial-select-demo.tsx, ... /src/spatial/layer.tsx ... and 26 more` and `hot updated ...` messages in the page console. React Fast Refresh remounts the demo and the canvas, which resets state to the initial one (board open) and leaves the canvas blank for a moment. A screenshot taken then would show an empty 3D area.
4. **The trigger was a concurrent rewrite.** `src/spatial/tokens.ts` and `src/styles/tokens.css` had mtime 12:23:13, four seconds before that hot update (12:23:17). `git diff` shows no content change; it is the token build being re-run, by a hook or by the other sessions working in this tree (the log shows commits at 12:18 and 12:23). Any such rewrite during a proof run makes vite push an update to the open page.
5. In my controlled test (touching `tokens.ts` in a throwaway worktree three seconds after the page opened, then pressing) the press still succeeded, because the remount had finished by then. So the failure needs the rewrite to land in the window around the press or the screenshot. I did not reproduce the blank image itself and I do not claim it.

I did not find any sign in the architect's reference runs of this. Those runs (10 of 13 and 13 of 13) passed, and the architect worked in scratch copies that no other process was writing to.

Not a fault in `src/`: with no outside writes, 8 of 8 presses worked and the screenshots are fine.

## Finding (architect, medium): the dev server watches a tree that other work is writing to
`startServer()` in `scripts/spatial-pointer/harness.mjs` starts vite with file watching and HMR on. In a repo where hooks and other sessions rewrite generated files, a proof can fail or screenshot a remounting page for reasons unrelated to the control under test. This is a flaky-gate risk, and the failing run looks like a product fault.

Recommended fix (one line in `harness.mjs`, then the same in `ref/`):
```js
server: { port: PORT, strictPort: true, watch: null, hmr: false }
```
That stops vite from watching and from sending updates, so the page cannot be reloaded under a proof. Both options are standard vite server options and need no new dependency. I did not test this exact config end to end: the throwaway test I ran used `watch: null` only, and the press still passed in both cases, which shows it is harmless but not that it prevents the race. The architect should run the proof with a `touch src/spatial/tokens.ts` loop in the background before accepting it.

Optional second layer: have `openDemo` or the entry record `page.on("load")` and the console `[vite] hot updated` messages, and make `run` fail with a clear "the page was reloaded during the proof" if one arrives, so a reload is not reported as a failed press.

## Not run
- SOW-01's own negative checks again (done in the previous review on the identical code).
- A deterministic reproduction of the blank screenshot.

## Cleanup
The throwaway worktree is removed, port 4185 is closed, and :4184 was not touched. My scratch scripts are in `/tmp/claude-0/s/298453023789/scratchpad/rev3/`.
