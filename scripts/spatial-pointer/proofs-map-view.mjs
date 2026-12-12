import { check, poseDelta, press, status } from "./harness.mjs";

/** The zoom and the centre the map's status line reads: "… · zoom 1.23 · centre 520, 300". */
function viewOf(line) {
  const m = line.match(/zoom (\d+\.\d+) · centre (-?\d+), (-?\d+)/);
  check(m, `the status line does not read the view: "${line}"`);
  return { zoom: Number(m[1]), x: Number(m[2]), y: Number(m[3]) };
}

/** A mouse press on a mirror node by its id (the place's pin shares its label, so a label finds two). */
async function pressId(page, id) {
  const node = page.locator(`[data-spatial-mirror="${id}"]`);
  check((await node.count()) === 1, `no single mirror node "${id}" (found ${await node.count()})`);
  const box = await node.boundingBox();
  check(box, `"${id}" has no place on the page`);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(200);
  await page.mouse.down();
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(1200);
}

/** Moves the real mouse to (x, y), presses, drags in 12 steps of (dx, dy), releases and lets the camera damping settle (as scroller.mjs does). */
async function drag(page, x, y, dx, dy) {
  await page.mouse.move(x, y);
  await page.waitForTimeout(200);
  await page.mouse.down();
  for (let i = 1; i <= 12; i += 1) {
    await page.mouse.move(x + (dx * i) / 12, y + (dy * i) / 12);
    await page.waitForTimeout(40);
  }
  await page.mouse.up();
  await page.waitForTimeout(1200);
}

/** A point on the board's water, in the canvas's own pixels: the left of the board, above the river, clear of the pins and the chips. */
async function waterPoint(page) {
  const rect = await page.evaluate(() => {
    const r = document.querySelector("canvas").getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  });
  return { x: rect.x + rect.w * 0.2, y: rect.y + rect.h * 0.45, rect };
}

