import { check, mirror, mirrorNode, press, status } from "./harness.mjs";

const ITEMS = '[role="menuitem"]';
const OPEN = "Type to search, press a row, or step with the arrows";


export const proofs = [
  {
    name: "menu-trigger",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      check((await status(page)) === OPEN, `unexpected status at load: "${await status(page)}"`);
      const rowsOpen = (await mirror(page, ITEMS)).length;
      check(rowsOpen >= 5, `the menu should start open with its rows in the mirror, found ${rowsOpen}`);
      await press(page, { label: "Menu" });
      const closed = await status(page);
      const rowsClosed = (await mirror(page, ITEMS)).length;
      check(closed === "The menu is closed." && rowsClosed === 0, `after the trigger press: status "${closed}", ${rowsClosed} rows in the mirror`);
      await press(page, { label: "Menu" });
      const reopened = await status(page);
      const rowsAgain = (await mirror(page, ITEMS)).length;
      check(reopened === "The menu is open." && rowsAgain === rowsOpen, `after the second press: status "${reopened}", ${rowsAgain} rows`);
      return `trigger press: "${closed}" (${rowsOpen} -> ${rowsClosed} rows), again: "${reopened}" (${rowsAgain} rows)`;
    },
  },
  {
    name: "menu-plain-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const rows = (await mirror(page, ITEMS)).length;
      check(rows >= 5, `the menu should start open, found ${rows} rows`);
      // Control: a disabled row takes the press and does nothing, so the checks below can tell a real press from none.
      await press(page, { label: "Market (opens at dawn)" });
      const afterDisabled = await status(page);
      check(afterDisabled === OPEN && (await mirror(page, ITEMS)).length === rows, `a disabled row changed something: status "${afterDisabled}"`);
      await press(page, { label: "Decorate" });
      const after = await status(page);
      const left = (await mirror(page, ITEMS)).length;
      check(after === "The menu is closed." && left === 0, `after pressing Decorate: status "${after}", ${left} rows left in the mirror`);
      return `disabled row: no change; Decorate: menu open (${rows} rows) -> "${after}" (${left} rows)`;
    },
  },
  {
    name: "menu-checkbox-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const before = await mirrorNode(page, '[role="menuitemcheckbox"]', "Music");
      check(before.checked === "true", `Music should start checked, aria-checked is ${before.checked}`);
      await press(page, { label: "Music" });
      check((await status(page)) === "The menu is closed.", "pressing Music did not close the menu");
      await press(page, { label: "Menu" });
      const after = await mirrorNode(page, '[role="menuitemcheckbox"]', "Music");
      check(after.checked === "false", `Music aria-checked after the press and a reopen is ${after.checked}, expected false`);
      return `Music aria-checked ${before.checked} -> ${after.checked} (read after reopening the menu)`;
    },
  },
  {
    name: "menu-radio-row",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      const normal = await mirrorNode(page, '[role="menuitemradio"]', "Normal");
      const fast = await mirrorNode(page, '[role="menuitemradio"]', "Fast");
      check(normal.checked === "true" && fast.checked === "false", `Normal ${normal.checked}, Fast ${fast.checked} at load; expected true, false`);
      await press(page, { label: "Fast" });
      check((await status(page)) === "The menu is closed.", "pressing Fast did not close the menu");
      await press(page, { label: "Menu" });
      const normalAfter = await mirrorNode(page, '[role="menuitemradio"]', "Normal");
      const fastAfter = await mirrorNode(page, '[role="menuitemradio"]', "Fast");
      check(fastAfter.checked === "true" && normalAfter.checked === "false", `after: Fast ${fastAfter.checked}, Normal ${normalAfter.checked}; expected true, false`);
      return `Fast aria-checked ${fast.checked} -> ${fastAfter.checked}, Normal ${normal.checked} -> ${normalAfter.checked} (read after reopening)`;
    },
  },
];
