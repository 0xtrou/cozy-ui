import { check, mirror, press, status, waitWhere } from "./harness.mjs";

export const proofs = [
  {
    name: "buff-bar-select",
    page: "spatial-buff-bar",
    async run({ page }) {
      await press(page, { label: "Rainy day" });
      const said = await status(page);
      check(said === "Selected Rainy day", `status after pressing the Rainy day chip is "${said}", expected "Selected Rainy day"`);
      return `status "${said}"`;
    },
  },
  {
    name: "buff-bar-tag",
    page: "spatial-buff-bar",
    async run({ page }) {
      const before = await mirror(page, '[role="tooltip"]');
      check(before.length === 0, `no tag should be open before the pointer rests, ${before.length} are`);
      const at = await waitWhere(page, { label: "Rainy day" });
      check(at, "the Rainy day chip was not found");
      await page.mouse.move(at.x, at.y);
      // The tag comes in 150 ms after the pointer rests, and its text is on the mirror once it has.
      const tag = await page
        .waitForFunction(() => [...document.querySelectorAll('[role="tooltip"]')].map((node) => node.textContent).find((text) => text?.includes("Rice cannot dry on the road.")), null, { timeout: 8000 })
        .then((handle) => handle.jsonValue())
        .catch(() => null);
      check(tag, "resting the pointer on the Rainy day chip did not open its tag");
      await page.mouse.move(2, 2);
      await page.waitForFunction(() => document.querySelectorAll('[role="tooltip"]').length === 0, null, { timeout: 8000 }).catch(() => {});
      const after = await mirror(page, '[role="tooltip"]');
      check(after.length === 0, "the tag did not close when the pointer left");
      return `tag read "${tag}"; closed after the pointer left`;
    },
  },
  {
    name: "buff-bar-fold",
    page: "spatial-buff-bar",
    async run({ page }) {
      await page.getByText("Fold after 2", { exact: true }).click();
      await page.waitForTimeout(1200);
      const more = (await mirror(page, "button[data-spatial-mirror]")).find((node) => /more effects$/.test(node.text ?? ""));
      check(more?.text === "2 more effects", `folding after 2 should leave a "2 more effects" chip, got ${JSON.stringify(more?.text)}`);
      const items = await mirror(page, '[role="listitem"]');
      check(items.length === 3, `the list should hold 2 chips and the fold, it holds ${items.length}`);
      return `"${more.text}" in a list of ${items.length} items`;
    },
  },
];
