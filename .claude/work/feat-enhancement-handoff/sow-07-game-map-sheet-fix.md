# SOW 07: a place without a second line no longer blanks the page

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 06 (same generated files, run after it), 01-04 for the pointer check · Parallel-safe: no (rewrites the generated `public/r/*` files; run 06, then 07, then 08)_
_Status: todo · Assignee: implementer_

## Goal
Fix `PlaceSheetBoard` of the Spatial game map, which read a layout row that does not exist for a place with a description and no second line (Tea house), threw, and blanked the whole page when its pin was pressed. Serves "PR A must not ship a page that blanks"; the proof `game-map-pin-no-subtitle` turns from FAIL to PASS.

## Rules for this SOW (read first)
- This SOW edits `src/spatial/**` and one test file; the edits are given as exact old/new text. Use the Edit tool with the old text copied exactly; each old text occurs exactly once unless the SOW says `replace_all`. Do not change anything else, not even whitespace.
- Generated files change on purpose: `pnpm -s spatial:collect` rewrites `public/r/*.json` (and may rewrite `registry.json`); that is expected and is part of this SOW. Do not edit them by hand.
- SOWs 06, 07 and 08 are run one after the other, never together (they share the generated files).
- Write the file contents below **exactly as given**. Do not rename, reorder, "improve", add comments, or change a number or a string. If something looks wrong, stop and report it; do not fix it.
- Leave everything **uncommitted** (no `git add`, no `git commit`). Opus commits.
- Never write a file into the repository root. Scratch files go in `/tmp`.
- Pointer proofs need SOWs 01 to 04 done (`ls scripts/spatial-pointer/proofs-*.mjs` lists five files, none a one-line stub). If they are not, skip the `pnpm spatial:pointer` checks and say so.
- Touch only the files in this SOW's Files table. Do not stop or restart the dev server on port 4184 (it is the owner's).
- The dev-only React error "Hydration failed ..." is noise. The harness already filters it; do not add code for it.
- Port 4185 must be free (`curl -s -o /dev/null -w "%{http_code}" http://localhost:4185/` prints `000`) before a run; the script starts and stops its own server there.
- A full run takes minutes; give long commands a timeout of at least 300000 ms (or run them in the background and wait).
- Known traps (each one is already handled in the code below, which is why you must not edit it): in R3F 9.8.2 a host fiber's `stateNode` is an instance and the THREE object is `.object`; the canvas is scrolled into view before anything is projected (off-screen y misses silently); `mouse.move` comes before `mouse.down` so pointerover fires; a board is given time to open before a row is pressed.

## Findings behind the edit (verified)
- `PlaceSheetBoard` builds `blocks` from only the parts that exist: the image (if `typeof marker.image === "string"`), the head, the second line (`line`, if `typeof marker.subtitle === "string"`), the description (if a string). `rows = layoutColumn(..., blocks, ...)` returns one box per block, in that order.
- It then read `subBox = rows[hasImage ? 2 : 1]` (correct, only used when `line`) and `descBox = rows[hasImage ? 3 : 2]`. With no `line` the description is one row earlier, so `rows[2]` was `undefined` for Tea house and `descBox.y` threw `TypeError: Cannot read properties of undefined (reading 'y')`.
- The 2D panel (`src/components/ui/game-map.tsx`) draws each block only when the marker has it (`selected.subtitle != null && ...`, `selected.description != null && ...`) in a flex column with a 10px gap; the 3D column gives the same gap (`panel.gap`) between the blocks that exist. So the description's row is one earlier when there is no second line. No design value is added.
- Observed after the fix: the Tea house sheet shows the title "Tea house", "Shops · Village", the dashed edge and "Sit with neighbours and hear the news." (read in a screenshot).

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/components/spatial-game-map.tsx` | one edit below |
| modify | `tests/spatial-game-map.test.mjs` | one insertion below |
| generated | `public/r/spatial-game-map.json` | by `pnpm -s spatial:collect` |

## Steps
1. In `src/spatial/components/spatial-game-map.tsx` (inside `PlaceSheetBoard`):
   old (one line): `  const descBox = rows[hasImage ? 3 : 2];`
   new (two lines):
```tsx
  // The description follows the second line when the place has one, and the head when it has none: the rows are only the blocks that exist.
  const descBox = rows[(hasImage ? 3 : 2) - (line ? 0 : 1)];
