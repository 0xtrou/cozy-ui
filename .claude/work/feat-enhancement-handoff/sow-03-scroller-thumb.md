# SOW 03: scrollbar thumb drag with navigation held

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: 01 · Parallel-safe: yes with SOW 02 and 04; fills only `proofs-scroller.mjs`_
_Status: todo · Assignee: implementer_

## Goal
Prove that dragging a scroller's thumb scrolls the window and leaves the orbit camera alone, and that the same drag on empty space does move the camera (the control that makes the first result mean something). Serves the conviction's "scrollbar thumb drag with navigation held".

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
| modify | `scripts/spatial-pointer/proofs-scroller.mjs` | replace the one-line stub with the code below |

## API (exact)
`proofs`: `scroller-thumb-drag` and `scroller-camera-control`, both on page `spatial-table`. They use `window.__thumbWhere()` and `window.__camera()` from `browser-hook.mjs` (already written by SOW 01).

## Verified facts the code relies on (observed on :4184, viewport 1280x900)
- `spatial-table` has exactly one scrollbar thumb; the thumb has no label and no handler of its own, so the hook finds the SpatialSurface with `tone "reward"`, a shade, flat relief, plain finish, border 0, band 0, animate false, and projects its parent group's origin.
- Thumb centre at load: page y about 328. A 12-step drag 96 px down moves it to about y 424; the first body row in the mirror changes from `Plot 3, Luffa gourd, ...` to `Plot 6, Corn, ...`; the camera pose is identical (delta 0).
- The same drag from the canvas's top-left corner + 25 px (empty space) moves the camera by about 2.43. A drag of zero length moves it by about 0.03, which is why the threshold is 0.5.
- The camera is damped: the code waits 1500 ms after the mouse goes up before reading it.

## Steps
1. Overwrite `scripts/spatial-pointer/proofs-scroller.mjs` with the code below, byte for byte.

### `scripts/spatial-pointer/proofs-scroller.mjs`
```js
import { check, mirror, poseDelta, VIEWPORT } from "./harness.mjs";

/** The first body row the mirror holds: "Plot 3, Luffa gourd, Growing, 640 coins". */
async function firstBodyRow(page) {
  const rows = await mirror(page, '[role="row"]');
  const body = rows.map((r) => r.text).filter((t) => /^Plot \d+,/.test(t));
  check(body.length > 0, "no table body rows in the mirror");
  return body[0];
}

/** Moves the real mouse to (x, y), presses, drags in 12 steps of (dx, dy) with a little sideways wobble, releases, lets the camera damping settle. */
async function drag(page, x, y, dx, dy) {
  await page.mouse.move(x, y);
  await page.waitForTimeout(200);
  await page.mouse.down();
  for (let i = 1; i <= 12; i += 1) {
    await page.mouse.move(x + (i % 2 ? 3 : -3) + (dx * i) / 12, y + (dy * i) / 12);
    await page.waitForTimeout(40);
  }
  await page.mouse.up();
  await page.waitForTimeout(1500);
}

export const proofs = [
  {
    name: "scroller-thumb-drag",
    page: "spatial-table",
    async run({ page }) {
      const thumb = await page.evaluate(() => window.__thumbWhere());
      check(thumb && thumb.count === 1, `expected exactly one scrollbar thumb on the page, found ${thumb ? thumb.count : 0}`);
      const camera = await page.evaluate(() => window.__camera());
      const row = await firstBodyRow(page);
      await drag(page, thumb.x, thumb.y, 0, 96);
      const moved = await page.evaluate(() => window.__thumbWhere());
      const cameraAfter = await page.evaluate(() => window.__camera());
      const rowAfter = await firstBodyRow(page);
      check(moved.y - thumb.y > 50, `the thumb moved ${Math.round(moved.y - thumb.y)} px down; expected more than 50`);
      check(rowAfter !== row, `the first body row is still "${row}": the window did not scroll`);
      const delta = poseDelta(camera, cameraAfter);
      check(delta < 1e-4, `the camera moved by ${delta} while the thumb was dragged: navigation was not held`);
      return `thumb y ${Math.round(thumb.y)} -> ${Math.round(moved.y)}; first row "${row.slice(0, 20)}" -> "${rowAfter.slice(0, 20)}"; camera delta ${delta}`;
    },
  },
  {
    // The control of the proof above: the same drag from empty space does move the camera, so "camera unchanged" means something.
    name: "scroller-camera-control",
    page: "spatial-table",
    async run({ page }) {
      const camera = await page.evaluate(() => window.__camera());
      const rect = await page.evaluate(() => {
        const r = document.querySelector("canvas").getBoundingClientRect();
        return { x: r.left, y: r.top };
      });
      check(rect.y >= 0 && rect.y + 60 < VIEWPORT.height, `the canvas top is at y ${rect.y}: not in view`);
      await drag(page, rect.x + 25, rect.y + 25, 144, 48);
      const delta = poseDelta(camera, await page.evaluate(() => window.__camera()));
      check(delta > 0.5, `a drag on empty space moved the camera by only ${delta}; expected more than 0.5`);
      return `drag on empty space moved the camera by ${delta.toFixed(3)}`;
    },
  },
];
```

## Acceptance checks
- [ ] `node --check scripts/spatial-pointer/proofs-scroller.mjs`: prints nothing
- [ ] `SPATIAL_POINTER_ONLY=scroller-thumb-drag,scroller-camera-control pnpm spatial:pointer /tmp/sp-shots`: exit 0 and exactly:
```
PASS scroller-thumb-drag: thumb y 328 -> 424; first row "Plot 3, Luffa gourd," -> "Plot 6, Corn, Growin"; camera delta 0
PASS scroller-camera-control: drag on empty space moved the camera by 2.432
2 of 2 proofs passed. Screenshots: /tmp/sp-shots
```
(the numbers may differ by a pixel or a few thousandths; the row texts and `camera delta 0` must match.)
- [ ] Negative check A: in a backup-protected copy change the thumb drag `await drag(page, thumb.x, thumb.y, 0, 96);` to `await drag(page, thumb.x, thumb.y, 0, 0);`: the proof prints `FAIL scroller-thumb-drag: the thumb moved 0 px down; expected more than 50`. Restore.
- [ ] Negative check B: change `await drag(page, rect.x + 25, rect.y + 25, 144, 48);` to `..., 0, 0);`: the control prints `FAIL scroller-camera-control: a drag on empty space moved the camera by only 0.03...; expected more than 0.5`. Restore; `diff` against the backup prints nothing.
- [ ] Read `/tmp/sp-shots/scroller-thumb-drag.png`: the table's body is scrolled (first row is not Plot 3) and the scene is not rotated.

## Do not touch
- Every file except `proofs-scroller.mjs`.

## Commit
Leave uncommitted.

## Amendments
- Review follow-up (architect): `press` now fails when a lookup matches other than exactly one object (or not more than `nth`); the code in this SOW is unchanged and was re-run with it (see the expected lines). The code block is now the file byte for byte (no `// FILE:` header).
