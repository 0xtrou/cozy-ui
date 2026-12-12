import { check, mirror, press, status, waitWhere } from "./harness.mjs";

const PLOT_PREFIX = "demo-plots-plot-";

export const proofs = [
  {
    name: "plot-tile-press",
    page: "spatial-plot-grid",
    async run({ page }) {
      const start = await status(page);
      check(start === "Press a plot to use the hoe, or drag an item from the bag onto one.", `unexpected status at the start: "${start}"`);
      const plots = await mirror(page, `[data-spatial-mirror^="${PLOT_PREFIX}"]`);
      check(plots.length === 8, `the grid should hold eight plots on the mirror, it has ${plots.length}`);
      check(plots.some((p) => p.text === "Plot 2, Empty"), "the mirror does not name Plot 2 as empty");
      await press(page, { label: "Plot 2, Empty" });
      const after = await status(page);
      check(after === "Used: Plot 2.", `status after pressing Plot 2 is "${after}", expected "Used: Plot 2."`);
      return `${plots.length} plots on the mirror; press on "Plot 2, Empty": status "${after}"`;
    },
  },
  {
    name: "plot-keys",
    page: "spatial-plot-grid",
    async run({ page }) {
      // Focus Plot 2 on the mirror, ArrowRight moves the focus to Plot 3, Enter uses the tool on it. (Plot 1 is locked: its
      // mirror button is disabled, so it takes no focus; the keys start from a plot that can be used.)
      await page.bringToFront();
      await page.evaluate((prefix) => document.querySelector(`[data-spatial-mirror="${prefix}p2"]`)?.focus(), PLOT_PREFIX);
      await page.waitForTimeout(300);
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(400);
      const focused = await page.evaluate(() => document.activeElement?.getAttribute("data-spatial-mirror"));
      check(focused === `${PLOT_PREFIX}p3`, `ArrowRight should move the focus to Plot 3, the focus is on ${focused}`);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1200);
      const after = await status(page);
      check(after === "Used: Plot 3.", `Enter on Plot 3 did not use it: status "${after}"`);
      return `ArrowRight moved the focus to ${focused}; Enter: status "${after}"`;
    },
  },
  {
    name: "plot-drop-item",
    page: "spatial-plot-grid",
    async run({ page }) {
      // A real-mouse drag from the Rice seed token in the bag, over Plot 2, released there: the status names the plot.
      const from = await waitWhere(page, { label: "Rice seed" });
      const to = await waitWhere(page, { label: "Plot 2, Empty" });
      check(from && to, "the Rice seed token or Plot 2 is not on the page");
      await page.mouse.move(from.x, from.y);
      await page.waitForTimeout(200);
      await page.mouse.down();
      for (let i = 1; i <= 14; i += 1) {
        await page.mouse.move(from.x + ((to.x - from.x) * i) / 14, from.y + ((to.y - from.y) * i) / 14);
        await page.waitForTimeout(40);
      }
      await page.mouse.up();
      await page.waitForTimeout(1500);
      const after = await status(page);
      check(after === "Dropped Rice seed on Plot 2.", `the drop did not land on Plot 2: status "${after}"`);
      const planted = (await mirror(page, `[data-spatial-mirror^="${PLOT_PREFIX}"]`)).find((p) => p.text.startsWith("Plot 2, Rice"));
      check(planted, "Plot 2 did not become planted on the mirror");
      return `dragged Rice seed onto Plot 2: status "${after}"; the mirror now reads "${planted.text}"`;
    },
  },
];
