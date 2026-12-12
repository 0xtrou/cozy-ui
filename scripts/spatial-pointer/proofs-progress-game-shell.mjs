import { check, mirror, press, status } from "./harness.mjs";

/** Waits until no dialog of this name is on the mirror: a layer leaves the mirror when its exit has played, which a slow frame loop delays. */
async function waitGone(page, name, ms = 8000) {
  const started = Date.now();
  for (;;) {
    const dialogs = await mirror(page, '[role="dialog"]');
    if (!dialogs.some((d) => d.label === name)) return true;
    if (Date.now() - started > ms) return false;
    await page.waitForTimeout(300);
  }
}

export const proofs = [
  {
    name: "shell-open-panel",
    page: "spatial-game-shell",
    async run({ page }) {
      const start = await status(page);
      check(start === "Playing: the stage is free.", `the stage should start free: "${start}"`);
      await press(page, { label: "Bag" });
      await page.waitForTimeout(1500);
      const after = await status(page);
      check(after === "Bag: open.", `status after pressing Bag is "${after}", expected "Bag: open."`);
      const dialogs = await mirror(page, '[role="dialog"]');
      check(dialogs.some((d) => d.text === "Bag" || d.label === "Bag"), `the Bag panel is not on the mirror as a dialog: ${JSON.stringify(dialogs.map((d) => d.text))}`);
      const use = await mirror(page, '[role="button"]');
      check(use.some((b) => b.text === "Use potion"), "the Bag panel's Use potion button is not on the mirror");
      return `Bag: "${start}" -> "${after}"; the Bag panel is a dialog on the mirror with its Use potion button`;
    },
  },
  {
    name: "shell-close-panel",
    page: "spatial-game-shell",
    async run({ page }) {
      await press(page, { label: "Bag" });
      await page.waitForTimeout(1500);
      check((await status(page)) === "Bag: open.", "the Bag panel did not open first");
      await press(page, { label: "Close" });
      await page.waitForTimeout(1500);
      const after = await status(page);
      check(after.startsWith("Bag: closed."), `status after the close control is "${after}", expected "Bag: closed." first`);
      check(await waitGone(page, "Bag"), "the Bag panel is still on the mirror after its close control");
      return `Close on the Bag panel: "${after}"; the panel is gone from the mirror`;
    },
  },
  {
    name: "shell-overlay-escape",
    page: "spatial-game-shell",
    async run({ page }) {
      await press(page, { label: "Pause" });
      await page.waitForTimeout(1500);
      check((await status(page)) === "Pause: open.", `status after Pause is "${await status(page)}", expected "Pause: open."`);
      const overlay = await mirror(page, '[role="dialog"]');
      check(overlay.some((d) => d.text === "Paused" || d.label === "Paused"), "the overlay is not on the mirror as a dialog");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(1500);
      const after = await status(page);
      check(after.startsWith("Pause: closed."), `Escape left the status at "${after}", expected "Pause: closed."`);
      check(await waitGone(page, "Paused"), "the overlay is still on the mirror after Escape");
      return `Pause, then Escape: "${after}"; the overlay is gone from the mirror`;
    },
  },
  {
    name: "shell-hud-press",
    page: "spatial-game-shell",
    async run({ page }) {
      await press(page, { label: "Map" });
      await page.waitForTimeout(1500);
      const after = await status(page);
      check(after === "Map: open.", `status after the HUD's Map is "${after}", expected "Map: open."`);
      const dialogs = await mirror(page, '[role="dialog"]');
      check(dialogs.some((d) => d.label === "Map"), "the Map panel is not on the mirror");
      return `HUD Map: "${after}"; the Map panel is on the mirror`;
    },
  },
];
