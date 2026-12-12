# SOW 02: menu proofs and the data-table facet proof

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01 · Parallel-safe: yes with SOW 03 and 04 (shares no file with them); it only fills `proofs-menu.mjs` and `proofs-facet.mjs`_
_Status: todo · Assignee: implementer_

## Goal
Fill the two stub modules with the dropdown-menu proofs (open by pointer, a plain row, a checkbox row, a radio row) and the data-table facet proof. Serves "menu rows ... data-table facet rows" of the conviction's Done-means.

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
| modify | `scripts/spatial-pointer/proofs-menu.mjs` | replace the one-line stub with the code below |
| modify | `scripts/spatial-pointer/proofs-facet.mjs` | replace the one-line stub with the code below |

## API (exact)
Each file exports `proofs` as in SOW 01. Names: `menu-trigger`, `menu-plain-row`, `menu-checkbox-row`, `menu-radio-row` (page `spatial-dropdown-menu`); `data-table-facet` (page `spatial-data-table`).

## Verified facts the code relies on (observed on :4184)
- Menu: the board is open at load; status `Type to search, press a row, or step with the arrows`; pressing the `Menu` trigger closes it (`The menu is closed.`), again opens it (`The menu is open.`); pressing any row closes it, so a checkbox or radio state is read after pressing `Menu` again. The mirror holds 5 `[role="menuitem"]` nodes while open, 0 while closed. Labels `Menu`, `Decorate`, `Music`, `Fast`, `Normal`, `Market (opens at dawn)` each match exactly one object.
- Facet: `Status` matches two objects on the page (this table's and the states table's); index 0 is the demo table. **The facet proof FAILS on the current source** because of two source faults (see plan.md, Findings 1 and 2). That is the expected result of this SOW's run; do not try to fix it. Expected failure line: `FAIL data-table-facet: the facet board offers [P-001, P-002, P-003, P-004, P-005, P-006, ...] where Ripe, Growing, Wilted and Empty are expected`.

## Steps
1. Overwrite `scripts/spatial-pointer/proofs-menu.mjs` with the code below, byte for byte.
2. Overwrite `scripts/spatial-pointer/proofs-facet.mjs` with the code below, byte for byte.

