# SOW 04: game map pin and Waypoint proofs

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01 · Parallel-safe: yes with SOW 02 and 03; fills only `proofs-map.mjs`_
_Status: todo · Assignee: implementer_

## Goal
Prove the game map by pointer: a real press on a pin selects it, the Waypoint toggle sets the flag, and (the two proofs the source currently fails) the page survives pointer movement over the map and a press on a pin without a subtitle. Serves the conviction's "game map Waypoint" and its rule that a failed proof is reported as failed.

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
| modify | `scripts/spatial-pointer/proofs-map.mjs` | replace the one-line stub with the code below |

## API (exact)
`proofs` on page `spatial-game-map`: `game-map-no-errors`, `game-map-pin`, `game-map-pin-no-subtitle`, `game-map-waypoint`.

## Verified facts the code relies on (observed on :4184)
- The demo loads with the place sheet of "Lantern festival" open; status `Lantern festival`. The sheet is closed by the DOM button `Deselect` (status then `3 of 5 regions named`).
- The "Waypoint" control of the demo is a **DOM toggle** (`button` named `Waypoint`, `aria-pressed`), not a 3D control. A real click on it sets the status to `Lantern festival · waypoint set` and puts a `role="img"` node labelled `Waypoint` into the mirror. The proof says so in its comments; it is not a 3D pointer proof of the Waypoint, which has no pointer path.
- Pins have no `label` prop; their component carries `marker`, so the lookup is `{ marker: "Morning market" }`. Pressing it after Deselect gives status `Morning market` and the mirror button `Morning market, Shops` `aria-pressed="true"`.
- **Two proofs FAIL on the current source** (see plan.md Findings 3 and 4): while the sheet is open every pointer move over the canvas throws `RangeError: Maximum call stack size exceeded` (three raycast recursion); and pressing the `Tea house` pin blanks the page (`TypeError: Cannot read properties of undefined (reading 'y')` in `PlaceSheetBoard`). Those FAIL lines are the correct result today. Do not change code to make them pass.

## Steps
1. Overwrite `scripts/spatial-pointer/proofs-map.mjs` with the code below, byte for byte.

