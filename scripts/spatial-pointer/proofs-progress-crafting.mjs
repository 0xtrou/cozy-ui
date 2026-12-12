import { check, mirror, press, status } from "./harness.mjs";

export const proofs = [
  {
    name: "crafting-select",
    page: "spatial-crafting",
    async run({ page }) {
      const start = await status(page);
      check(start === "Pick a recipe on the book.", `unexpected status before a pick: "${start}"`);
      await press(page, { label: "Bamboo fence" });
      await page.waitForTimeout(800);
      const after = await status(page);
      check(after === "Selected: Bamboo fence.", `status after picking Bamboo fence is "${after}", expected "Selected: Bamboo fence."`);
      const options = await mirror(page, '[role="option"]');
      const chosen = options.find((o) => o.text === "Bamboo fence");
      check(chosen && chosen.selected === "true", `Bamboo fence is not the chosen option on the mirror: ${JSON.stringify(options.map((o) => [o.text, o.selected]))}`);
      const craft = await mirror(page, '[role="button"]');
      check(craft.some((b) => b.text === "Craft"), "the Craft button is not on the mirror after a pick");
      await press(page, { label: "Rice cake" });
      await page.waitForTimeout(800);
      const again = await status(page);
      check(again === "Selected: Rice cake.", `status after picking Rice cake is "${again}"`);
      return `pick Bamboo fence: "${after}" (option chosen on the mirror); pick Rice cake: "${again}"`;
    },
  },
  {
    name: "crafting-craft",
    page: "spatial-crafting",
    async run({ page }) {
      await press(page, { label: "Rice cake" });
      await page.waitForTimeout(800);
      await press(page, { label: "Craft" });
      await page.waitForTimeout(800);
      const after = await status(page);
      check(after === "Crafting: Rice cake.", `status after Craft is "${after}", expected "Crafting: Rice cake."`);
      const bars = await mirror(page, '[role="progressbar"]');
      check(bars.some((b) => (b.label ?? "").startsWith("Rice cake")), `the job of Rice cake is not on the mirror as a progress bar: ${JSON.stringify(bars.map((b) => b.label))}`);
      return `Craft Rice cake: "${after}"; its job is a progress bar on the mirror`;
    },
  },
  {
    name: "crafting-collect",
    page: "spatial-crafting",
    async run({ page }) {
      await press(page, { label: "Rice cake" });
      await page.waitForTimeout(800);
      await press(page, { label: "Craft" });
      await page.waitForTimeout(800);
      // The job takes 3 seconds: Collect is there once its timer has run out.
      await press(page, { label: "Collect" });
      await page.waitForTimeout(800);
      const after = await status(page);
      check(after === "Collected: Rice cake.", `status after Collect is "${after}", expected "Collected: Rice cake."`);
      const bars = await mirror(page, '[role="progressbar"]');
      check(!bars.some((b) => (b.label ?? "").startsWith("Rice cake")), "the job is still on the mirror after Collect");
      return `Craft, wait for the bar, Collect: "${after}"; the job is gone from the mirror`;
    },
  },
];
