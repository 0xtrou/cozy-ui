// The kit's item card (item-info-state.ts) held against the rule that draws it (.cz-iteminfo in
// components.css, its Liquid Glass half in glass.css, the rarity colours at the sheet's root) and the 2D
// component that renders it (src/components/ui/item-info.tsx on game-core.tsx): its three variants, what it
// and its icon tile, stats block, rarity chip and compare deltas paint themselves with, the rarities, the
// +/- a compare item gives a stat, and the layout the board is laid out by. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buttonWidth } from "../src/spatial/button-state.ts";
import { cssColorText, cssInsetShadows, cssOuterShadows, withVars } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import {
  ITEMINFO,
  ITEMINFO_ACTION_VARIANT,
  ITEMINFO_DELTA,
  ITEMINFO_GLASS,
  ITEMINFO_ICON,
  ITEMINFO_LOOK,
  ITEMINFO_RARITY_CHIP,
  ITEMINFO_RARITY_COLOUR,
  ITEMINFO_RARITY_LABEL,
  ITEMINFO_STATS,
  ITEMINFO_STATS_GLASS,
  itemInfoDelta,
  itemInfoMetrics,
  layoutItemInfo,
  rarityColour,
  rarityLabel,
} from "../src/spatial/item-info-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/item-info.tsx");
const gameCore = source("../src/components/ui/game-core.tsx");
const button = source("../src/components/ui/button.tsx");
const spatial = source("../src/spatial/components/spatial-item-info.tsx");
const ROOT = ":where(:root, [data-palette], [data-theme])";
const rarityColours = Object.fromEntries(
  ["common", "uncommon", "rare", "epic", "legendary"].map((rarity) => [`--cz-rarity-${rarity}`, plastic.declaration(ROOT, `--cz-rarity-${rarity}`)]),
);
const withRoot = withVars(theme, { ...rarityColours, "--cz-danger-ink": plastic.declaration(ROOT, "--cz-danger-ink") });

/** A measure that stands in for the canvas: every character 10px wide, each role its own line height. */
const LINE = { name: 20, small: 20.3, meta: 17.4, button: 19.2 };
const measure = (text, role, maxWidth) => ({ width: Math.min(text.length * 10, maxWidth ?? Infinity), height: LINE[role] });
/** The same, but a line too wide for its room wraps in two, as the canvas measure wraps it. */
const wrapping = (text, role, maxWidth) =>
  maxWidth != null && text.length * 10 > maxWidth ? { width: maxWidth, height: LINE[role] * 2 } : measure(text, role);

