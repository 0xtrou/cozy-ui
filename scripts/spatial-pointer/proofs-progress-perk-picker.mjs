import { check, mirror, press, status } from "./harness.mjs";

/** The perk picker's own radiogroup on the mirror (the demo frame has radios of its own: the three Desktop/VR/AR toggles). */
const GROUP = '[role="radiogroup"][aria-label="Pick a perk"]';
/** The perk cards, in the order the radiogroup lists them. Each card's name, with its level line, is its text on the mirror. */
const cards = (page) => mirror(page, `${GROUP} [role="radio"]`);
const chosenCard = async (page) => (await cards(page)).find((c) => c.checked === "true");

export const proofs = [
  {
    name: "perk-choose",
    page: "spatial-perk-picker",
    async run({ page }) {
      const before = await status(page);
      check(before === "Nothing chosen yet. Choose a perk.", `unexpected status before the press: "${before}"`);
      check((await chosenCard(page)) === undefined, "no card should be chosen at the start");
      await press(page, { label: "Iron Heart, Lv 2 → 3" });
      const after = await status(page);
      check(after === "Chosen: Iron Heart.", `status after pressing Iron Heart is "${after}", expected "Chosen: Iron Heart."`);
      const chosen = await chosenCard(page);
      check(chosen?.text === "Iron Heart, Lv 2 → 3", `the chosen card should be Iron Heart, mirror says ${JSON.stringify(chosen)}`);
      return `status "${before}" -> "${after}"; the radio "${chosen.text}" has aria-checked ${chosen.checked}`;
    },
  },
  {
    name: "perk-confirm",
    page: "spatial-perk-picker",
    async run({ page }) {
      await press(page, { label: "Fire Ring, New" });
      check((await status(page)) === "Chosen: Fire Ring.", "pressing Fire Ring did not choose it");
      await press(page, { label: "Take it" });
      const after = await status(page);
      check(after === "Confirmed: Fire Ring.", `status after Take it is "${after}", expected "Confirmed: Fire Ring."`);
      return `Take it pressed after choosing Fire Ring: status "${after}"`;
    },
  },
  {
    name: "perk-reroll",
    page: "spatial-perk-picker",
    async run({ page }) {
      const first = (await cards(page))[0].text;
      await press(page, { label: "Reroll (2)" });
      const after = await status(page);
      check(after === "Rerolled: 1 left.", `status after Reroll is "${after}", expected "Rerolled: 1 left."`);
      const again = (await cards(page))[0].text;
      check(again !== first, `the offers did not change after the reroll: first card is still "${first}"`);
      const counted = await cards(page);
      check(counted.length === 3, `a reroll keeps three offers, the mirror has ${counted.length}`);
      await press(page, { label: "Reroll (1)" });
      check((await status(page)) === "Rerolled: 0 left.", "the second reroll did not run");
      return `Reroll (2) -> status "${after}"; first card "${first}" -> "${again}"; Reroll (1) -> Reroll (0) disabled`;
    },
  },
  {
    name: "perk-skip",
    page: "spatial-perk-picker",
    async run({ page }) {
      await press(page, { label: "Skip, +50 coins" });
      const after = await status(page);
      check(after === "Skipped: coins instead.", `status after Skip is "${after}", expected "Skipped: coins instead."`);
      return `Skip, +50 coins pressed: status "${after}"`;
    },
  },
  {
    name: "perk-double-press",
    page: "spatial-perk-picker",
    async run({ page }) {
      // The second press of the chosen card confirms it: a double press chooses and confirms, as a double click does in 2D.
      await press(page, { label: "Iron Heart, Lv 2 → 3" });
      check((await status(page)) === "Chosen: Iron Heart.", "the first press did not choose Iron Heart");
      await press(page, { label: "Iron Heart, Lv 2 → 3" });
      const after = await status(page);
      check(after === "Confirmed: Iron Heart.", `the double press did not confirm: status "${after}"`);
      return `two presses on Iron Heart: "Chosen: Iron Heart." then "${after}"`;
    },
  },
  {
    name: "perk-keys",
    page: "spatial-perk-picker",
    async run({ page }) {
      // The radiogroup on the mirror: focus the first radio, ArrowRight chooses the next one (the mirror clicks it),
      // Enter on the chosen radio confirms it.
      await page.evaluate(() => {
        const first = document.querySelector('[role="radiogroup"][aria-label="Pick a perk"] [role="radio"]');
        first?.focus();
      });
      await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(1200);
      const chosen = await status(page);
      check(chosen === "Chosen: Iron Heart.", `ArrowRight did not choose the next card: status "${chosen}"`);
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1200);
      const confirmed = await status(page);
      check(confirmed === "Confirmed: Iron Heart.", `Enter on the chosen card did not confirm it: status "${confirmed}"`);
      return `ArrowRight from Fire Ring: "${chosen}"; Enter: "${confirmed}"`;
    },
  },
];