### `scripts/spatial-pointer/proofs-menu.mjs`
```js
import { check, mirror, mirrorNode, press, status } from "./harness.mjs";

const ITEMS = '[role="menuitem"]';
const OPEN = "Type to search, press a row, or step with the arrows";

export const proofs = [
  {
    name: "menu-trigger",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      check((await status(page)) === OPEN, `unexpected status at load: "${await status(page)}"`);
      const rowsOpen = (await mirror(page, ITEMS)).length;
      check(rowsOpen >= 5, `the menu should start open with its rows in the mirror, found ${rowsOpen}`);
      await press(page, { label: "Menu" });
      const closed = await status(page);
      const rowsClosed = (await mirror(page, ITEMS)).length;
      check(closed === "The menu is closed." && rowsClosed === 0, `after the trigger press: status "${closed}", ${rowsClosed} rows in the mirror`);
      await press(page, { label: "Menu" });
      const reopened = await status(page);
      const rowsAgain = (await mirror(page, ITEMS)).length;
      check(reopened === "The menu is open." && rowsAgain === rowsOpen, `after the second press: status "${reopened}", ${rowsAgain} rows`);
      return `trigger press: "${closed}" (${rowsOpen} -> ${rowsClosed} rows), again: "${reopened}" (${rowsAgain} rows)`;
    },
  },
  {
    name: "menu-plain-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const rows = (await mirror(page, ITEMS)).length;
      check(rows >= 5, `the menu should start open, found ${rows} rows`);
      // Control: a disabled row takes the press and does nothing, so the checks below can tell a real press from none.
      await press(page, { label: "Market (opens at dawn)" });
      const afterDisabled = await status(page);
      check(afterDisabled === OPEN && (await mirror(page, ITEMS)).length === rows, `a disabled row changed something: status "${afterDisabled}"`);
      await press(page, { label: "Decorate" });
      const after = await status(page);
      const left = (await mirror(page, ITEMS)).length;
      check(after === "The menu is closed." && left === 0, `after pressing Decorate: status "${after}", ${left} rows left in the mirror`);
      return `disabled row: no change; Decorate: menu open (${rows} rows) -> "${after}" (${left} rows)`;
    },
  },
  {
    name: "menu-checkbox-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const before = await mirrorNode(page, '[role="menuitemcheckbox"]', "Music");
      check(before.checked === "true", `Music should start checked, aria-checked is ${before.checked}`);
      await press(page, { label: "Music" });
      check((await status(page)) === "The menu is closed.", "pressing Music did not close the menu");
      await press(page, { label: "Menu" });
      const after = await mirrorNode(page, '[role="menuitemcheckbox"]', "Music");
      check(after.checked === "false", `Music aria-checked after the press and a reopen is ${after.checked}, expected false`);
      return `Music aria-checked ${before.checked} -> ${after.checked} (read after reopening the menu)`;
    },
  },
  {
    name: "menu-radio-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const normal = await mirrorNode(page, '[role="menuitemradio"]', "Normal");
      const fast = await mirrorNode(page, '[role="menuitemradio"]', "Fast");
      check(normal.checked === "true" && fast.checked === "false", `Normal ${normal.checked}, Fast ${fast.checked} at load; expected true, false`);
      await press(page, { label: "Fast" });
      check((await status(page)) === "The menu is closed.", "pressing Fast did not close the menu");
      await press(page, { label: "Menu" });
      const normalAfter = await mirrorNode(page, '[role="menuitemradio"]', "Normal");
      const fastAfter = await mirrorNode(page, '[role="menuitemradio"]', "Fast");
      check(fastAfter.checked === "true" && normalAfter.checked === "false", `after: Fast ${fastAfter.checked}, Normal ${normalAfter.checked}; expected true, false`);
      return `Fast aria-checked ${fast.checked} -> ${fastAfter.checked}, Normal ${normal.checked} -> ${normalAfter.checked} (read after reopening)`;
    },
  },
];
```