test("the numbers are the ones .cz-iteminfo is drawn with, in plastic and under Liquid Glass", () => {
  plastic.declares(
    ".cz-iteminfo",
    "gap: var(--cz-space-3)",
    "padding: var(--cz-space-4)",
    "border: var(--cz-border-thick) solid var(--cz-outline)",
    "border-radius: var(--cz-radius-lg)",
    "font-size: var(--cz-font-size-sm)",
    "margin-bottom: 4px",
  );
  // The board's background and box-shadow are the rule's own words, kept once and read by the painters.
  assert.equal(plastic.declaration(".cz-iteminfo", "background"), ITEMINFO_LOOK.background);
  assert.equal(plastic.declaration(".cz-iteminfo", "box-shadow"), ITEMINFO_LOOK.boxShadow);
  plastic.declares('.cz-iteminfo[data-variant="card"]', "max-width: 340px");
  plastic.declares('.cz-iteminfo[data-variant="compact"]', "gap: var(--cz-space-2)", "width: 260px", "padding: var(--cz-space-3)");
  plastic.declares(".cz-iteminfo__head", "gap: var(--cz-space-3)");
  plastic.declares(
    ".cz-iteminfo__icon",
    "width: 56px",
    "height: 56px",
    "border: var(--cz-border-thin) solid color-mix(in srgb, var(--rarity, var(--cz-outline-soft)) 80%, var(--cz-outline))",
    "border-radius: var(--cz-radius-md)",
    "background: var(--cz-surface-sunken)",
    "box-shadow: var(--cz-shadow-well)",
  );
  plastic.declares('.cz-iteminfo[data-variant="compact"] .cz-iteminfo__icon', "width: 44px", "height: 44px");
  plastic.declares(".cz-iteminfo__icon > *", "width: 76%", "height: 76%", "object-fit: contain");
  plastic.declares(".cz-iteminfo__titles", "gap: 4px");
  plastic.declares(".cz-iteminfo__name", "font-size: var(--cz-font-size-md)", "line-height: 1.25");
  plastic.declares(".cz-iteminfo__qty", "color: var(--cz-text-muted)");
  plastic.declares(".cz-iteminfo__meta", "gap: 6px 8px", "color: var(--cz-text-muted)", "font-size: var(--cz-font-size-xs)");
  plastic.declares(".cz-iteminfo__desc", "color: var(--cz-text-muted)", "line-height: 1.45");
  plastic.declares(
    ".cz-iteminfo__stats",
    "gap: 4px",
    "padding: var(--cz-space-2) var(--cz-space-3)",
    "border-radius: var(--cz-radius-md)",
    "background: var(--cz-surface-sunken)",
  );
  plastic.declares(".cz-iteminfo__stat", "gap: var(--cz-space-3)");
  plastic.declares(".cz-iteminfo__stat dt", "color: var(--cz-text-muted)");
  plastic.declares(".cz-iteminfo__stat dd", "font-variant-numeric: tabular-nums");
  plastic.declares(".cz-iteminfo__delta", "margin-left: 6px", "color: var(--cz-danger-ink)");
  plastic.declares(".cz-iteminfo__delta[data-good]", "color: var(--cz-success-text-on-surface, var(--cz-success))");
  plastic.declares(".cz-iteminfo__foot", "gap: var(--cz-space-2)");
  plastic.declares(".cz-iteminfo__value", "color: var(--cz-text)", "font-variant-numeric: tabular-nums");
  plastic.declares(".cz-iteminfo__actions", "gap: var(--cz-space-2)", "margin-left: auto");
  // The actions are the kit's own sm buttons: min-height var(--cz-size-control-sm), padding 0 var(--cz-space-3),
  // and the room each keeps under itself (margin-bottom), which makes the foot as tall as it is.
  plastic.declares(
    ".cz-button--sm",
    "--lift: var(--cz-depth-lift-sm)",
    "min-height: var(--cz-size-control-sm)",
    "margin-bottom: calc(var(--cz-depth-lift-sm) + 3px)",
    "padding: 0 var(--cz-space-3)",
    "font-size: var(--cz-font-size-sm)",
  );
  assert.equal(ITEMINFO.buttonMargin, tokens.depth.liftSm + 3);
  plastic.declares(".cz-button--sm", "min-height: var(--cz-size-control-sm)", "padding: 0 var(--cz-space-3)");
  // The chip in the meta line is .cz-rarity, the rarity washed over the surface in a thin border of it.
  plastic.declares(
    ".cz-rarity",
    "height: 22px",
    "padding: 0 8px",
    "border: var(--cz-border-thin) solid color-mix(in srgb, var(--rarity, var(--cz-outline)) 75%, var(--cz-outline))",
    "border-radius: var(--cz-radius-full)",
    "background: color-mix(in srgb, var(--rarity, var(--cz-surface)) 24%, var(--cz-surface))",
    "color: var(--cz-text)",
    "font-size: var(--cz-font-size-xs)",
  );
  // Under Liquid Glass every variant loses its border and takes the glass board; the card and the panel take
  // the shared board's shadow, the compact its own, which keeps the 4px band of rarity.
  glass.declares(
    '.cz-iteminfo:not([data-variant="compact"])',
    "border-width: 0",
    "background: var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface) var(--cz-glass-board), transparent)",
    "-webkit-backdrop-filter: var(--cz-glass-board-filter)",
    "backdrop-filter: var(--cz-glass-board-filter)",
  );
  glass.declares(
    '.cz-iteminfo[data-variant="compact"]',
    "border-width: 0",
    "background: var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface) var(--cz-glass-board), transparent)",
  );
  glass.declares(".cz-iteminfo__stats", "background: color-mix(in srgb, var(--cz-surface-sunken) 50%, transparent)", "box-shadow: var(--cz-glass-rim)");
  assert.equal(glass.declaration('.cz-iteminfo:not([data-variant="compact"])', "box-shadow"), ITEMINFO_GLASS.boardBoxShadow);
  assert.equal(glass.declaration(".cz-iteminfo", "box-shadow"), ITEMINFO_GLASS.compactBoxShadow);
  assert.equal(ITEMINFO_GLASS.background, glass.declaration('.cz-iteminfo:not([data-variant="compact"])', "background"));
  assert.equal(ITEMINFO_GLASS.background, glass.declaration('.cz-iteminfo[data-variant="compact"]', "background"));
  assert.equal(ITEMINFO_ICON.background, plastic.declaration(".cz-iteminfo__icon", "background"));
  assert.equal(ITEMINFO_ICON.boxShadow, plastic.declaration(".cz-iteminfo__icon", "box-shadow"));
  assert.equal(ITEMINFO_ICON.border, plastic.declaration(".cz-iteminfo__icon", "border").match(/^var\(--cz-border-thin\) solid (.*)$/)[1]);
  assert.equal(ITEMINFO_STATS.background, plastic.declaration(".cz-iteminfo__stats", "background"));
  assert.equal(ITEMINFO_STATS_GLASS.background, glass.declaration(".cz-iteminfo__stats", "background"));
  assert.equal(ITEMINFO_STATS_GLASS.boxShadow, glass.declaration(".cz-iteminfo__stats", "box-shadow"));
  assert.equal(ITEMINFO_RARITY_CHIP.background, plastic.declaration(".cz-rarity", "background"));
  assert.equal(ITEMINFO_RARITY_CHIP.border, plastic.declaration(".cz-rarity", "border").match(/^var\(--cz-border-thin\) solid (.*)$/)[1]);
  assert.equal(ITEMINFO_DELTA.ink, plastic.declaration(".cz-iteminfo__delta", "color"));
  assert.equal(ITEMINFO_DELTA.good, plastic.declaration(".cz-iteminfo__delta[data-good]", "color"));
  // The board's own numbers, and the tokens they are the values of.
  assert.deepEqual([ITEMINFO.card.width, ITEMINFO.compact.width], [340, 260]);
  assert.deepEqual([ITEMINFO.card.icon, ITEMINFO.compact.icon, ITEMINFO.iconFill], [tokens.size.controlLg, tokens.size.touch, 0.76]);
  assert.deepEqual(
    [ITEMINFO.card.padding, ITEMINFO.card.gap, ITEMINFO.compact.padding, ITEMINFO.compact.gap],
    [tokens.space["4"], tokens.space["3"], tokens.space["3"], tokens.space["2"]],
  );
  assert.deepEqual(
    [ITEMINFO.headGap, ITEMINFO.statGap, ITEMINFO.actionPadX, ITEMINFO.statsPadX],
    [tokens.space["3"], tokens.space["3"], tokens.space["3"], tokens.space["3"]],
  );
  assert.deepEqual(
    [ITEMINFO.titlesGap, ITEMINFO.statsRowGap, ITEMINFO.statsPadY, ITEMINFO.footGap, ITEMINFO.actionsGap, ITEMINFO.metaGapX],
    [tokens.space["1"], tokens.space["1"], tokens.space["2"], tokens.space["2"], tokens.space["2"], tokens.space["2"]],
  );
  assert.deepEqual([ITEMINFO.buttonHeight, ITEMINFO.deltaMargin, ITEMINFO.rarityHeight, ITEMINFO.rarityPadX, ITEMINFO.nameLine], [tokens.size.controlSm, 6, 22, 8, 1.25]);
  // A capsule under Liquid Glass draws no border: the metrics are told how wide the buttons' border is.
  assert.equal(itemInfoMetrics("card").buttonBorder, tokens.border.thick);
  assert.equal(itemInfoMetrics("card", 0).buttonBorder, 0);
  assert.deepEqual([tokens.border.thick, tokens.border.thin, tokens.radius.lg, tokens.radius.md], [3, 2, 16, 12]);
  // The 2D component's own formatValue, which the value line keeps when the app says nothing.
  assert.ok(twoDee.includes("`${item.value} coins`"), 'the 2D value line is the value as "{value} coins"');
  assert.equal(ITEMINFO.quantityPrefix, "×");
  assert.equal(ITEMINFO.levelPrefix, "Lv");
  // A panel is as card, but fills its container: no width of its own.
  assert.deepEqual(itemInfoMetrics("panel"), itemInfoMetrics("card"));
  assert.deepEqual(itemInfoMetrics("compact"), {
    padding: 12,
    gap: 8,
    icon: 44,
    headGap: 12,
    titlesGap: 4,
    metaGapX: 8,
    statsPadX: 12,
    statsPadY: 8,
    statsRowGap: 4,
    statGap: 12,
    deltaMargin: 6,
    footGap: 8,
    actionsGap: 8,
    buttonHeight: 36,
    actionPadX: 12,
    buttonMargin: 8,
    buttonBorder: 3,
    rarityHeight: 22,
    rarityPadX: 8,
  });
});

