# SOW 05: the wallet bar's state test: every number held to the stylesheet

_Plan: ./plan.md · Conviction: ./conviction.md · Depends on: SOW 04 · Parallel-safe: no with SOW 04 and 07 (it tests them and SOW 07 appends to this file); yes with SOW 01 to 03_
_Status: todo · Assignee: implementer_

## Goal
Holds every length, word and animation of `currency-bar-state.ts` to `components.css`, `glass.css` and the 2D component itself (`src/components/ui/currency-bar.tsx`) with `tests/kit-css.mjs`, and pins the arithmetic (the layout of a chip and of a bar, the count, the deltas, the announcements). A number that drifts from the rule fails here. It serves PLAYBOOK section 12 ("every declaration its look depends on is in a `plastic.declares` / `glass.declares` assertion").

## Files
| Action | Path | What goes in it |
|---|---|---|
| create | `tests/spatial-currency-bar.test.mjs` | below, verbatim (SOW 07 appends two tests to it) |
| modify | `tests/spatial-game-time.test.mjs` | follow-up of SOW 03 (already integrated): replace its last test by the one in step 2 |

## Steps
1. Create `tests/spatial-currency-bar.test.mjs` with exactly:
```js
// The kit's wallet bar (currency-bar-state.ts) held against the rules that draw it (.cz-currency-bar and .cz-currency in
// components.css, their Liquid Glass half in glass.css) and the 2D component that fills them
// (src/components/ui/currency-bar.tsx): every length the rule writes in em, the chip's layout, the count, the deltas and
// the words a screen reader hears; then the Spatial component's wiring. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glass, kitPlays, plastic } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";
import {
  CURRENCY_ANIMATION,
  CURRENCY_FONT,
  CURRENCY_GAP_TOKEN,
  CURRENCY_LABELS,
  CURRENCY_RULE,
  CURRENCY_TIMING,
  announcement,
  capFraction,
  chipText,
  countAt,
  deltaText,
  layoutChip,
  layoutCurrencyBar,
  pushDelta,
} from "../src/spatial/currency-bar-state.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const bar = source("../src/components/ui/currency-bar.tsx");
const near = (actual, expected, what) => assert.ok(Math.abs(actual - expected) < 1e-9, `${what}: ${actual} is not ${expected}`);

test("the sizes of the bar are the rule's own --cb-fs and gap", () => {
  plastic.declares(".cz-currency-bar", "--cb-fs: 16px", "gap: var(--cz-space-3)");
  plastic.declares('.cz-currency-bar[data-size="sm"]', "--cb-fs: 14px", "gap: var(--cz-space-2)");
  plastic.declares('.cz-currency-bar[data-size="lg"]', "--cb-fs: 20px", "gap: var(--cz-space-4)");
  assert.deepEqual(CURRENCY_FONT, { sm: 14, md: 16, lg: 20 });
  assert.deepEqual(
    Object.values(CURRENCY_GAP_TOKEN).map((token) => tokens.space[token]),
    [8, 12, 16],
    "the gaps are tokens, read as the theme reads them",
  );
  plastic.declares('.cz-currency-bar[data-orientation="vertical"]', "flex-direction: column", "flex-wrap: nowrap", "align-items: stretch", "width: max-content");
});

test("every length of a chip is the rule's, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".cz-currency",
    "min-height: 2.75em",
    "padding: 0 0.4em 0 0",
    "gap: 2px",
    "line-height: 1.2",
    "border: var(--cz-border-thin) solid var(--cz-outline)",
    "border-radius: var(--cz-radius-full)",
    "background: var(--cz-surface-sunken)",
    "box-shadow: var(--cz-shadow-well), 0 3px 0 var(--cz-outline)",
    "margin-bottom: 3px",
  );
  plastic.declares('.cz-currency-bar[data-size="sm"] .cz-currency', "min-height: 2.5em");
  plastic.declares(".cz-currency__main", "gap: 0.45em", "padding: 0.25em 0.4em 0.25em 0.3em");
  plastic.declares(".cz-currency__icon", "width: 1.7em", "height: 1.7em");
  plastic.declares(".cz-currency__text", "gap: 0.2em", "min-width: 3ch");
  plastic.declares(".cz-currency__line", "gap: 0.3em");
  plastic.declares(".cz-currency__value", "font-weight: 800");
  plastic.declares(".cz-currency__max", "font-size: 0.82em", "font-weight: 700", "color: var(--cz-text-muted)");
  plastic.declares(".cz-currency__cap", "height: 0.4em", "min-width: 5em", "border: 1.5px solid var(--cz-outline)", "background: var(--cz-surface)");
  plastic.declares(".cz-currency__cap-fill", "background: var(--cur, var(--cz-reward))");
  plastic.declares(".cz-currency[data-full] .cz-currency__cap-fill", "background: var(--cz-success-bright)");
  plastic.declares(
    ".cz-currency__add",
    "width: 1.8em",
    "height: 1.8em",
    "margin-right: 0.15em",
    "border: 2px solid var(--cz-outline)",
    "background: var(--cz-success)",
    "color: var(--cz-success-text)",
    "box-shadow: 0 2px 0 var(--cz-outline)",
  );
  plastic.declares(".cz-currency__add svg", "width: 0.85em", "height: 0.85em");
  plastic.declares(".cz-currency__delta", "padding: 1px 0.55em", "border: 2px solid var(--cz-outline)", "font-size: 0.85em", "font-weight: 800", "line-height: 1.3", "background: var(--cz-success)", "color: var(--cz-success-text)");
  plastic.declares('.cz-currency__delta[data-sign="down"]', "background: var(--cz-danger)", "color: var(--cz-danger-text)");
  plastic.declares(".cz-currency[data-alert]", "background: var(--cz-danger)", "color: var(--cz-danger-text)", "box-shadow: var(--cz-shadow-bevel), 0 3px 0 var(--cz-outline)");
  glass.declares(
    ".cz-currency:where(:not([data-alert]))",
    "border-color: transparent",
    "background: var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface-top) var(--cz-glass-board), transparent)",
    "box-shadow: var(--cz-glass-rim), var(--cz-glass-float)",
  );
  const r = CURRENCY_RULE;
  // The words the component paints with and the drops it uses are the rule's own (the sheet is the source).
  plastic.declares("button.cz-currency__main:hover", `background: ${r.hoverWash}`);
  plastic.declares("button.cz-currency__main:active", `background: ${r.pressWash}`);
  plastic.declares(".cz-currency__add:hover", `box-shadow: 0 ${r.addDropHover}px 0 var(--cz-outline)`);
  plastic.declares(".cz-currency__add:active", `box-shadow: 0 ${r.addDropPress || "0"}${r.addDropPress ? "px" : ""} 0 var(--cz-outline)`);
  assert.ok(plastic.declaration(".cz-currency", "box-shadow").startsWith(r.wellShadow), "the chip's face is the well, then the drop");
  assert.ok(plastic.declaration(".cz-currency[data-alert]", "box-shadow").startsWith(r.alertShadow), "an alert chip's is the bevel, then the drop");
  assert.deepEqual([r.hoverWash, r.pressWash], ["color-mix(in srgb, var(--cz-text) 7%, transparent)", "color-mix(in srgb, var(--cz-text) 12%, transparent)"]);
  assert.deepEqual([r.addDropHover, r.addDropPress, r.alertShadow, r.wellShadow], [3, 0, "var(--cz-shadow-bevel)", "var(--cz-shadow-well)"]);
  assert.deepEqual([r.minHeightEm.md, r.minHeightEm.sm, r.minHeightEm.lg, r.addGap, r.drop, r.padRightEm], [2.75, 2.5, 2.75, 2, 3, 0.4]);
  assert.deepEqual([r.mainGapEm, r.mainPadYEm, r.mainPadLeftEm, r.mainPadRightEm, r.iconEm, r.textGapEm, r.minChars, r.lineGapEm, r.maxEm, r.lineHeight], [0.45, 0.25, 0.3, 0.4, 1.7, 0.2, 3, 0.3, 0.82, 1.2]);
  assert.deepEqual([r.valueWeight, r.maxWeight, r.capHeightEm, r.capMinEm, r.capBorder], [800, 700, 0.4, 5, 1.5]);
  assert.deepEqual([r.addEm, r.addMarginRightEm, r.addBorder, r.addDrop, r.addGlyphEm], [1.8, 0.15, 2, 2, 0.85]);
  assert.deepEqual([r.deltaEm, r.deltaPadY, r.deltaPadXEm, r.deltaBorder, r.deltaLineHeight], [0.85, 1, 0.55, 2, 1.3]);
  assert.equal(tokens.font.weightHeavy, r.valueWeight, "800 is the kit's heavy weight, not a number of the component's");
  assert.equal(tokens.font.weightStrong, r.maxWeight);
});

test("the animations are the rules' own shorthands, and the kit plays each of them", () => {
  // The reduced-motion rules of the sheet say `animation: none` after these: what the rule plays is read from the rule that plays it.
  plastic.declares(".cz-currency__delta", `animation: ${CURRENCY_ANIMATION.rise}`);
  plastic.declares('.cz-currency[data-alert="0"]', `animation: ${CURRENCY_ANIMATION.shake[0]}`);
  plastic.declares('.cz-currency[data-alert="1"]', `animation: ${CURRENCY_ANIMATION.shake[1]}`);
  const rise = kitPlays(CURRENCY_ANIMATION.rise);
  assert.equal(rise.durationMs, 1200);
  assert.equal(rise.fill, "forwards");
  const shake = kitPlays(CURRENCY_ANIMATION.shake[0]);
  assert.equal(shake.durationMs, 550);
  assert.deepEqual(shake.keys.map((key) => key.x), [0, -6, 6, -5, 4, -2, 0]);
});

test("the timing and the words are the 2D component's own", () => {
  assert.ok(bar.includes("duration = 650"), "counts for 650ms");
  assert.ok(bar.includes("x.key !== key)), 1400));"), "a delta lives 1400ms");
  assert.ok(bar.includes("d.slice(-2)"), "and the three latest stay");
  assert.ok(bar.includes("}, 500);"), "an announcement settles for 500ms");
  assert.ok(bar.includes("reducedRef.current ? 900 : 700"), "an alert is 700ms, 900 under reduced motion");
  assert.deepEqual([CURRENCY_TIMING.countMs, CURRENCY_TIMING.deltaLifeMs, CURRENCY_TIMING.maxDeltas, CURRENCY_TIMING.announceMs, CURRENCY_TIMING.alertMs, CURRENCY_TIMING.alertReducedMs], [650, 1400, 3, 500, 700, 900]);
  for (const [key, text] of Object.entries(CURRENCY_LABELS)) assert.ok(bar.includes(`${key}: "${text}"`), `the 2D default of ${key} is "${text}"`);
});

test("the shown amount counts to the real one on an ease-out cubic", () => {
  assert.equal(countAt(0, 100, 0), 0);
  assert.equal(countAt(0, 100, 650), 100);
  assert.equal(countAt(0, 100, 5000), 100, "after the count it stands on the target");
  assert.equal(countAt(0, 100, 325), 88, "1 - (1 - 0.5)^3 = 0.875, rounded");
  assert.equal(countAt(1250, 1200, 325), 1206, "it counts down as it counts up");
  assert.equal(countAt(10, 10, 100), 10);
  assert.equal(countAt(0, 100, -10), 0, "a clock that has not begun is at the start");
});

test("deltas keep the three latest, say what changed with the kit's minus sign, and an announcement says the net", () => {
  let deltas = [];
  for (const [key, amount] of [[1, 50], [2, -20], [3, 7], [4, 1]]) deltas = pushDelta(deltas, key, amount);
  assert.deepEqual(deltas.map((d) => d.key), [2, 3, 4]);
  assert.equal(deltaText(120, false), "+120");
  assert.equal(deltaText(-45, false), "−45");
  assert.equal(deltaText(12500, true), "+12.5K");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", 50, 1300), "Coins up 50, now 1,300");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", -1250, 0), "Coins down 1,250, now 0");
  assert.equal(announcement(CURRENCY_LABELS, "Coins", 0, 10), "", "a change that came to nothing is not announced");
  assert.equal(chipText(CURRENCY_LABELS, "Energy", 35, 60), "Energy: 35 of 60");
  assert.equal(chipText(CURRENCY_LABELS, "Coins", 1250), "Coins: 1,250");
  assert.deepEqual([capFraction(35, 60) > 0.58, capFraction(70, 60), capFraction(-3, 60), capFraction(5, 0)], [true, 1, 0, 0]);
});

const base = { size: "md", valueWidth: 40, maxWidth: null, chWidth: 9, cap: false, add: false, border: 2 };

test("a chip is the rule's min-height tall, and its pieces stand where the flex row puts them", () => {
  const chip = layoutChip(base);
  near(chip.height, 44, "md chip height: 2.75em of 16px");
  near(layoutChip({ ...base, size: "sm" }).height, 35, "sm chip: 2.5em of 14px");
  near(layoutChip({ ...base, size: "lg" }).height, 55, "lg chip: 2.75em of 20px");
  // main part: padding-left 0.3em (4.8) after the border (2), the icon 1.7em (27.2), a gap of 0.45em (7.2), the text.
  near(chip.icon.x, 2 + 4.8, "icon x");
  near(chip.icon.width, 27.2, "icon side");
  near(chip.icon.y + chip.icon.height / 2, 22, "icon centred on the chip");
  near(chip.value.x, 2 + 4.8 + 27.2 + 7.2, "text x");
  near(chip.width, 2 + 4.8 + 27.2 + 7.2 + 40 + 6.4 + 6.4 + 2, "chip width: borders, main part, 0.4em at the right of the chip");
  assert.deepEqual([chip.max, chip.cap, chip.add], [null, null, null]);
  // The amount is at least 3ch wide.
  near(layoutChip({ ...base, valueWidth: 4 }).width - chip.width, 27 - 40, "min-width: 3ch (27) holds a narrow amount");
});

test("a cap adds its line and its bar under the amount, centred together; a + button stands at the right", () => {
  const chip = layoutChip({ ...base, valueWidth: 20, maxWidth: 30, cap: true, add: true });
  near(chip.max.x, chip.value.x + 20 + 4.8, "the '/ max' after a gap of 0.3em");
  // Line 19.2 + 3.2 + 6.4 = 28.8 tall, centred in 44.
  near(chip.value.y, 22 - 28.8 / 2, "the line's top");
  near(chip.cap.y, chip.value.y + 19.2 + 3.2, "the bar 0.2em under the line");
  near(chip.cap.height, 6.4, "0.4em tall");
  near(chip.cap.width, 80, "5em wide at least");
  near(chip.add.width, 28.8, "1.8em");
  near(chip.add.x + chip.add.width + 2.4 + 6.4 + 2, chip.width, "its margin-right 0.15em, the chip's 0.4em and its border follow it");
  near(chip.add.y + chip.add.height / 2, 22, "centred");
  // A stretched chip keeps its button at the right edge.
  const wide = layoutChip({ ...base, add: true, stretch: 300 });
  near(wide.width, 300, "stretched");
  near(wide.add.x + wide.add.width + 2.4 + 6.4 + 2, 300, "the button follows the right edge");
});

test("a bar sets its chips side by side, or stacks them stretched to the widest; each leaves its 3px drop", () => {
  const chips = [{ width: 100, height: 44 }, { width: 120, height: 44 }, { width: 80, height: 44 }];
  const row = layoutCurrencyBar(chips, "horizontal", 12);
  assert.deepEqual(row.at.map((box) => box.x), [0, 112, 244]);
  assert.deepEqual([row.width, row.height], [324, 47]);
  const column = layoutCurrencyBar(chips, "vertical", 12);
  assert.deepEqual(column.at.map((box) => [box.y, box.width]), [[0, 120], [59, 120], [118, 120]]);
  // Three chips of 44 with their 3px drops, and two gaps: the last chip's drop is inside the bar, as its margin-bottom is.
  assert.deepEqual([column.width, column.height], [120, 165]);
  assert.deepEqual(layoutCurrencyBar([], "horizontal", 12), { width: 0, height: 0, at: [] });
  // The rule's flex-wrap: a chip that would pass the bar's max-width starts a line, the lines a gap apart.
  const wrapped = layoutCurrencyBar(chips, "horizontal", 12, 230);
  assert.deepEqual(wrapped.at.map((box) => [box.x, box.y]), [[0, 0], [0, 59], [132, 59]], "100 + 12 + 120 is 232 > 230: the second chip wraps, the third fits after it");
  assert.deepEqual([wrapped.width, wrapped.height], [212, 106]);
  const exact = layoutCurrencyBar(chips, "horizontal", 12, 232);
  assert.deepEqual(exact.at.map((box) => [box.x, box.y]), [[0, 0], [112, 0], [0, 59]], "232 holds the first two exactly; the 80 after them would pass it and begins the second line");
  assert.deepEqual(layoutCurrencyBar([{ width: 300, height: 44 }], "horizontal", 12, 100).at, [{ x: 0, y: 0, width: 300, height: 44 }], "a chip wider than the bar still stands alone on a line");
  assert.deepEqual(layoutCurrencyBar(chips, "vertical", 12, 10).at.map((box) => box.y), [0, 59, 118], "a column never wraps");
  // align-items: center: a taller chip sets the line, the shorter stands in the middle of it.
  const mixed = layoutCurrencyBar([{ width: 100, height: 44 }, { width: 100, height: 55 }], "horizontal", 12);
  assert.deepEqual(mixed.at.map((box) => box.y), [5.5, 0]);
  assert.equal(mixed.height, 58);
});

test("negative: a chip that forgot its cap row would be a different height, and a bar that forgot the drop a different one", () => {
  const withCap = layoutChip({ ...base, size: "lg", cap: true, valueWidth: 30, maxWidth: 20 });
  const without = layoutChip({ ...base, size: "lg", valueWidth: 30 });
  near(withCap.height, without.height, "the rule's min-height (55) is taller than the content either way");
  assert.notEqual(withCap.value.y, without.value.y, "but the amount stands higher when a bar is under it");
  assert.notEqual(layoutCurrencyBar([{ width: 10, height: 44 }], "horizontal", 12).height, 44, "the bar is 47 tall, not 44");
});
```

