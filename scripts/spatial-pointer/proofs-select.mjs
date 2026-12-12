import { check, mirror, mirrorNode, press, status } from "./harness.mjs";

export const proofs = [
  {
    name: "select-single",
    page: "spatial-select",
    async run({ page }) {
      const before = await status(page);
      check(before.startsWith("Crop: rice."), `unexpected status before the press: "${before}"`);
      const riceBefore = await mirrorNode(page, '[role="option"]', "Rice");
      const cornBefore = await mirrorNode(page, '[role="option"]', "Corn");
      check(riceBefore.selected === "true" && cornBefore.selected === "false", "Rice should start selected and Corn not");
      const cropBefore = await mirrorNode(page, '[role="combobox"]', "Crop");
      check(cropBefore.expanded === "true", `the Crop board should start open, aria-expanded is ${cropBefore.expanded}`);
      await press(page, { label: "Corn" });
      const after = await status(page);
      check(after === "Crop: corn.", `status after pressing Corn is "${after}", expected "Crop: corn."`);
      // A single select closes its board when a row is chosen: the options leave the mirror and the trigger collapses.
      const options = await mirror(page, '[role="option"]');
      const crop = await mirrorNode(page, '[role="combobox"]', "Crop");
      check(crop.expanded === "false", `the Crop trigger should have collapsed, aria-expanded is ${crop.expanded}`);
      check(options.every((o) => !["Rice", "Corn", "Sweet potato"].includes(o.text)), "the Crop board is still in the mirror after a row was chosen");
      return `status "Crop: rice. ..." -> "${after}"; Crop trigger aria-expanded ${cropBefore.expanded} -> ${crop.expanded}; Corn aria-selected ${cornBefore.selected} before the press`;
    },
  },
  {
    name: "select-multiple",
    page: "spatial-select",
    async run({ page }) {
      const trigger = () => mirrorNode(page, '[role="combobox"]', "Toppings");
      const closed = await trigger();
      check(closed.expanded === "false", `Toppings trigger should start collapsed, aria-expanded is ${closed.expanded}`);
      await press(page, { label: "Toppings" });
      const open = await trigger();
      check(open.expanded === "true", `pressing the Toppings trigger did not open it, aria-expanded is ${open.expanded}`);
      await press(page, { label: "Mushrooms" });
      const first = await status(page);
      check(first === "Toppings: eggs, mushrooms.", `status after Mushrooms is "${first}"`);
      await press(page, { label: "Cheese" });
      const second = await status(page);
      check(second === "Toppings: eggs, mushrooms, cheese.", `status after Cheese is "${second}"`);
      const still = await trigger();
      check(still.expanded === "true", "the board closed after a row was pressed; a multiple select stays open");
      const mushrooms = await mirrorNode(page, '[role="option"]', "Mushrooms");
      return `Toppings aria-expanded ${closed.expanded} -> ${open.expanded}; status -> "${first}" -> "${second}"; board still open; Mushrooms aria-selected ${mushrooms.selected}`;
    },
  },
];