### `scripts/spatial-pointer/proofs-map.mjs`
```js
import { check, mirror, press, status } from "./harness.mjs";

export const proofs = [
  {
    // The place sheet is open at load (Lantern festival). Any pointer move over the canvas then throws
    // "Maximum call stack size exceeded" inside three's raycast.
    name: "game-map-no-errors",
    page: "spatial-game-map",
    async run({ page, errors }) {
      for (const [x, y] of [[400, 300], [600, 300], [700, 450], [838, 430], [1000, 350], [500, 600]]) {
        await page.mouse.move(x, y);
        await page.waitForTimeout(300);
      }
      check(errors.length === 0, `${errors.length} uncaught errors while the pointer moved over the map, first: ${errors[0]}`);
      return "no uncaught page error while the pointer moved over the map";
    },
  },
  {
    name: "game-map-pin",
    page: "spatial-game-map",
    async run({ page }) {
      // Deselecting (a DOM button, a real click) closes the place sheet that is open at load.
      await page.getByRole("button", { name: "Deselect", exact: true }).click();
      await page.waitForTimeout(1200);
      const before = await status(page);
      check(before === "3 of 5 regions named", `unexpected status after Deselect: "${before}"`);
      await press(page, { marker: "Morning market" });
      const after = await status(page);
      check(after === "Morning market", `status after pressing the pin is "${after}", expected "Morning market"`);
      const pin = (await mirror(page, "button[aria-pressed]")).find((b) => b.text === "Morning market, Shops");
      check(pin && pin.pressed === "true", `the Morning market pin aria-pressed is ${pin ? pin.pressed : "missing"}`);
      return `status "${before}" -> "${after}"; pin aria-pressed -> ${pin.pressed}`;
    },
  },
  {
    // Tea house has no subtitle: its place sheet reads a layout row that is not there and throws, which blanks the page.
    name: "game-map-pin-no-subtitle",
    page: "spatial-game-map",
    async run({ page }) {
      await page.getByRole("button", { name: "Deselect", exact: true }).click();
      await page.waitForTimeout(1200);
      await press(page, { marker: "Tea house" });
      const after = await status(page);
      check(after === "Tea house", `status after pressing the Tea house pin is "${after}", expected "Tea house"`);
      return `status -> "${after}"`;
    },
  },
  {
    // The Waypoint control of the demo is a DOM toggle above the stage, not a 3D control: a real click on it, and the
    // map's flag shows in the mirror as role="img" "Waypoint".
    name: "game-map-waypoint",
    page: "spatial-game-map",
    async run({ page }) {
      const flags = async () => (await mirror(page, '[role="img"]')).filter((n) => n.label === "Waypoint" || n.text === "Waypoint").length;
      check((await flags()) === 0, "the Waypoint flag is in the mirror before the toggle");
      const before = await status(page);
      check(before === "Lantern festival", `unexpected status at load: "${before}"`);
      const toggle = page.getByRole("button", { name: "Waypoint", exact: true });
      check((await toggle.getAttribute("aria-pressed")) === "false", "the Waypoint toggle should start off");
      await toggle.click();
      await page.waitForTimeout(1200);
      const after = await status(page);
      check(after === "Lantern festival · waypoint set", `status after the click is "${after}"`);
      const pressed = await toggle.getAttribute("aria-pressed");
      check(pressed === "true", `the toggle's aria-pressed is ${pressed}`);
      check((await flags()) === 1, `expected one Waypoint flag in the mirror after the click, found ${await flags()}`);
      return `status "${before}" -> "${after}"; toggle aria-pressed false -> true; Waypoint flag in the mirror 0 -> 1`;
    },
  },
];
```

## Acceptance checks
- [ ] `node --check scripts/spatial-pointer/proofs-map.mjs`: prints nothing
- [ ] `SPATIAL_POINTER_ONLY=game-map-no-errors,game-map-pin,game-map-pin-no-subtitle,game-map-waypoint pnpm spatial:pointer /tmp/sp-shots`: exit **1** and exactly:
```
FAIL game-map-no-errors: 6 uncaught errors while the pointer moved over the map, first: Maximum call stack size exceeded
PASS game-map-pin: status "3 of 5 regions named" -> "Morning market"; pin aria-pressed -> true
FAIL game-map-pin-no-subtitle: status after pressing the Tea house pin is "(no status line: the page is blank, the app crashed)", expected "Tea house"
PASS game-map-waypoint: status "Lantern festival" -> "Lantern festival · waypoint set"; toggle aria-pressed false -> true; Waypoint flag in the mirror 0 -> 1
2 of 4 proofs passed. Screenshots: /tmp/sp-shots
```
- [ ] Negative check: change `marker: "Morning market"` to `marker: "Morning markett"` (backup first): `SPATIAL_POINTER_ONLY=game-map-pin pnpm spatial:pointer /tmp/sp-shots` prints `FAIL game-map-pin: nothing pressable found for {"marker":"Morning markett"} (nth 0) after 20000 ms`, exit 1. Restore; `diff` prints nothing.
- [ ] Read `/tmp/sp-shots/game-map-waypoint.png`: the map is visible with a flag on it. Read `/tmp/sp-shots/game-map-pin-no-subtitle.png`: it is blank (that is the defect being recorded).

## Do not touch
- Every file except `proofs-map.mjs`.

## Commit
Leave uncommitted.

## Amendments
- Review follow-up (architect): `press` now fails when a lookup matches other than exactly one object (or not more than `nth`); the code in this SOW is unchanged and was re-run with it (see the expected lines). The code block is now the file byte for byte (no `// FILE:` header).