2. In `tests/spatial-game-time.test.mjs` replace the last test (named `negative: a copy that rounds down ...`, which tested a function it defined itself and could never fail) by exactly:
```js
test("negative: a copy that rounds down instead of up would read 1.5 s as 0:01, where the 2D clock says 0:02", () => {
  assert.equal(formatDuration(1500), "0:02");
  assert.equal(formatDuration(1500, "short"), "2s");
  assert.equal(twoDee(1500), "0:02");
});
```

Known traps: (0) the rule's `:hover` lift of the + (1px up) and `:active` sink (2px down) are not carried, only its drop (named in the page's notes); the test does not claim them. (a) `plastic.declaration(selector, "animation")` returns the LAST rule's value, and the sheet's reduced-motion rules say `animation: none` after it: the test reads each animation with `plastic.declares(...)` for that reason; keep it. (b) `bar.includes(...)` reads the 2D component's text: if the 2D file is reformatted these literals must be re-read, never loosened. (c) The final 3-chip column is 165 tall (see SOW 04).

## Acceptance checks
- [ ] `node --import ./tests/resolve-ts.mjs --test tests/spatial-currency-bar.test.mjs tests/spatial-game-time.test.mjs 2>&1 | grep -E "^# (tests|pass|fail)"` prints `# tests 13`, `# pass 13`, `# fail 0`.
- [ ] Negative for the game-time follow-up: change `Math.ceil(ms / 1000)` to `Math.floor(ms / 1000)` in `game-time.ts`: the game-time test prints `not ok 2 - the copy answers ...` and `not ok 3 - negative: a copy that rounds down ...` (observed, run alone). Put it back.
- [ ] The rule's washes, drops and shadows are held too (review finding): each of these edits to `currency-bar-state.ts`, made alone, makes the test print `# fail 1` (observed): `7%` to `9%` in `hoverWash`, `addDropHover: 3` to `4`, `addDropPress: 0` to `1`, `alertShadow` to `"var(--cz-shadow-well)"`. Put each back.
- [ ] Negative: change `iconEm: 1.7,` to `iconEm: 1.8,` in `currency-bar-state.ts`: `not ok 2 - every length of a chip is the rule's, in plastic and under Liquid Glass` and `not ok 7 - a chip is the rule's min-height tall, and its pieces stand where the flex row puts them`, `# pass 8`, `# fail 2` (observed). Put it back.
- [ ] Full suite, check-only collect: `# fail 0`.

