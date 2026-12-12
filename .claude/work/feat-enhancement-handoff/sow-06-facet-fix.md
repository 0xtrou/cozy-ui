# SOW 06: the data-table facet shows the column's values, one row each

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01-04 (for the pointer check); 05 not needed · Parallel-safe: no (rewrites the generated `public/r/*` files; run 06, then 07, then 08)_
_Status: todo · Assignee: implementer_

## Goal
Fix two faults in `SpatialDataTable`'s facet board that `pnpm spatial:pointer` finds (`data-table-facet`): the options were the first column's values (plot ids) instead of the facet's column, and every option row stood at the top of the list. Serves "PR A must not ship a broken control" and the conviction's "failed is failed" (the proof turns from FAIL to PASS).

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

## Findings behind the edits (verified)
- `facetCounts(rows, query, facets, except, read, cells)` takes a **column index** as `except` and reads that column. `SpatialDataTable` called it with `countsOf(index)`, where `index` is the facet's position in the `facets` prop (0): column 0 is ID. `at(id)` (defined in the same component) maps a column id to its index, and `facet.column` in that map is the column id (a string).
- `SpatialList` calls its child as `(item, index, box)`; `box` is the row's place in the list. `FacetBoard` ignored it and `FacetOptionRow` placed every row with `frame.place({ x: 0, y: 0, ... })`. The Select and Menu rows use their own `box`.
- A source-text test (`tests/spatial-data-table.test.mjs`, "the facet board, the Columns menu, ...") pinned the faulty text `facet.options ?? countsOf(index).map`; it is updated here. The component imports three and react, so the logic cannot be run in the dependency-free tests (`tests/dependency-free.test.mjs` forbids it); the pins are source-text pins, as the rest of that file is, and the pointer proof is the behavioural check.

## Files
| Action | Path | What goes in it |
|---|---|---|
| modify | `src/spatial/components/spatial-data-table.tsx` | the five edits below |
| modify | `tests/spatial-data-table.test.mjs` | two edits below |
| generated | `public/r/spatial-data-table.json` | by `pnpm -s spatial:collect` |

## Steps
1. In `src/spatial/components/spatial-data-table.tsx` make these edits (old text -> new text, each old text unique):
   1. old: `{(option) => <FacetOptionRow option={option} count=`
      new: `{(option, _index, box) => <FacetOptionRow box={box} option={option} count=`
   2. old: `function FacetOptionRow({ option, count, on, onToggle, material }: { option: string; count: number;`
      new: `function FacetOptionRow({ box, option, count, on, onToggle, material }: { box: SpatialBox; option: string; count: number;`
   3. old: `<group position={frame.place({ x: 0, y: 0, width, height: DT.popItemHeight })}>`
      new: `<group position={frame.place({ x: box.x, y: box.y, width, height: DT.popItemHeight })}>`
   4. old: `{facetPieces.map(({ facet, index, chips, active, box }) => (`
      new: `{facetPieces.map(({ facet, chips, active, box }) => (`
   5. `replace_all`: old `countsOf(index)` new `countsOf(at(facet.column))` (two occurrences, both on the `<FacetBoard ...>` line)
2. In `tests/spatial-data-table.test.mjs`:
   1. Insert these four lines directly after the line `  assert.ok(spatial.includes("facetCounts("), "the facet's counts are the state module's");`:
```js
  // facetCounts reads and excepts a COLUMN index: the facet's own position in `facets` listed the first column's values (the ids).
  assert.ok(spatial.includes("countsOf(at(facet.column))") && !spatial.includes("countsOf(index)"), "a facet's options are the counts of its column, not of its place in the facets list");
  // SpatialList hands each row its box: a row that drops it stands at the list's top with every other row.
  assert.ok(spatial.includes("(option, _index, box) => <FacetOptionRow box={box}") && spatial.includes("frame.place({ x: box.x, y: box.y, width, height: DT.popItemHeight })"), "a facet option stands where the list puts it");
```
   2. In the line containing `assert.ok(spatial.includes("facet.options ?? countsOf(index).map")` replace `countsOf(index)` with `countsOf(at(facet.column))`.
3. Run `pnpm -s spatial:collect`.

## Acceptance checks
- [ ] `pnpm -s typecheck`: exit 0, prints only `$ tsc -b`
- [ ] `pnpm -s spatial:collect`: ends with `√ Building registry.`; then `git status --short` lists the files of this SOW and of the earlier fix SOWs, and nothing else
- [ ] `pnpm -s test 2>&1 | grep -E "^# (pass|fail)"`: `# fail 0` (see Observed below for the pass count)
- [ ] `pnpm -s spatial:collect && git status --short | wc -l`: same number as before the second run (the collect is idempotent)
- [ ] Observed in the scratch run: after this SOW alone `pnpm -s test` prints `# pass 596` and `# fail 0`; `git status --short` lists `public/r/spatial-data-table.json`, `src/spatial/components/spatial-data-table.tsx`, `tests/spatial-data-table.test.mjs`.
- [ ] `SPATIAL_POINTER_ONLY=data-table-facet pnpm spatial:pointer /tmp/sp-shots`: exit 0 and
```
PASS data-table-facet: Status facet opened; Ripe aria-checked -> true; mirrored rows Ripe/Ripe/Growing/Growing/Wilted/Wilted/Ripe/Ripe -> Ripe/Ripe/Ripe/Ripe/Ripe/Ripe/Ripe/Ripe
1 of 1 proofs passed. Screenshots: /tmp/sp-shots
```
  Read `/tmp/sp-shots/data-table-facet.png`: the Status board lists Ripe, Growing, Wilted, Empty on four separate lines with counts, and the table below shows only Ripe rows.
- [ ] Negative check: `cp src/spatial/components/spatial-data-table.tsx /tmp/sdt.bak`, then `sed -i 's/frame.place({ x: box.x, y: box.y, width, height: DT.popItemHeight })/frame.place({ x: 0, y: 0, width, height: DT.popItemHeight })/' src/spatial/components/spatial-data-table.tsx`. Then `SPATIAL_POINTER_ONLY=data-table-facet pnpm spatial:pointer /tmp/sp-shots` prints a line starting `FAIL data-table-facet:` (observed: `the Ripe checkbox is false after the press`) and exits 1, and `pnpm -s test 2>&1 | grep "^not ok"` lists `the 3D data table is the kit's parts, on plain columns and rows`. Restore with `cp /tmp/sdt.bak src/spatial/components/spatial-data-table.tsx`; `git diff --stat` is as before.

## Do not touch
- Any other file under `src/`, `scripts/`, `registry.json` (it must not change; if `git status` shows it, report), `packages/`.
- Do not "fix" the unused `index` field that `facetPieces` still builds: leave it.

## Commit
Leave uncommitted.

## Amendments
_none_