test("the five rarities are the colours the sheet defines at its root, and game-core's labels", () => {
  // Each rarity's word resolves to the very colour the :root rule mixes.
  for (const [rarity, words] of Object.entries(ITEMINFO_RARITY_COLOUR)) {
    assert.equal(cssColorText(words, withRoot), cssColorText(rarityColours[`--cz-rarity-${rarity}`], theme), `${rarity} colour`);
  }
  // The labels are game-core's DEFAULT_RARITIES, kept once here.
  const offered = gameCore.slice(gameCore.indexOf("export const DEFAULT_RARITIES"), gameCore.indexOf("export type ItemStat"));
  for (const [rarity, label] of Object.entries(ITEMINFO_RARITY_LABEL)) {
    assert.ok(offered.includes(`${rarity}: { label: "${label}"`), `${rarity} label`);
  }
  // An app's own table stands before the defaults, as the 2D rarityStyle() and rarityLabel() read it.
  const custom = { mythic: { label: "Mythic", color: "#123456" } };
  assert.equal(rarityColour("mythic", custom), "#123456");
  assert.equal(rarityLabel("mythic", custom), "Mythic");
  assert.equal(rarityColour("epic"), ITEMINFO_RARITY_COLOUR.epic);
  assert.equal(rarityLabel("unknown"), "unknown");
  assert.equal(rarityColour(undefined), undefined);
  assert.equal(rarityLabel(undefined), undefined);
});

