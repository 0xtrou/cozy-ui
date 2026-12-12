import { check, mirror, press, status } from "./harness.mjs";

/** The wallet's mirror nodes, as the demo draws them: a button for each chip (the demo gives onCurrencySelect), and the + buttons. */
const chips = (page) => mirror(page, '[data-spatial-mirror^="demo-wallet-"]');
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
      const live = (await mirror(page, '[role="status"]')).map((node) => node.text).filter((text) => text?.includes("up 100"));
      check(live.length === 1 && live[0] === "Coins up 100, now 1,350", `the settled change should be announced once, got ${JSON.stringify(live)}`);
      return `"${before.text}" -> "${after.text}"; status "${said}"; announced "${live[0]}"`;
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
