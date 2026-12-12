import { check, mirror, poseDelta, press, status, waitWhere } from "./harness.mjs";

/** Moves the real mouse to (x, y), presses, drags in 12 steps of (dx, dy) with a little sideways wobble, releases, and lets the camera settle. */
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

/**
 * A point on the empty stage: right of the Dew node, where no node or line is (a press on a node is the node's, not the
 * stage's). Found from the nodes' own places on the page: the screen spans 910 px of the stage at 1280 px of the page.
 */
async function stagePoint(page) {
  const zoomIn = await waitWhere(page, { label: "Zoom in" });
  const dew = await waitWhere(page, { label: "Dew" });
  check(zoomIn && dew, "the zoom in button or the Dew node is not on the page");
  const k = (dew.x - zoomIn.x) / (305 - 535);
  return { x: dew.x + 115 * k, y: dew.y };
}

/** The view the status line reports: zoom and pan, as numbers. */
function viewOf(text) {
  const m = /^View: zoom ([\d.]+), pan (-?\d+), (-?\d+)\.$/.exec(text);
  return m ? { zoom: Number(m[1]), x: Number(m[2]), y: Number(m[3]) } : null;
}

export const proofs = [
  {
    name: "skill-node-press",
    page: "spatial-skill-tree",
    async run({ page }) {
      const start = await status(page);
      check(start === "Pick a skill to see what it does.", `unexpected status before a press: "${start}"`);
      await press(page, { label: "Spark" });
      await page.waitForTimeout(800);
      const after = await status(page);
      check(after === "Selected: Spark.", `status after pressing Spark is "${after}", expected "Selected: Spark."`);
      const buttons = await mirror(page, '[role="button"]');
      check(buttons.some((b) => b.text === "Learn 1"), `the details of Spark do not show its Learn 1 button: ${JSON.stringify(buttons.map((b) => b.text))}`);
      return `press Spark: "${after}"; its details show Learn 1`;
    },
  },
  {
    name: "skill-keys",
    page: "spatial-skill-tree",
    async run({ page }) {
      // The focus goes to Ember on the mirror; Enter learns it, the arrow moves to Flint, Enter learns that.
      await page.evaluate(() => document.querySelector('[data-spatial-mirror="demo-skill-tree-node-ember"]').focus());
      await page.waitForTimeout(300);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(900);
      const first = await status(page);
      check(first === "Learned Ember, rank 1 of 3.", `Enter on Ember gave "${first}", expected "Learned Ember, rank 1 of 3."`);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(500);
      const focused = await page.evaluate(() => document.activeElement?.dataset?.spatialMirror ?? "");
      check(focused === "demo-skill-tree-node-flint", `ArrowRight moved the focus to "${focused}", expected Flint`);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(900);
      const second = await status(page);
      check(second === "Learned Flint, rank 1 of 1.", `Enter on Flint gave "${second}", expected "Learned Flint, rank 1 of 1."`);
      return `Enter on Ember: "${first}"; ArrowRight to Flint; Enter: "${second}"`;
    },
  },
  {
    name: "skill-zoom-buttons",
    page: "spatial-skill-tree",
    async run({ page }) {
      await press(page, { label: "Zoom in" });
      await page.waitForTimeout(800);
      const after = await status(page);
      const view = viewOf(after);
      check(view && Math.abs(view.zoom - 1.25) < 0.01, `Zoom in gave "${after}", expected a zoom of 1.25`);
      await press(page, { label: "Fit to view" });
      await page.waitForTimeout(800);
      const fit = viewOf(await status(page));
      check(fit && fit.zoom === 1 && fit.x === 0 && fit.y === 0, `Fit to view did not reset the view: "${await status(page)}"`);
      return `Zoom in: "${after}"; Fit to view: zoom 1, pan 0, 0`;
    },
  },
  {
    name: "skill-wheel-zoom",
    page: "spatial-skill-tree",
    async run({ page }) {
      const at = await stagePoint(page);
      await page.mouse.move(at.x, at.y);
      await page.waitForTimeout(300);
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(1200);
      const after = viewOf(await status(page));
      check(after && after.zoom > 1, `the wheel over the stage did not zoom in: "${await status(page)}"`);
      return `wheel up over the stage: "${await status(page)}"`;
    },
  },
  {
    name: "skill-drag-pan",
    page: "spatial-skill-tree",
    async run({ page }) {
      // Zoom back to the fit first, so the drag starts from a known pan.
      await press(page, { label: "Fit to view" });
      await page.waitForTimeout(800);
      const camera = await page.evaluate(() => window.__camera());
      const at = await stagePoint(page);
      await drag(page, at.x, at.y, -150, -20);
      const cameraAfter = await page.evaluate(() => window.__camera());
      const delta = poseDelta(camera, cameraAfter);
      check(delta < 1e-4, `the camera moved by ${delta} while the stage was dragged: navigation was not held`);
      const view = viewOf(await status(page));
      check(view && view.x < -20, `the drag did not pan the tree left: "${await status(page)}"`);
      return `drag left over the stage: "${await status(page)}"; the camera moved by ${delta}`;
    },
  },
  {
    name: "skill-reset",
    page: "spatial-skill-tree",
    async run({ page }) {
      await press(page, { label: "Ember" });
      await page.waitForTimeout(600);
      await press(page, { label: "Learn 1" });
      await page.waitForTimeout(800);
      check((await status(page)) === "Learned Ember, rank 1 of 3.", `learning Ember gave "${await status(page)}"`);
      await press(page, { label: "Reset all" });
      await page.waitForTimeout(800);
      const after = await status(page);
      check(after === "Reset all skills.", `Reset all gave "${after}", expected "Reset all skills."`);
      const nodes = await mirror(page, '[role="button"]');
      check(nodes.some((b) => b.text === "Ember, rank 0 of 3, available"), "Ember is not back at rank 0 on the mirror after the reset");
      return `learn Ember, Reset all: "${after}"; Ember is back at rank 0`;
    },
  },
];