```
2. In `tests/spatial-game-map.test.mjs`, inside the test `the sheet's own lines are the rule's: chip, title, small, second line, description and close`, directly after the line `  assert.equal(mapPanelDivider(theme), cssColorString(cssColor("color-mix(in srgb, var(--cz-outline) 25%, transparent)", theme)));` and before that test's closing `});`, insert:
```js
  // The panel's blocks are the ones that exist (game-map.tsx: `selected.subtitle != null && ...`, `selected.description != null && ...`): a place with a
  // description and no second line has its description in the row after the head, and a row that is not there is not read.
  const sheet = source("../src/spatial/components/spatial-game-map.tsx");
  assert.ok(sheet.includes("const descBox = rows[(hasImage ? 3 : 2) - (line ? 0 : 1)];"), "the description's row follows the second line only when there is one");
  assert.ok(map.includes("selected.subtitle != null &&") && map.includes("selected.description != null &&"), "the 2D panel draws each block only when the marker has it");
```
3. Run `pnpm -s spatial:collect`.

## Acceptance checks
- [ ] `pnpm -s typecheck`: exit 0, prints only `$ tsc -b`
- [ ] `pnpm -s spatial:collect`: ends with `√ Building registry.`; then `git status --short` lists the files of this SOW and of the earlier fix SOWs, and nothing else
- [ ] `pnpm -s test 2>&1 | grep -E "^# (pass|fail)"`: `# fail 0` (see Observed below for the pass count)
- [ ] `pnpm -s spatial:collect && git status --short | wc -l`: same number as before the second run (the collect is idempotent)
- [ ] Observed in the scratch run after SOWs 06 and 07: `# pass 596`, `# fail 0`; `git status --short` adds `public/r/spatial-game-map.json`, `src/spatial/components/spatial-game-map.tsx`, `tests/spatial-game-map.test.mjs` to SOW 06's files.
- [ ] `SPATIAL_POINTER_ONLY=game-map-pin-no-subtitle,game-map-pin,game-map-waypoint pnpm spatial:pointer /tmp/sp-shots`: exit 0 and
```
PASS game-map-pin: status "3 of 5 regions named" -> "Morning market"; pin aria-pressed -> true
PASS game-map-pin-no-subtitle: status -> "Tea house"
PASS game-map-waypoint: status "Lantern festival" -> "Lantern festival · waypoint set"; toggle aria-pressed false -> true; Waypoint flag in the mirror 0 -> 1
3 of 3 proofs passed. Screenshots: /tmp/sp-shots
```
  Read `/tmp/sp-shots/game-map-pin-no-subtitle.png`: the Tea house sheet is open at the foot of the map with its title, "Shops · Village", a dashed line and its description.
- [ ] Negative check: `cp src/spatial/components/spatial-game-map.tsx /tmp/sgm.bak`; `sed -i 's/const descBox = rows\[(hasImage ? 3 : 2) - (line ? 0 : 1)\];/const descBox = rows[hasImage ? 3 : 2];/' src/spatial/components/spatial-game-map.tsx`; the proof prints `FAIL game-map-pin-no-subtitle: status after pressing the Tea house pin is "(no status line: the page is blank, the app crashed)", expected "Tea house"` and `pnpm -s test 2>&1 | grep "^not ok"` lists `the sheet's own lines are the rule's: chip, title, small, second line, description and close`. Restore from `/tmp/sgm.bak`.

## Do not touch
- Anything else in `spatial-game-map.tsx` (the `hasImage`, `blocks`, `subBox`, `headBox` lines stay), other files, `registry.json`.

## Commit
Leave uncommitted.

## Amendments
_none_
