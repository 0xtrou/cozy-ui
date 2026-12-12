import { check, mirror, press, status } from "./harness.mjs";

export const proofs = [
  {
    name: "dialogue-advance",
    page: "spatial-dialogue-box",
    async run({ page }) {
      // The first line types out at 40 characters a second: give it time, then the Next control advances it.
      await page.waitForTimeout(3500);
      const before = await status(page);
      check(before === "Conversation begins.", `unexpected status before the advance: "${before}"`);
      await press(page, { label: "Next" });
      await page.waitForTimeout(2000);
      const after = await status(page);
      check(after === "Advanced to: offer.", `status after Next is "${after}", expected "Advanced to: offer."`);
      const choices = (await mirror(page, '[role="button"]')).filter((b) => /^\d\. /.test(b.text));
      check(choices.length === 3, `the second line should offer three numbered choices, the mirror has ${choices.length}`);
      return `Next: "${before}" -> "${after}"; ${choices.length} numbered choices on the mirror`;
    },
  },
  {
    name: "dialogue-choose",
    page: "spatial-dialogue-box",
    async run({ page }) {
      await page.waitForTimeout(3500);
      await press(page, { label: "Next" });
      await page.waitForTimeout(2500);
      await press(page, { label: "1. Yes, buy the seeds, Costs 20 coins" });
      const after = await status(page);
      check(after === "Chose: Yes, buy the seeds.", `status after choosing 1 is "${after}", expected "Chose: Yes, buy the seeds."`);
      return `choice 1 pressed: status "${after}"`;
    },
  },
  {
    name: "dialogue-skip",
    page: "spatial-dialogue-box",
    async run({ page }) {
      // Skip ends the conversation at once, whatever line is typing: the box is gone from the mirror.
      await press(page, { label: "Skip" });
      const after = await status(page);
      check(after === "Skipped the conversation.", `status after Skip is "${after}"`);
      const boxes = await mirror(page, '[role="button"]');
      check(!boxes.some((b) => b.text === "Skip"), "the Skip control is still on the mirror after the conversation ended");
      return `Skip pressed while the first line was typing: status "${after}"; no Skip control left on the mirror`;
    },
  },
];
