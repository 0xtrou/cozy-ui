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
