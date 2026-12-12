import { check, press, status } from "./harness.mjs";

export const proofs = [
  {
    name: "quest-log-tab",
    page: "spatial-quest-log",
    async run({ page }) {
      await press(page, { label: "Completed" });
      const said = await status(page);
      check(said === "Showing the completed quests", `status after the Completed tab is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "quest-log-claim",
    page: "spatial-quest-log",
    async run({ page }) {
      await press(page, { label: "Lanterns for the night" });
      await press(page, { label: "Claim rewards" });
      const said = await status(page);
      check(said === "Claimed the rewards of Lanterns for the night", `status after claim is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "quest-log-track",
    page: "spatial-quest-log",
    async run({ page }) {
      await press(page, { label: "Fish for the pond" });
      await press(page, { label: "Track" });
      const said = await status(page);
      check(said === "Tracking Fish for the pond", `status after Track is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "quest-log-abandon",
    page: "spatial-quest-log",
    async run({ page }) {
      await press(page, { label: "Fish for the pond" });
      await press(page, { label: "Abandon" }, { nth: 0 });
      await page.waitForTimeout(800);
      const keep = await page.evaluate(() => !!window.__where({ label: "Keep it" }, 0));
      check(keep, "the abandon dialog did not open: no Keep it button is pressable");
      await press(page, { label: "Abandon" }, { nth: 1 });
      const said = await status(page);
      check(said === "Abandoned Fish for the pond", `status after confirming abandon is "${said}", expected "Abandoned Fish for the pond"`);
      return `status "${said}"`;
    },
  },
  {
    name: "achievements-filter",
    page: "spatial-achievements",
    async run({ page }) {
      await press(page, { label: "Locked" });
      const said = await status(page);
      check(said === "Showing locked", `status after pressing the Locked filter is "${said}", expected "Showing locked"`);
      return `status "${said}"`;
    },
  },
  {
    name: "achievements-select",
    page: "spatial-achievements",
    async run({ page }) {
      await press(page, { label: "Rain on the roof, Locked, 7 / 10" });
      const said = await status(page);
      check(said === "Rain on the roof: Water the fields in the rain.", `status after pressing the Rain badge is "${said}"`);
      return `status "${said}"`;
    },
  },
  {
    name: "leaderboard-period",
    page: "spatial-leaderboard",
    async run({ page }) {
      await press(page, { label: "Week" });
      const said = await status(page);
      check(said === "Showing the week", `status after pressing the Week tab is "${said}", expected "Showing the week"`);
      return `status "${said}"`;
    },
  },
  {
    name: "leaderboard-select",
    page: "spatial-leaderboard",
    async run({ page }) {
      await press(page, { label: "4, Sam, 8,120" });
      const said = await status(page);
      check(said === "Selected Sam, rank 4", `status after pressing the row of Sam is "${said}", expected "Selected Sam, rank 4"`);
      return `status "${said}"`;
    },
  },
  {
    name: "leaderboard-load-more",
    page: "spatial-leaderboard",
    async run({ page }) {
      await press(page, { label: "Load more" });
      const said = await status(page);
      check(said === "Loaded two more places", `status after load more is "${said}", expected "Loaded two more places"`);
      return `status "${said}"`;
    },
  },
  {
    name: "shop-category",
    page: "spatial-shop",
    async run({ page }) {
      await press(page, { label: "Seeds" });
      const said = await status(page);
      check(said === "Showing seeds", `status after pressing the Seeds tab is "${said}", expected "Showing seeds"`);
      return `status "${said}"`;
    },
  },
  {
    name: "shop-buy",
    page: "spatial-shop",
    async run({ page }) {
      await press(page, { label: "Buy" }, { nth: 0 });
      const said = await status(page);
      check(said === "Bought Paper lantern", `status after buying the lantern is "${said}", expected "Bought Paper lantern"`);
      return `status "${said}"`;
    },
  },
  {
    name: "shop-buy-disabled",
    page: "spatial-shop",
    async run({ page }) {
      const before = await status(page);
      await press(page, { label: "Buy" }, { nth: 1 });
      const after = await status(page);
      check(after === before, `pressing the jade teapot's buy (not affordable) changed the status: "${before}" to "${after}"`);
      return `status unchanged: "${after}"`;
    },
  },
  {
    name: "growth-timer-speedup",
    page: "spatial-growth-timer",
    async run({ page }) {
      await press(page, { label: "Speed up" });
      const said = await status(page);
      check(said === "Rice paddy is ready", `status after the speed-up is "${said}", expected "Rice paddy is ready" (onComplete runs once the speed-up ends the timer)`);
      return `status "${said}"`;
    },
  },
  {
    name: "season-calendar-select-day",
    page: "spatial-season-calendar",
    async run({ page }) {
      await press(page, { label: "Day 9, Ada's birthday" });
      const nine = await status(page);
      check(nine === "Day 9: Ada's birthday", `status after pressing day 9 is "${nine}", expected "Day 9: Ada's birthday"`);
      await press(page, { label: "Day 3, Market opens" });
      const three = await status(page);
      check(three === "Day 3: Market opens", `status after pressing day 3 is "${three}", expected "Day 3: Market opens"`);
      return `status "${nine}", then "${three}"`;
    },
  },
];
