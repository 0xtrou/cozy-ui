# Review of the plan, batch 1 (SOW 01 to 10)

Verdict: **pass with changes requested** (no blocker; the SOWs build and pass as written; fix the items below before handing to Haiku).

Applied SOW 01 to 09 in order in a throwaway worktree of c7dc51b. Every SOW code block equals its `ref/` file byte for byte (script check); the four `.patch` files apply and equal the SOW prose.

## Findings, most severe first
1. (architect) Conviction Decision 2 says parity SOW-09 owns the glob load of `proofs-*.mjs`. SOW-09 instead hand-edits `scripts/spatial-pointer-proof.mjs` (import plus array). Every later proof SOW would edit that same line and conflict. Make SOW-09 do the glob change.
2. (architect) CURRENCY_RULE fields not held to the stylesheet (PLAYBOOK 12): `hoverWash` 7%, `pressWash` 12%, `addDropHover` 3, `addDropPress` 0, `alertShadow`, `wellShadow`. Mutating each (7% to 9%, 3 to 4, bevel to well, 12 to 20, 0 to 1) leaves `# fail 0`. Add `plastic.declares` lines (css 1616, 1617, 1631, 1632, 1636). The `.cz-currency__add:hover` -1px lift and `:active` +2px sink are not carried, only the drop (undocumented).
3. (architect) Pointer proof `currency-bar-add` is timing-flaky: it failed once ("announced ... got []") while another browser job ran, and passed twice alone. It reads the announcement right after the 1200 ms press settle with a 500 ms settle in the component; poll (waitWhere-style) instead of a single read.
4. (architect) The horizontal 2D bar has `flex-wrap: wrap; max-width: 100%; align-items: center`. The twin never wraps and top-aligns. Many currencies overflow at 390 px; a capped chip at size sm is 36.2 vs 35 tall, so the alignment differs by 0.6 px. Not stated in the entry notes. Note it, or wrap.
5. (architect) SOW-01 negative says `# pass 3`; the command also runs `spatial-icon.test.mjs`, so the real output is `# pass 6`, `# fail 1`. SOW-03 negative 2 says `not ok 2` but the combined command prints `not ok 6`. SOW-06's `ChipBody` API line says `SpatialSurfaceHandlers`; the code uses `ComponentProps<typeof SpatialSurface>["handlers"]`.
6. (architect) SOW-10 step 4 needs a commit ("after committing, git worktree add ... HEAD") but implementers leave work uncommitted and Haiku does not commit. Say "Opus commits first" or build the clean worktree from a copy. SOW-10 also lets Haiku "fix anything that does not line up", which invites design changes; limit it to reporting.
7. (architect, minor) SOW-03 "negative" test 3 of game-time (`floored`) tests a hypothetical function, not the copy; it can never fail. SOW-06 has no behavioural check, only tsc and a grep (the boundary test does not scan `currency-bar-parts.tsx`; the grep stands in for it). `DeltaPill` uses a bare z offset `0.004`.
8. (note) A wallet of unbounded currencies is drawn as chips, not a `SpatialList` in a `SpatialScroller` (PLAYBOOK 4). The SOW argues "a handful"; that is acceptable but is an exception to a non-negotiable, so Opus should accept it knowingly. The 2D `role="group" "Wallet"` is not carried (named in the notes, planned for F4).

## Checks run (all in the worktree)
- SOW 01: `spatial-icon-vars` + `spatial-icon` 7/7 pass; `tsc -b` empty; negative (`iconSvg(markup,`) gives `not ok 4`, pass 6, fail 1: PASS.
- SOW 02: 7/7; `grep -c SpatialTextVariant text.tsx` 0; negative (delete the object line) gives `not ok 1`: PASS.
- SOW 03: 7/7 on Node 22.23.5; three mutations of the copies (sum in canAfford, ceil to floor, compact threshold) each fail the parity test; mutating the 2D `economy-core.tsx` threshold also fails it, so the slicing really reads the 2D source: PASS.
- SOW 04: smoke output equals the SOW exactly (96.00000000000001 44 6.8 41.2 ...); `iconEm 1.8` negative gives 97.6...: PASS.
- SOW 05: 10/10; `iconEm` negative gives `not ok 2` and `not ok 7`, fail 2: PASS (but see finding 2).
- SOW 06: tsc clean; 5 exported functions; no colour literal; the `addGlyphEmX` negative gives TS2551 at (123,19): PASS.
- SOW 07: 12/12; negative (`kind: "image"`) gives `not ok 11`: PASS. Boundary test passes after collect (fails before, as the plan says).
- SOW 08: collect ends `Building registry`; `spatial-collect --check`: 43 components, 100 foundation files, 113 pages, in step; order 40 negative gives "share order 40", rc 1: PASS.
- Second `pnpm -s spatial:collect`: no diff (status and diff md5 identical): PASS.
- `pnpm -s test`: 623 tests, 622 pass, 0 fail, 1 skipped: PASS.
- Never-installed worktree (`node --import ./tests/resolve-ts.mjs --test tests/*.test.mjs`, no node_modules): 623 tests, 618 pass, 0 fail, 5 skipped (the 4 extra skips are existing "three/sonner/shadcn not installed" skips; the new tests all run, so `stripTypeScriptTypes` works with no node_modules): PASS.
- `pnpm -s contrast`: every line ok, no failure: PASS.
- SOW 09: three proofs on the batch tree: `currency-bar-select` and `-capped-has-no-plus` PASS; `currency-bar-add` PASS twice alone, FAIL once under load (finding 3). Negative (`onPress: () => undefined`) gives `FAIL currency-bar-select ... "Press a chip, a +, or a button below"`: PASS.
- Not run: SOW 10 `pnpm build`, full `pnpm spatial:pointer` (only the wallet proofs), a screen reader, a headset.

## Visual (1280 px; before = HEAD on :4184, after = batch 1 on my own server)
- `spatial-inventory`, `-item-card`, `-gallery`, `-character-info`, plastic (and glass for the first three): the icon art gets its dark brown outline back (pumpkin, gem, coin, fish, lantern, tree, teapot, hoe, the character's face and cheeks). Before they were flat shapes. Compared with the 2D inventory and item-card pages (screenshots read), the after matches the 2D art; the change is an improvement and brings the twins closer to 2D. No regression seen in text, layout or surfaces; no page errors.
- Currency bar at 1280 and 390, plastic and glass: three pill chips (coin 1,250 with green +, gem 40 with +, energy 35 / 60 with a thin green bar and no +) above three buttons; icons outlined; nothing cut off at 390 px; glass shows frosted pale pills with no dark drop. Close to the 2D `.cz-currency-bar`. The delta pill, shake and hover wash were not seen (transient).
