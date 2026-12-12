import { check, mirror, mirrorNode, press, status, waitWhere } from "./harness.mjs";

const OPENED = "Paused: the menu is open.";
const CLOSED = "Closed. Press Escape to open the menu again.";

export const proofs = [
  {
    name: "game-menu-tab",
    page: "spatial-game-menu",
    async run({ page }) {
      const start = await status(page);
      check(start === OPENED, `the menu should start open: "${start}"`);
      await press(page, { label: "Settings" });
      await page.waitForTimeout(1500);
      const tabs = await mirror(page, '[role="tab"]');
      check(tabs.some((t) => t.text === "Audio") && tabs.some((t) => t.text === "Display"), `the settings tabs are not on the mirror: ${JSON.stringify(tabs.map((t) => t.text))}`);
      const audio = await mirrorNode(page, '[role="tab"]', "Audio");
      check(audio.selected === "true", `Audio should be the first tab, aria-selected is ${audio.selected}`);
      await press(page, { label: "Display" });
      await page.waitForTimeout(1500);
      const display = await mirrorNode(page, '[role="tab"]', "Display");
      const audioAfter = await mirrorNode(page, '[role="tab"]', "Audio");
      check(display.selected === "true" && audioAfter.selected === "false", `Display did not become the chosen tab: Display ${display.selected}, Audio ${audioAfter.selected}`);
      const fullscreen = await mirror(page, '[role="switch"]');
      check(fullscreen.some((s) => s.text === "Fullscreen"), "the Display tab does not show the Fullscreen switch on the mirror");
      return `Audio aria-selected ${audio.selected} -> Display ${display.selected} (Audio ${audioAfter.selected}); Fullscreen switch on the mirror`;
    },
  },
  {
    name: "game-menu-switch",
    page: "spatial-game-menu",
    async run({ page }) {
      await press(page, { label: "Settings" });
      await page.waitForTimeout(1500);
      await press(page, { label: "Display" });
      await page.waitForTimeout(1500);
      const before = await mirrorNode(page, '[role="switch"]', "Fullscreen");
      check(before.checked === "false", `Fullscreen should start off, aria-checked is ${before.checked}`);
      await press(page, { label: "Fullscreen" });
      const after = await status(page);
      check(after === "Fullscreen: true.", `status after pressing Fullscreen is "${after}", expected "Fullscreen: true."`);
      const again = await mirrorNode(page, '[role="switch"]', "Fullscreen");
      check(again.checked === "true", `the switch did not turn on: aria-checked ${again.checked}`);
      return `Fullscreen aria-checked ${before.checked} -> ${again.checked}; status "${after}"`;
    },
  },
  {
    name: "game-menu-slider",
    page: "spatial-game-menu",
    async run({ page }) {
      await press(page, { label: "Settings" });
      await page.waitForTimeout(1500);
      // The Audio tab is the first; its Music slider starts at 60 and is dragged to the right with the real mouse.
      const spot = await waitWhere(page, { label: "Music" });
      check(spot, "the Music slider is not on the page");
      await page.mouse.move(spot.x, spot.y);
      await page.waitForTimeout(200);
      await page.mouse.down();
      for (let i = 1; i <= 12; i += 1) {
        await page.mouse.move(spot.x + i * 14, spot.y);
        await page.waitForTimeout(40);
      }
      await page.mouse.up();
      await page.waitForTimeout(1200);
      const after = await status(page);
      const match = /^Music: (\d+)%\.$/.exec(after);
      check(match, `the drag did not change Music: status "${after}"`);
      check(Number(match[1]) > 60, `the drag to the right should raise Music above 60%, status says ${match[1]}%`);
      const node = (await mirror(page, '[role="slider"]')).find((n) => n.text.startsWith("Music:"));
      check(node, "the Music slider is not on the mirror with its value");
      return `dragging Music right: status "${after}"; the slider's mirror node reads "${node.text}"`;
    },
  },
  {
    name: "game-menu-select",
    page: "spatial-game-menu",
    async run({ page }) {
      await press(page, { label: "Settings" });
      await page.waitForTimeout(1500);
      await press(page, { label: "Display" });
      await page.waitForTimeout(1500);
      const closed = await mirrorNode(page, '[role="combobox"]', "Difficulty");
      check(closed.expanded === "false", `Difficulty should start closed, aria-expanded is ${closed.expanded}`);
      await press(page, { label: "Difficulty" });
      await press(page, { label: "Hard" });
      const after = await status(page);
      check(after === "Difficulty: hard.", `status after choosing Hard is "${after}", expected "Difficulty: hard."`);
      return `Difficulty aria-expanded ${closed.expanded} -> chose Hard: status "${after}"`;
    },
  },
  {
    name: "game-menu-action",
    page: "spatial-game-menu",
    async run({ page }) {
      await press(page, { label: "Save game" });
      const saved = await status(page);
      check(saved === "Action: save.", `status after Save game is "${saved}", expected "Action: save."`);
      await press(page, { label: "Quit" });
      const asked = await mirror(page, '[role="dialog"]');
      check(asked.length >= 1, "the Quit question does not show");
      const question = await mirror(page, "button");
      check(question.some((b) => b.text === "Cancel"), "the question has no Cancel button");
      await press(page, { label: "Cancel" });
      const kept = await status(page);
      check(kept === "Action: save.", `Cancel should not act: status "${kept}"`);
      await press(page, { label: "Quit" });
      await press(page, { label: "Quit without saving?" }).catch(() => undefined);
      return `Save game -> "${saved}"; Quit asked, Cancel kept the status "${kept}"`;
    },
  },
  {
    name: "game-menu-escape",
    page: "spatial-game-menu",
    async run({ page }) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(2000);
      const closedNow = await status(page);
      check(closedNow === CLOSED, `Escape did not close the menu: status "${closedNow}"`);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(2000);
      const reopened = await status(page);
      check(reopened === OPENED, `Escape on the closed menu did not open it: status "${reopened}"`);
      await press(page, { label: "Settings" });
      await page.waitForTimeout(1500);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(2000);
      const back = await mirror(page, "button");
      check(back.some((b) => b.text === "Resume"), "Escape in the settings did not go back to the main list");
      check((await status(page)) === OPENED, "Escape in the settings should not close the menu");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(2000);
      check((await status(page)) === CLOSED, "the second Escape should close the menu");
      return `Escape: "${closedNow}" -> open "${reopened}" -> settings back to main -> closed`;
    },
  },
];
