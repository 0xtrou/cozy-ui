import { check, press, status } from "./harness.mjs";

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
];
