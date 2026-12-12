import { check, mirror, press, status } from "./harness.mjs";

export const proofs = [
  {
    // The place sheet is open at load (Lantern festival). Any pointer move over the canvas then throws
    // "Maximum call stack size exceeded" inside three's raycast.
    name: "game-map-no-errors",
    page: "spatial-game-map",
    async run({ page, errors }) {
      for (const [x, y] of [[400, 300], [600, 300], [700, 450], [838, 430], [1000, 350], [500, 600]]) {
        await page.mouse.move(x, y);
        await page.waitForTimeout(300);
      }
      check(errors.length === 0, `${errors.length} uncaught errors while the pointer moved over the map, first: ${errors[0]}`);
      return "no uncaught page error while the pointer moved over the map";
    },
  },
  {
    name: "game-map-pin",
    page: "spatial-game-map",
    async run({ page }) {
      // Deselecting (a DOM button, a real click) closes the place sheet that is open at load.
      await page.getByRole("button", { name: "Deselect", exact: true }).click();
      await page.waitForTimeout(1200);
      const before = await status(page);
      check(before === "3 of 5 regions named", `unexpected status after Deselect: "${before}"`);
      await press(page, { marker: "Morning market" });
      const after = await status(page);
      check(after === "Morning market", `status after pressing the pin is "${after}", expected "Morning market"`);
      const pin = (await mirror(page, "button[aria-pressed]")).find((b) => b.text === "Morning market, Shops");
      check(pin && pin.pressed === "true", `the Morning market pin aria-pressed is ${pin ? pin.pressed : "missing"}`);
      return `status "${before}" -> "${after}"; pin aria-pressed -> ${pin.pressed}`;
    },
  },
  {
    // Tea house has no subtitle: its place sheet reads a layout row that is not there and throws, which blanks the page.
    name: "game-map-pin-no-subtitle",
    page: "spatial-game-map",
    async run({ page }) {
      await page.getByRole("button", { name: "Deselect", exact: true }).click();
      await page.waitForTimeout(1200);
      await press(page, { marker: "Tea house" });
      const after = await status(page);
      check(after === "Tea house", `status after pressing the Tea house pin is "${after}", expected "Tea house"`);
      return `status -> "${after}"`;
    },
  },
  {
    // The Waypoint control of the demo is a DOM toggle above the stage, not a 3D control: a real click on it, and the
    // map's flag shows in the mirror as role="img" "Waypoint".
    name: "game-map-waypoint",
    page: "spatial-game-map",
    async run({ page }) {
      const flags = async () => (await mirror(page, '[role="img"]')).filter((n) => n.label === "Waypoint" || n.text === "Waypoint").length;
      check((await flags()) === 0, "the Waypoint flag is in the mirror before the toggle");
      const before = await status(page);
      check(before === "Lantern festival", `unexpected status at load: "${before}"`);
      const toggle = page.getByRole("button", { name: "Waypoint", exact: true });
      check((await toggle.getAttribute("aria-pressed")) === "false", "the Waypoint toggle should start off");
      await toggle.click();
      await page.waitForTimeout(1200);
      const after = await status(page);
      check(after === "Lantern festival · waypoint set", `status after the click is "${after}"`);
      const pressed = await toggle.getAttribute("aria-pressed");
      check(pressed === "true", `the toggle's aria-pressed is ${pressed}`);
      check((await flags()) === 1, `expected one Waypoint flag in the mirror after the click, found ${await flags()}`);
      return `status "${before}" -> "${after}"; toggle aria-pressed false -> true; Waypoint flag in the mirror 0 -> 1`;
    },
  },
];