export const proofs = [
  {
    // A place's own button in its sheet: Travel, pressed, is reported with the place it was chosen for.
    name: "map-marker-action",
    page: "spatial-game-map",
    async run({ page }) {
      check(!/travel to/.test(await status(page)), "the page starts with a travel chosen");
      await press(page, { label: "Travel" });
      const line = await status(page);
      check(/travel to Lantern festival/.test(line), `pressing Travel did not report the place: "${line}"`);
      return `Travel pressed on "Lantern festival": "${line.slice(-40)}"`;
    },
  },
  {
    // A press on a bubble of gathered places zooms into them (and the demo reports the bubble).
    name: "map-cluster-zoom",
    page: "spatial-game-map",
    async run({ page }) {
      // A view is reported after a change: in, then out, leaves the map at its fill zoom, where the bubble is.
      await press(page, { label: "+" });
      await press(page, { label: "−" });
      const before = viewOf(await status(page));
      const label = await page.evaluate(() => document.querySelector('[data-spatial-mirror="demo-game-map-cluster-home-lan"]')?.textContent ?? "");
      check(label, "the bubble is not on the mirror");
      await press(page, { label });
      const line = await status(page);
      check(/bubble of/.test(line), `pressing the bubble did not report it: "${line}"`);
      const after = viewOf(line);
      check(after.zoom > before.zoom, `the bubble did not zoom in: ${before.zoom} -> ${after.zoom}`);
      return `zoom ${before.zoom} -> ${after.zoom} on the bubble of places`;
    },
  },
  {
    // The chip of a kind is a pressed toggle: pressed, its kind shows; pressed again, the kind is hidden from the board,
    // and the status reads it hidden. Pressed a third time it shows again.
    name: "map-legend-toggle",
    page: "spatial-game-map",
    async run({ page }) {
      check(!/hidden/.test(await status(page)), "the page starts with a kind hidden");
      await press(page, { label: "Quests" });
      const hidden = await status(page);
      check(/hidden quest/.test(hidden), `pressing the Quests chip did not hide the kind: "${hidden}"`);
      await press(page, { label: "Quests" });
      const shown = await status(page);
      check(!/hidden/.test(shown), `pressing the chip again did not show the kind: "${shown}"`);
      return `Quests chip: hidden -> "${hidden.slice(-30)}"; pressed again -> shown`;
    },
  },
  {
    // The search field is a textbox on the mirror: typed into with the keyboard, it lists the places it finds; a
    // chosen one is selected (its sheet opens) and the view flies to it.
    name: "map-search",
    page: "spatial-game-map",
    async run({ page }) {
      const field = page.locator('[data-spatial-mirror="demo-game-map-search"]');
      check((await field.count()) === 1, "the search field is not on the mirror");
      await field.focus();
      await page.waitForTimeout(300);
      await page.keyboard.type("lan", { delay: 80 });
      await page.waitForTimeout(800);
      const result = page.locator('[data-spatial-mirror="demo-game-map-result-festival"]');
      check((await result.count()) === 1, "typing \"lan\" did not list \"Lantern festival\"");
      await press(page, { label: "Lantern festival · Quests" });
      const line = await status(page);
      check(/Lantern festival/.test(line), `the chosen place is not selected: "${line}"`);
      const at = viewOf(line);
      check(Math.abs(at.x - 560) <= 1 && Math.abs(at.y - 360) <= 1, `the view is at ${at.x}, ${at.y}; the place is at 560, 360`);
      return `typed "lan": "Lantern festival" listed and chosen; view centred at ${at.x}, ${at.y}`;
    },
  },
  {
    // The map's own zoom-in button, pressed with the mouse: the zoom goes up by the 2D step, 1.5 times.
    name: "map-zoom-in",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "+" });
      const first = viewOf(await status(page));
      await press(page, { label: "+" });
      const second = viewOf(await status(page));
      check(Math.abs(second.zoom / first.zoom - 1.5) < 0.05, `zoom ${first.zoom} then ${second.zoom}: not a step of 1.5`);
      return `zoom ${first.zoom} -> ${second.zoom} (x${(second.zoom / first.zoom).toFixed(2)})`;
    },
  },
  {
    // Zoom out, after zoom in: the zoom comes down by the same step, and the map's own minus button is the one pressed.
    name: "map-zoom-out",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "+" });
      const zoomedIn = viewOf(await status(page));
      await press(page, { label: "−" });
      const zoomedOut = viewOf(await status(page));
      check(zoomedOut.zoom < zoomedIn.zoom, `zoom out did not reduce the zoom: ${zoomedIn.zoom} -> ${zoomedOut.zoom}`);
      check(Math.abs(zoomedIn.zoom / zoomedOut.zoom - 1.5) < 0.05, `zoom out is not a step of 1.5: ${zoomedIn.zoom} -> ${zoomedOut.zoom}`);
      return `zoom ${zoomedIn.zoom} -> ${zoomedOut.zoom}`;
    },
  },
  {
    // Find me: the view goes to the player's place at no less than the focus zoom.
    name: "map-locate",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "−" });
      await press(page, { label: "−" });
      await press(page, { label: "Find me" });
      const found = viewOf(await status(page));
      check(Math.abs(found.x - 520) <= 1 && Math.abs(found.y - 300) <= 1, `the centre is ${found.x}, ${found.y}; the player is at 520, 300`);
      return `centre ${found.x}, ${found.y} at zoom ${found.zoom}`;
    },
  },

  {
    // A drag on the water pans the map: the view centre moves against the drag, the zoom does not change, and the camera
    // does not orbit (the pointer is held from the press on, as the stage of the skill tree holds it). Zoomed in first,
    // since at the fill zoom the whole map already fits the board.
    name: "map-drag-pan",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "+" });
      const before = viewOf(await status(page));
      const camera = await page.evaluate(() => window.__camera());
      const at = await waterPoint(page);
      await drag(page, at.x, at.y, 120, 0);
      const delta = poseDelta(camera, await page.evaluate(() => window.__camera()));
      check(delta < 1e-4, `the camera moved by ${delta} while the water was dragged: navigation was not held`);
      const after = viewOf(await status(page));
      check(after.x < before.x - 20, `the drag to the right did not move the centre left: ${before.x} -> ${after.x}`);
      check(after.zoom === before.zoom, `the drag changed the zoom: ${before.zoom} -> ${after.zoom}`);
      return `drag right over the water: centre ${before.x}, ${before.y} -> ${after.x}, ${after.y}; zoom ${after.zoom}; camera delta ${delta}`;
    },
  },
  {
    // The control of the proof above: the same drag from the canvas corner, off the board, moves the camera and not the view.
    name: "map-drag-pan-control",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "+" });
      const before = viewOf(await status(page));
      const camera = await page.evaluate(() => window.__camera());
      const rect = await page.evaluate(() => {
        const r = document.querySelector("canvas").getBoundingClientRect();
        return { x: r.left, y: r.top };
      });
      await drag(page, rect.x + 25, rect.y + 25, 144, 48);
      const delta = poseDelta(camera, await page.evaluate(() => window.__camera()));
      check(delta > 0.5, `a drag off the board moved the camera by only ${delta}; expected more than 0.5`);
      const after = viewOf(await status(page));
      check(after.x === before.x && after.y === before.y, `a drag off the board moved the view: ${before.x}, ${before.y} -> ${after.x}, ${after.y}`);
      return `drag off the board: camera moved by ${delta.toFixed(3)}, view unchanged at ${after.x}, ${after.y}`;
    },
  },
  {
    // The wheel over the water zooms the map: a notch up is a zoom in (the zoom is about the pointer, as the view arithmetic proves).
    name: "map-wheel-zoom",
    page: "spatial-game-map",
    async run({ page }) {
      // A view is reported after a change: in, then out, leaves the map at its fill zoom, and the status reads it.
      await press(page, { label: "+" });
      await press(page, { label: "−" });
      const before = viewOf(await status(page));
      const at = await waterPoint(page);
      await page.mouse.move(at.x, at.y);
      await page.waitForTimeout(300);
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(1200);
      const after = viewOf(await status(page));
      check(after.zoom > before.zoom, `the wheel over the water did not zoom in: ${before.zoom} -> ${after.zoom}`);
      return `wheel up over the water: zoom ${before.zoom} -> ${after.zoom}`;
    },
  },
  {
    // The control of the wheel proof: the same wheel off the board, over the canvas corner, leaves the map's zoom alone.
    name: "map-wheel-zoom-control",
    page: "spatial-game-map",
    async run({ page }) {
      await press(page, { label: "+" });
      await press(page, { label: "−" });
      const before = viewOf(await status(page));
      const rect = await page.evaluate(() => {
        const r = document.querySelector("canvas").getBoundingClientRect();
        return { x: r.left, y: r.top };
      });
      await page.mouse.move(rect.x + 25, rect.y + 25);
      await page.waitForTimeout(300);
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(1200);
      const after = viewOf(await status(page));
      check(after.zoom === before.zoom, `the wheel off the board changed the map's zoom: ${before.zoom} -> ${after.zoom}`);
      return `wheel off the board: zoom unchanged at ${after.zoom}`;
    },
  },
];