### `scripts/spatial-pointer/proofs-facet.mjs`
```js
import { check, mirror, press, waitWhere } from "./harness.mjs";

const STATUSES = ["Ripe", "Growing", "Wilted", "Empty"];

/** The text of each table row the mirror holds for the first table: "P-015, River plot 2, Ripe, 2 tiles, 718". */
async function plotRows(page) {
  const rows = await mirror(page, '[role="row"]');
  return rows.filter((r) => r.text.startsWith("Select row")).map((r) => r.text.slice("Select row".length));
}
const statusOf = (row) => (/, (Ripe|Growing|Wilted|Empty),/.exec(row) ?? [])[1];

export const proofs = [
  {
    name: "data-table-facet",
    page: "spatial-data-table",
    async run({ page }) {
      const before = await plotRows(page);
      check(before.length >= 5, `expected the table's rows in the mirror, found ${before.length}`);
      check(new Set(before.map(statusOf)).size > 1, "the rows at load should hold more than one status");
      // Two "Status" triggers are on the page (this table's and the states table's): the first is this one.
      await press(page, { label: "Status" }, { nth: 0, settle: 1500 });
      const trigger = (await mirror(page, "button")).filter((b) => b.text === "Status")[0];
      check(trigger.expanded === "true", `the Status facet did not open, aria-expanded is ${trigger.expanded}`);
      const boxes = (await mirror(page, '[role="checkbox"]')).map((c) => c.text).filter((t) => !t.startsWith("Select"));
      check(STATUSES.every((s) => boxes.includes(s)), `the facet board offers [${boxes.slice(0, 6).join(", ")}${boxes.length > 6 ? ", ..." : ""}] where Ripe, Growing, Wilted and Empty are expected`);
      const ripe = await waitWhere(page, { label: "Ripe" });
      const growing = await waitWhere(page, { label: "Growing" });
      check(Math.abs(ripe.y - growing.y) > 10, `the facet rows Ripe and Growing stand at the same place (y ${Math.round(ripe.y)} and ${Math.round(growing.y)}): they are stacked`);
      await press(page, { label: "Ripe" });
      const box = (await mirror(page, '[role="checkbox"]')).find((c) => c.text === "Ripe");
      check(box && box.checked === "true", `the Ripe checkbox is ${box ? box.checked : "missing"} after the press`);
      const after = await plotRows(page);
      check(after.length > 0 && after.every((row) => statusOf(row) === "Ripe"), `rows after the press: ${after.map(statusOf).join(", ")}; expected only Ripe`);
      return `Status facet opened; Ripe aria-checked -> true; mirrored rows ${before.map(statusOf).join("/")} -> ${after.map(statusOf).join("/")}`;
    },
  },
];
```

## Acceptance checks
- [ ] `for f in scripts/spatial-pointer/proofs-menu.mjs scripts/spatial-pointer/proofs-facet.mjs; do node --check $f || echo BAD $f; done`: prints nothing
- [ ] `SPATIAL_POINTER_ONLY=menu-trigger,menu-plain-row,menu-checkbox-row,menu-radio-row pnpm spatial:pointer /tmp/sp-shots`: exit 0 and exactly:
```
PASS menu-trigger: trigger press: "The menu is closed." (5 -> 0 rows), again: "The menu is open." (5 rows)
PASS menu-plain-row: disabled row: no change; Decorate: menu open (5 rows) -> "The menu is closed." (0 rows)
PASS menu-checkbox-row: Music aria-checked true -> false (read after reopening the menu)
PASS menu-radio-row: Fast aria-checked false -> true, Normal true -> false (read after reopening)
4 of 4 proofs passed. Screenshots: /tmp/sp-shots
```
- [ ] `SPATIAL_POINTER_ONLY=data-table-facet pnpm spatial:pointer /tmp/sp-shots`: exit **1** and the line `FAIL data-table-facet: the facet board offers [P-001, P-002, P-003, P-004, P-005, P-006, ...] where Ripe, Growing, Wilted and Empty are expected` (this is the correct result today; report it, do not change code). Read `/tmp/sp-shots/data-table-facet.png`: the Status board is open with overlapping text.
- [ ] Negative check for the menu: `cp scripts/spatial-pointer/proofs-menu.mjs /tmp/proofs-menu.bak`, then `sed -i '0,/{ label: "Music" }/s//{ label: "Menu" }/' scripts/spatial-pointer/proofs-menu.mjs`; `SPATIAL_POINTER_ONLY=menu-checkbox-row pnpm spatial:pointer /tmp/sp-shots` prints `FAIL menu-checkbox-row: Music aria-checked after the press and a reopen is true, expected false` and exits 1. Restore with `cp /tmp/proofs-menu.bak scripts/spatial-pointer/proofs-menu.mjs`; `diff /tmp/proofs-menu.bak scripts/spatial-pointer/proofs-menu.mjs` prints nothing.
- [ ] `git status --short`: only the two files of this SOW are modified (relative to SOW 01's state), nothing else new.

## Do not touch
- `harness.mjs`, `browser-hook.mjs`, the entry script, `proofs-select.mjs`, `proofs-scroller.mjs`, `proofs-map.mjs`, `package.json`, anything under `src/`.

## Commit
Leave uncommitted.

## Amendments
- Review follow-up (architect): `press` now fails when a lookup matches other than exactly one object (or not more than `nth`); the code in this SOW is unchanged and was re-run with it (see the expected lines). The code block is now the file byte for byte (no `// FILE:` header).
