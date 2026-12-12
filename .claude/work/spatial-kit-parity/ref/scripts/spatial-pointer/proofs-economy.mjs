import { check, mirror, press, status } from "./harness.mjs";

/** The wallet's mirror nodes, as the demo draws them: a button for each chip (the demo gives onCurrencySelect), and the + buttons. */
const chips = (page) => mirror(page, 'button[data-spatial-mirror^="demo-wallet-"]');
const chip = async (page, prefix) => (await chips(page)).find((node) => node.text?.startsWith(prefix));

export const proofs = [
  {
    name: "currency-bar-add",
    page: "spatial-currency-bar",
    async run({ page }) {
      const before = await chip(page, "Coins:");
      check(before?.text === "Coins: 1,250", `the coin chip should start at "Coins: 1,250", it reads "${before?.text}"`);
      await press(page, { label: "Get more Coins" });
      const said = await status(page);
      check(said === "Added to Coins", `status after the + is "${said}", expected "Added to Coins"`);
      const after = await chip(page, "Coins:");
      check(after?.text === "Coins: 1,350", `the coin chip should read "Coins: 1,350" after the + (100 coins), it reads "${after?.text}"`);
      // The announcement comes once the changes have settled (500 ms in the component): wait for it, as a slow machine makes it late.
      const heard = await page
        .waitForFunction(() => [...document.querySelectorAll('[role="status"]')].map((node) => node.textContent).find((text) => text?.includes("up 100")), null, { timeout: 15000 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      check(heard === "Coins up 100, now 1,350", `the settled change should be announced once as "Coins up 100, now 1,350", got ${JSON.stringify(heard)}`);
      return `"${before.text}" -> "${after.text}"; status "${said}"; announced "${heard}"`;
    },
  },
  {
    name: "currency-bar-select",
    page: "spatial-currency-bar",
    async run({ page }) {
      // The chip holds the + button, which is a pressable of its own under the same label: nth 1 is the chip's own hit volume: the walk meets the + button first (it is drawn before the chip's hit volume).
      await press(page, { label: "Gems: 40" }, { nth: 1 });
      const said = await status(page);
      check(said === "Opened the shop on Gems", `status after pressing the gem chip is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "currency-bar-capped-has-no-plus",
    page: "spatial-currency-bar",
    async run({ page }) {
      const pluses = (await chips(page)).filter((node) => node.text?.startsWith("Get more"));
      check(pluses.length === 2 && pluses.every((node) => /Coins|Gems/.test(node.text)), `only coin and gems carry a + (addable), got ${JSON.stringify(pluses.map((n) => n.text))}`);
      const energy = await chip(page, "Energy:");
      check(energy?.text === "Energy: 35 of 60", `the capped chip reads "${energy?.text}"`);
      return `+ buttons: ${pluses.map((n) => n.text).join(", ")}; capped chip "${energy.text}"`;
    },
  },
];