test("the rule's own words read whole: the board's wash, its band of rarity and its drop", () => {
  // The legendary card, --rarity set as the 2D component sets it (the sheet's root defines what it names): the
  // 4px band of rarity along the top edge, and the 4px drop of outline under the board.
  const reads = withVars(withRoot, { "--rarity": ITEMINFO_RARITY_COLOUR.legendary });
  assert.deepEqual(
    (cssInsetShadows(ITEMINFO_LOOK.boxShadow, reads) ?? []).map(({ y, blur, alpha }) => [y, blur, alpha]),
    [[4, 0, 0.7]],
  );
  assert.deepEqual(
    (cssOuterShadows(ITEMINFO_LOOK.boxShadow, reads) ?? []).map(({ x, y, blur, spread }) => [x, y, blur, spread]),
    [[0, 4, 0, 0]],
  );
  // The icon tile's well, read whole with its three entries.
  assert.equal((cssInsetShadows(ITEMINFO_ICON.boxShadow, theme) ?? []).length, 3);
  // Under Liquid Glass the rim comes from glass.css's own --cz-glass-rim, which the document defines where the
  // reader finds it. The shared board keeps no band of rarity, only the rim's four lines; the compact keeps the
  // rim and the 4px band at 60%.
  const withRim = withVars(withRoot, { "--cz-glass-rim": glass.declaration('[data-material="glass"]', "--cz-glass-rim") });
  assert.equal((cssInsetShadows(ITEMINFO_GLASS.boardBoxShadow, withRim) ?? []).length, 4);
  const compactInsets = cssInsetShadows(ITEMINFO_GLASS.compactBoxShadow, withVars(withRim, { "--rarity": ITEMINFO_RARITY_COLOUR.rare })) ?? [];
  assert.equal(compactInsets.length, 5, "the rim's four lines and the band of rarity");
  assert.deepEqual([compactInsets[4].y, compactInsets[4].blur, compactInsets[4].alpha], [4, 0, 0.6]);
});