## Do not touch
The state and paint files (a failing test means the number is wrong: say so in the report, do not edit it), generated files.

## Commit
Leave uncommitted.

## Amendments
2026-12-12: the test holds the rule's washes, drops and shadows to the stylesheet (batch-1 review finding 2) and the wrap and the centring of `layoutCurrencyBar` (the cases `maxWidth` 230, 232, a chip wider than the bar, a column, chips of 44 and 55). `# tests 10` is unchanged: they are assertions in tests 2 and 9. Mutation of `maxWidth !== undefined && used` to `false && used` prints `not ok 9` (observed). A file written before this line is replaced by the text above.

**Worktree protocol (every SOW; plan.md, "Integration strategy", has the reasons).**
1. Work in your own worktree of the base commit the brief names: `git worktree add ../cozy-ui-sow-NN --detach <base>`, then `ln -s /home/user/cozy-ui/node_modules ../cozy-ui-sow-NN/node_modules`. Never edit `/home/user/cozy-ui` itself.
2. Touch only the files this SOW lists. Never edit or commit a generated file: `src/spatial/index.ts` (its component block), `registry.json`, `public/r/*`, `README.md`, `packages/cozy-ui/README.md`. Opus regenerates them once per batch (SOW 10).
3. Where a check below says "full suite", do it as **check-only collect**: run `pnpm -s spatial:collect`, run the suite, then undo what collect wrote: `git checkout -- README.md packages/cozy-ui/README.md public/r registry.json src/spatial/index.ts && git clean -fdq public/r`. (A new foundation file makes `tests/spatial-boundary.test.mjs` and `tests/spatial-collect.test.mjs` fail until collect has run; that is expected before step 3 and is not a fault of your files.) `pnpm` may print an "installing dependencies ... not a real directory" error in a worktree whose `node_modules` is a symlink; the script after it still runs: judge by the script's own output.
4. Leave your files uncommitted. Report `git status --short` and each check's output.
