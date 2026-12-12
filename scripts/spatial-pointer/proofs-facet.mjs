import { check, mirror, press, waitWhere } from "./harness.mjs";

const STATUSES = ["Ripe", "Growing", "Wilted", "Empty"];

/** The text of each table row the mirror holds for the first table: "P-015, River plot 2, Ripe, 2 tiles, 718". */
async function plotRows(page) {
  const rows = await mirror(page, '[role="row"]');
  return rows.filter((r) => r.text.startsWith("Select row")).map((r) => r.text.slice("Select row".length));
}
const statusOf = (row) => (/, (Ripe|Growing|Wilted|Empty),/.exec(row) ?? [])[1];

export const proofs = [
  {
    name: "data-table-facet",
    page: "spatial-data-table",
    async run({ page }) {
      const before = await plotRows(page);
      check(before.length >= 5, `expected the table's rows in the mirror, found ${before.length}`);
      check(new Set(before.map(statusOf)).size > 1, "the rows at load should hold more than one status");
      // Two "Status" triggers are on the page (this table's and the states table's): the first is this one.
      await press(page, { label: "Status" }, { nth: 0, settle: 1500 });
      const trigger = (await mirror(page, "button")).filter((b) => b.text === "Status")[0];
      check(trigger.expanded === "true", `the Status facet did not open, aria-expanded is ${trigger.expanded}`);
      const boxes = (await mirror(page, '[role="checkbox"]')).map((c) => c.text).filter((t) => !t.startsWith("Select"));
      check(STATUSES.every((s) => boxes.includes(s)), `the facet board offers [${boxes.slice(0, 6).join(", ")}${boxes.length > 6 ? ", ..." : ""}] where Ripe, Growing, Wilted and Empty are expected`);
      const ripe = await waitWhere(page, { label: "Ripe" });
      const growing = await waitWhere(page, { label: "Growing" });
      check(Math.abs(ripe.y - growing.y) > 10, `the facet rows Ripe and Growing stand at the same place (y ${Math.round(ripe.y)} and ${Math.round(growing.y)}): they are stacked`);
      await press(page, { label: "Ripe" });
      const box = (await mirror(page, '[role="checkbox"]')).find((c) => c.text === "Ripe");
      check(box && box.checked === "true", `the Ripe checkbox is ${box ? box.checked : "missing"} after the press`);
      const after = await plotRows(page);
      check(after.length > 0 && after.every((row) => statusOf(row) === "Ripe"), `rows after the press: ${after.map(statusOf).join(", ")}; expected only Ripe`);
      return `Status facet opened; Ripe aria-checked -> true; mirrored rows ${before.map(statusOf).join("/")} -> ${after.map(statusOf).join("/")}`;
    },
  },
];