test("a delta is what the 2D component's delta() computes", () => {
  // The 2D arithmetic, held line for line.
  for (const line of [
    "if (!compareTo || stat.amount == null) return null;",
    "const other = compareTo.stats?.find((s) => String(s.label) === String(stat.label))?.amount ?? 0;",
    "const d = stat.amount - other;",
    "if (d === 0) return null;",
    'const good = stat.better === "lower" ? d < 0 : d > 0;',
    'return <span className="cz-iteminfo__delta" data-good={good || undefined}>{d > 0 ? `+${d}` : d}</span>;',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D delta() no longer says "${line}"`);
  }
  const equipped = { stats: [{ label: "Heat resist", amount: 4 }, { label: "Charm", amount: 1 }] };
  assert.deepEqual(itemInfoDelta({ label: "Heat resist", amount: 7 }, equipped), { text: "+3", good: true });
  assert.deepEqual(itemInfoDelta({ label: "Charm", amount: 3 }, equipped), { text: "+2", good: true });
  assert.deepEqual(itemInfoDelta({ label: "Heat resist", amount: 4 }, equipped), null, "as much is no delta");
  // A stat the compare item has none of is measured against 0, as the 2D one is.
  assert.deepEqual(itemInfoDelta({ label: "Luck", amount: 10 }, equipped), { text: "+10", good: true });
  // lower is better: down is the good way.
  assert.deepEqual(itemInfoDelta({ label: "Grow time", value: "3 min", amount: 3, better: "lower" }, { stats: [{ label: "Grow time", amount: 4 }] }), {
    text: "-1",
    good: true,
  });
  assert.deepEqual(itemInfoDelta({ label: "Grow time", amount: 5, better: "lower" }, { stats: [{ label: "Grow time", amount: 4 }] }), {
    text: "+1",
    good: false,
  });
  // Nothing without a compare item or a numeric amount.
  assert.deepEqual(itemInfoDelta({ label: "Weight", value: "38 kg" }, equipped), null);
  assert.deepEqual(itemInfoDelta({ label: "Charm", amount: 3 }, null), null);
  assert.deepEqual(itemInfoDelta({ label: "Charm", amount: 3 }), null);
});

test("the board is laid out as .cz-iteminfo lays its grid out", () => {
  const m = itemInfoMetrics("card");
  const spec = {
    name: "Lotus hat",
    icon: true,
    quantity: 2,
    rarityLabel: "Rare",
    type: "Head",
    level: 8,
    description: "Woven by the best hands.",
    stats: [
      { label: "Heat resist", value: "+7", amount: 7 },
      { label: "Charm", value: "+3", amount: 3 },
    ],
    valueText: "180 coins",
    compareTo: { stats: [{ label: "Heat resist", amount: 4 }, { label: "Charm", amount: 1 }] },
    actions: [
      { id: "equip", label: "Equip" },
      { id: "sell", label: "Sell" },
    ],
  };
  const layout = layoutItemInfo(340, spec, m, measure);
  const inner = 340 - 2 * m.padding;
  // The blocks stand a grid gap apart, the board as tall as its content and its padding.
  assert.equal(layout.height, 2 * m.padding + layout.head.height + m.gap + layout.desc.height + m.gap + layout.stats.height + m.gap + layout.foot.height);
  // The head: icon at the left, the name with its ×2 beside it, the chip and the meta line under the name.
  assert.deepEqual([layout.icon.x, layout.icon.width, layout.icon.height], [m.padding, m.icon, m.icon]);
  assert.deepEqual([layout.name.x, layout.name.width], [m.padding + m.icon + m.headGap, measure("Lotus hat", "name").width + measure("×2", "name").width]);
  assert.deepEqual([layout.qty.x, layout.qty.width], [layout.name.x + measure("Lotus hat", "name").width, measure("×2", "name").width]);
  assert.equal(layout.rarity.height, m.rarityHeight);
  assert.equal(layout.rarity.width, measure("Rare", "meta").width + 2 * m.rarityPadX);
  assert.deepEqual(layout.meta.map((box) => box.width), [measure("Head", "meta").width, measure("Lv 8", "meta").width]);
  assert.equal(layout.meta[1].x, layout.meta[0].x + layout.meta[0].width + m.metaGapX);
  // The chip and the meta texts sit centred in the meta line.
  assert.ok(Math.abs(layout.rarity.y + m.rarityHeight / 2 - (layout.meta[0].y + layout.meta[0].height / 2)) < 1e-9);
  // The description runs across the board, the stats a gap below it.
  assert.deepEqual([layout.desc.x, layout.desc.width], [m.padding, inner]);
  assert.deepEqual([layout.stats.x, layout.stats.width, layout.stats.height], [m.padding, inner, 2 * m.statsPadY + 2 * LINE.small + m.statsRowGap]);
  // Each row: the label at the left inside the block, the value and its delta at the right, 6px before the delta.
  const [first, second] = layout.rows;
  assert.deepEqual(
    [first.label.x, first.value.x + first.value.width + m.deltaMargin + first.delta.width],
    [m.padding + m.statsPadX, m.padding + inner - m.statsPadX],
  );
  assert.equal(first.delta.x, first.value.x + first.value.width + m.deltaMargin);
  assert.equal(first.text, "+3");
  assert.equal(first.good, true);
  assert.equal(first.room, first.value.x - m.statGap - first.label.x);
  // The Charm of the compare item is 1, so the second row gains +2 against it.
  assert.equal(second.text, "+2");
  assert.equal(second.good, true);
  // The foot: the value at the left, the actions from the right in the order they are given.
  assert.deepEqual([layout.value.x, layout.value.width], [m.padding, measure("180 coins", "small").width]);
  // Each action stands in the foot as its margin box (.cz-button--sm): the button, and the room the rule keeps
  // under it — which makes the foot as tall as it is.
  const boxHeight = m.buttonHeight + m.buttonMargin;
  assert.equal(layout.foot.height, boxHeight);
  const equip = layout.actions[0];
  const sell = layout.actions[1];
  assert.deepEqual([equip.height, sell.height], [m.buttonHeight, m.buttonHeight]);
  // A button is as wide as its label at size-sm, the padding either side and the border make it.
  assert.equal(sell.width, buttonWidth(measure("Sell", "button").width, "sm", false));
  assert.equal(sell.x, m.padding + inner - sell.width);
  assert.equal(equip.x, sell.x - m.actionsGap - buttonWidth(measure("Equip", "button").width, "sm", false));
  assert.ok(Math.abs(equip.y + boxHeight / 2 - (layout.foot.y + layout.foot.height / 2)) < 1e-9, "the buttons stand centred in the foot, each with the room under it");
  assert.equal(equip.y + equip.height + m.buttonMargin, layout.foot.y + layout.foot.height, "the room under a button ends with the foot");
  // Under Liquid Glass a capsule has no border: the buttons are that much narrower, the foot the same.
  const underGlass = layoutItemInfo(340, spec, { ...m, buttonBorder: 0 }, measure);
  assert.equal(underGlass.actions[1].width, buttonWidth(measure("Sell", "button").width, "sm", true));
  assert.equal(underGlass.foot.height, layout.foot.height);
  // The head stands as tall as the taller of the icon and the titles, both centred in it.
  assert.equal(layout.head.height, Math.max(m.icon, LINE.name + m.titlesGap + m.rarityHeight));
  assert.equal(layout.icon.y, layout.head.y + (layout.head.height - m.icon) / 2);
});

test("a long name wraps in the room the titles have, and a board with nothing on it stands on its padding", () => {
  const m = itemInfoMetrics("compact");
  // 23 characters need 230px; a compact board without an icon has 260 - 24 = 236 of room: it just fits.
  const fits = layoutItemInfo(260, { name: "a".repeat(23), icon: false }, m, wrapping);
  assert.equal(fits.name.height, LINE.name);
  // One more character wraps to two lines, and the board — whose head is only the titles — stands taller by a line.
  const wrapped = layoutItemInfo(260, { name: "a".repeat(24), icon: false }, m, wrapping);
  assert.equal(wrapped.name.height, 2 * LINE.name);
  assert.equal(wrapped.height, fits.height + LINE.name);
  // A compact board of one bare name: only the head stands, and the board is its padding and the name's line.
  const empty = layoutItemInfo(260, { name: "n", icon: false }, itemInfoMetrics("compact"), measure);
  assert.deepEqual(
    [empty.height, empty.icon, empty.qty, empty.rarity, empty.meta, empty.desc, empty.stats, empty.rows, empty.foot, empty.value, empty.actions],
    [2 * 12 + LINE.name, null, null, null, [], null, null, [], null, null, []],
  );
  // A stat with no numeric amount is no row of delta.
  const plain = layoutItemInfo(340, { name: "n", icon: false, stats: [{ label: "Weight", value: "38 kg" }] }, itemInfoMetrics("card"), measure);
  assert.deepEqual([plain.rows[0].delta, plain.rows[0].text, plain.rows[0].good], [null, "", false]);
  assert.deepEqual(plain.rows[0].value.x + plain.rows[0].value.width, 340 - 16 - 12, "the value alone stands at the right of the block");
  // No value and no actions is no foot, as the 2D component renders none; a value alone makes one.
  const bare = layoutItemInfo(260, { name: "n", icon: false }, itemInfoMetrics("compact"), measure);
  assert.equal(bare.foot, null);
  const withFoot = layoutItemInfo(260, { name: "n", icon: false, valueText: "5 coins" }, itemInfoMetrics("compact"), measure);
  assert.equal(withFoot.foot.height, LINE.small);
  assert.deepEqual(withFoot.actions, []);
});

test("the board is the rule composed: painted from the rule's words, and its actions are the kit's own buttons", () => {
  // The board paints the rule's own background and box-shadow; under glass the compact keeps its band of rarity.
  assert.ok(spatial.includes("paintBackground(ctx, ITEMINFO_LOOK.background, reads, face, k)"), "the board is the rule's own background");
  assert.ok(spatial.includes("insetsOf(ITEMINFO_LOOK.boxShadow,"), "the band of rarity is the rule's own box-shadow");
  assert.ok(spatial.includes("insetsOf(ITEMINFO_GLASS.compactBoxShadow,"), "the compact keeps the band the glass rule gives it");
  assert.ok(
    spatial.includes('variant === "compact" ? ITEMINFO_GLASS.compactBoxShadow : ITEMINFO_GLASS.boardBoxShadow'),
    "the soft drops are the glass rule's own",
  );
  assert.ok(spatial.includes('relief={glass ? "flat" : "raised"}'), "the board is a raised block in plastic, a flat board under glass");
  assert.ok(spatial.includes("depth={glass ? undefined : ITEMINFO_LOOK.drop}"), "the drop of outline is the wall the block stands on");
  assert.ok(spatial.includes("fillAlpha={glass ? tokens.glass.board : undefined}"), "under glass the board is the surface at --cz-glass-board");
  // The icon tile, the stats block and the chip paint the rule's own words, never a colour of their own.
  assert.ok(spatial.includes("cssInsetShadows(ITEMINFO_ICON.boxShadow, read)"), "the tile's well is the rule's own box-shadow");
  assert.ok(spatial.includes("inkOf(ITEMINFO_ICON.border)"), "the tile's border is the rule's own mix of the rarity");
  assert.ok(spatial.includes("paintBackground(ctx, ITEMINFO_STATS_GLASS.background, read"), "the glass stats face is the rule's own translucent sunken");
  assert.ok(spatial.includes("inkOf(ITEMINFO_RARITY_CHIP.background)"), "the chip is the rule's own wash of the rarity");
  assert.ok(spatial.includes("ITEMINFO_DELTA.good : ITEMINFO_DELTA.ink"), "a delta is the rule's own ink, good or not");
  // The icon: a node rasterised by the foundation, an image URL fitted contain, the rule's 76% of the tile.
  assert.ok(spatial.includes('SpatialImage src={item.iconImage} fit="contain"'), "an image URL draws as the 2D GameIcon draws its string");
  assert.ok(spatial.includes("size={side * ITEMINFO.iconFill}"), "the icon fills 76% of the tile");
  // The actions are the kit's own buttons, on the board, disabled with the item.
  assert.ok(spatial.includes('ITEMINFO_ACTION_VARIANT[action.variant ?? "secondary"]'), "an action is the variant the 2D action asks for, secondary by default");
  assert.ok(spatial.includes("disabled={action.disabled || item.disabled}"), "an action is disabled with the item");
  assert.ok(spatial.includes("box={action.box}"), "the buttons stand where the foot laid them out");
  // They are the kit's small ones, as the 2D actions are (.cz-button--sm), their labels read at size-sm.
  assert.ok(twoDee.includes('<Button key={a.id} size="sm"'), "the 2D actions are small buttons");
  assert.ok(spatial.includes('box={action.box}\n          size="sm"'), "a spatial action is the small button");
  assert.ok(spatial.includes('role === "meta" ? "tiny" : "label-sm"'), "an action's label is read as the small button sets it");
  assert.ok(spatial.includes("itemInfoMetrics(variant, glass ? 0 : BUTTON.border)"), "a capsule under Liquid Glass has no border");
  // The variant map is the 2D Button's own: default is the primary; ghost, which the 3D kit has no button of,
  // falls back to the outline, and the page says so.
  assert.deepEqual(Object.entries(ITEMINFO_ACTION_VARIANT), [
    ["default", "primary"],
    ["secondary", "secondary"],
    ["success", "success"],
    ["reward", "reward"],
    ["outline", "outline"],
    ["ghost", "outline"],
    ["destructive", "destructive"],
  ]);
  const variants = button.slice(button.indexOf("variant: {"), button.indexOf("size: {"));
  for (const [from, to] of Object.entries(ITEMINFO_ACTION_VARIANT)) {
    if (from === "ghost") continue;
    assert.ok(variants.includes(`${from}: "cz-button--${to}"`), `the 2D Button maps ${from} to ${to}`);
  }
});

test("the card registers on the mirror as the board it is, and the page stands in the Game kit", () => {
  assert.ok(spatial.includes('registerMirror({ id: controlId, kind: "panel", label: item.name })'), "the card is a named board on the mirror");
  assert.ok(spatial.includes("onPress={action.onPress}"), "a press on a button is the action's own");
  // The page stands where the 2D component stands in the sidebar: the Game kit.
  const entry = source("../src/docs/entries/spatial-item-info.ts");
  assert.equal(entry.match(/section: "([^"]+)"/)[1], "Game kit");
  assert.ok(entry.includes('id: "spatial-item-info-demo"'), "the page shows the demo");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
  // A colour of the kit comes from the palette, as the sheet's root mixes it: epic is the sheet's own purple.
  assert.equal(cssColorText("var(--cz-rarity-epic)", withRoot), "#8e5bd0");
  assert.equal(cssColorText(ITEMINFO_DELTA.ink, withRoot), cssColorText(plastic.declaration(ROOT, "--cz-danger-ink"), theme));
  assert.equal(palette.dangerInk, undefined, "the ink is the root rule's mix, not a palette role");
});
