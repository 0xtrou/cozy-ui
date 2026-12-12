// Proofs of the DOM mirror's keyboard and landmarks: the keys of a menu's trigger and of a sub-menu (real key presses
// on the mirror's nodes), a select's group on the mirror, and the pager's navigation landmark.
import { check, mirror, mirrorNode } from "./harness.mjs";

/** The focused mirror node's role and text (what a screen reader would announce), read after a key. */
const focused = (page) =>
  page.evaluate(() => {
    const node = document.activeElement?.closest?.("[data-spatial-mirror]");
    const active = document.activeElement;
    return { role: active?.getAttribute?.("role") ?? null, text: (active?.textContent ?? "").trim(), mirror: node?.getAttribute("data-spatial-mirror") ?? null };
  });

/** A mirror node by its id (data-spatial-mirror), with what the mirror says of it. */
const byId = (page, id) =>
  page.evaluate((mid) => {
    const n = document.querySelector(`[data-spatial-mirror="${mid}"]`);
    return n ? { role: n.getAttribute("role"), expanded: n.getAttribute("aria-expanded"), text: (n.textContent ?? "").trim() } : null;
  }, id);

const settle = (page, ms = 1200) => page.waitForTimeout(ms);

export const proofs = [
  {
    name: "mirror-menu-arrowdown",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      // The menu's trigger starts open: Enter on it closes its board (the button's own click), then ArrowDown opens it again.
      await page.focus('[data-spatial-mirror="demo-menu-trigger"]');
      const open = await byId(page, "demo-menu-trigger");
      check(open.expanded === "true", `the Menu trigger should start open, aria-expanded is ${open.expanded}`);
      await page.keyboard.press("Enter");
      await settle(page);
      const shut = await byId(page, "demo-menu-trigger");
      check(shut.expanded === "false", `Enter should close the Menu trigger's board, aria-expanded is ${shut.expanded}`);
      await page.keyboard.press("ArrowDown");
      await settle(page, 3000);
      const after = await byId(page, "demo-menu-trigger");
      check(after.expanded === "true", `ArrowDown should open the Menu trigger's board, aria-expanded is ${after.expanded}`);
      const at = await focused(page);
      check(at.role === "menuitem" || at.role === "menuitemradio" || at.role === "menuitemcheckbox", `the focus should be on a menu item after ArrowDown, it is on ${at.role} "${at.text}"`);
      return `Menu trigger aria-expanded ${open.expanded} -> ${shut.expanded} (Enter) -> ${after.expanded} (ArrowDown); focus on ${at.role} "${at.text}"`;
    },
  },
  {
    name: "mirror-submenu-arrows",
    page: "spatial-dropdown-menu",
    async run({ page }) {
      // The sub-menu row "Share village…" (its mirror id is spatial-menu-sub-10): ArrowRight opens its board on the first
      // row, ArrowLeft closes it and gives the focus back to the row.
      await page.focus('[data-spatial-mirror="spatial-menu-sub-10"]');
      const before = await byId(page, "spatial-menu-sub-10");
      check(before.expanded === "false", `the sub-menu row should start shut, aria-expanded is ${before.expanded}`);
      await page.keyboard.press("ArrowRight");
      await settle(page, 3000);
      const opened = await byId(page, "spatial-menu-sub-10");
      check(opened.expanded === "true", `ArrowRight should open the sub-menu, aria-expanded is ${opened.expanded}`);
      const first = await focused(page);
      check(first.role === "menuitem" && first.mirror !== "spatial-menu-sub-10", `the focus should be on the sub-menu's first row, it is on ${first.role} "${first.text}"`);
      await page.keyboard.press("ArrowLeft");
      await settle(page);
      const closed = await byId(page, "spatial-menu-sub-10");
      check(closed.expanded === "false", `ArrowLeft should close the sub-menu, aria-expanded is ${closed.expanded}`);
      const back = await focused(page);
      check(back.mirror === "spatial-menu-sub-10", `the focus should go back to the sub-menu's row, it is on "${back.mirror}"`);
      return `sub-menu row aria-expanded ${before.expanded} -> ${opened.expanded} (ArrowRight, focus "${first.text}") -> ${closed.expanded} (ArrowLeft, focus back on the row)`;
    },
  },
  {
    name: "mirror-select-group",
    page: "spatial-select",
    async run({ page }) {
      // The select's groups: a role=group named by its label, holding its options (the 2D SelectGroup).
      const groups = await mirror(page, '[role="group"]');
      const fields = groups.find((g) => g.label === "Fields");
      check(fields, `the select's group "Fields" is not on the mirror: ${JSON.stringify(groups.map((g) => g.label))}`);
      const options = await mirror(page, '[role="group"][aria-label="Fields"] [role="option"]');
      const names = options.map((o) => o.text);
      check(names.includes("Rice") && names.includes("Corn"), `the group "Fields" should hold its options, it holds ${JSON.stringify(names)}`);
      check(!names.includes("Fields"), "the group's label row is no option");
      return `group "Fields" holds ${names.join(", ")}`;
    },
  },
  {
    name: "mirror-pager-nav",
    page: "spatial-pagination",
    async run({ page }) {
      // The pager is a navigation landmark, as the 2D one is: a nav named "Pagination".
      const found = await page.evaluate(() => {
        const nav = document.querySelector('nav[aria-label="Pagination"]');
        return nav ? { tag: nav.tagName, role: nav.getAttribute("role") } : null;
      });
      check(found && found.tag === "NAV", `no nav[aria-label="Pagination"] on the mirror (found ${JSON.stringify(found)})`);
      check(found.role === null, "the nav carries no role of its own");
      return `nav[aria-label="Pagination"] is a ${found.tag}`;
    },
  },
];
