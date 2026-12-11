// The kit's inventory (inventory-state.ts) held against the rules that draw it (.cz-inventory and .cz-slot in
// components.css, their Liquid Glass halves in glass.css) and the 2D components that render it
// (src/components/ui/inventory.tsx on game-core.tsx): the shared game board, the grid of slots and its
// auto-filled or fixed columns, the tile and every state it stands in — empty, locked, chosen, hovered, the
// glow of an epic or a legendary item — the slots' labels and the 2D grid's keyboard map. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssColorText, cssOuterShadows, cssPx, withVars } from "../src/spatial/css.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import {
  INVENTORY,
  INVENTORY_BOARD,
  INVENTORY_GLASS,
  INVENTORY_PADDING,
  INVENTORY_SLOT,
  INVENTORY_SLOT_GLASS,
  INVENTORY_SLOT_GLOW,
  inventoryCell,
  inventoryColumnOf,
  inventoryColumns,
  inventoryFocusStep,
  inventoryRowOf,
  inventoryRows,
  inventorySlotBox,
  inventorySlotFlags,
  layoutInventory,
  slotLabel,
} from "../src/spatial/inventory-state.ts";
import { CHARACTER, CHARACTER_BOARD, CHARACTER_GLASS, CHARACTER_SLOT, CHARACTER_SLOT_GLASS } from "../src/spatial/character-state.ts";
import { SPATIAL_DEFAULT_PALETTE as palette, SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/inventory.tsx");
const gameCore = source("../src/components/ui/game-core.tsx");
const spatial = source("../src/spatial/components/spatial-inventory.tsx");
const ROOT = ":where(:root, [data-palette], [data-theme])";
const rarityColours = Object.fromEntries(
  ["common", "uncommon", "rare", "epic", "legendary"].map((rarity) => [`--cz-rarity-${rarity}`, plastic.declaration(ROOT, `--cz-rarity-${rarity}`)]),
);
const withRoot = withVars(theme, rarityColours);

test("the board is the shared game board's rule, whole, in plastic and under Liquid Glass", () => {
  // components.css, the rule `.cz-inventory, .cz-character, .cz-gallery` says together.
  plastic.declares(
    ".cz-inventory",
    "gap: var(--cz-space-3)",
    "padding: var(--cz-space-4)",
    "border: var(--cz-border-thick) solid var(--cz-outline)",
    "border-radius: var(--cz-radius-lg)",
    "margin-bottom: calc(var(--cz-depth-lift) + 4px)",
  );
  // The board's background and box-shadow are the rule's own words, kept once and read by the painters.
  assert.equal(plastic.declaration(".cz-inventory", "background"), INVENTORY_BOARD.background);
  assert.equal(plastic.declaration(".cz-inventory", "box-shadow"), INVENTORY_BOARD.boxShadow);
  // glass.css takes the border away and lays the sheen, the rim and the soft drops.
  glass.declares(
    ".cz-inventory",
    "border-width: 0",
    "background: var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface) var(--cz-glass-board), transparent)",
    "-webkit-backdrop-filter: var(--cz-glass-board-filter)",
    "backdrop-filter: var(--cz-glass-board-filter)",
  );
  assert.equal(glass.declaration(".cz-inventory", "box-shadow"), INVENTORY_GLASS.boxShadow);
  assert.equal(INVENTORY_GLASS.background, glass.declaration(".cz-inventory", "background"));
  // The same rule, held twice in the kit (the character sheet keeps it too), stays in step.
  assert.deepEqual(INVENTORY_BOARD, CHARACTER_BOARD);
  assert.deepEqual(INVENTORY_GLASS, CHARACTER_GLASS);
  // The padding is the rule's own --cz-space-4, and the tokens it is the value of.
  assert.equal(INVENTORY_PADDING, plastic.declaration(".cz-inventory", "padding"));
  assert.equal(cssPx(INVENTORY_PADDING, theme), tokens.space["4"]);
  assert.deepEqual([tokens.border.thick, tokens.radius.lg], [3, 16]);
});

test("the grid lays its columns as .cz-inventory__grid does: auto-fill, or a fixed count that shrinks", () => {
  plastic.declares(
    ".cz-inventory__grid",
    "grid-template-columns: repeat(var(--cols, auto-fill), var(--slot))",
    "gap: 8px",
    "justify-content: start",
  );
  // A fixed column count shrinks the tiles instead of overflowing: minmax(0, var(--slot)).
  plastic.declares(".cz-inventory__grid[data-cols]", "grid-template-columns: repeat(var(--cols), minmax(0, var(--slot)))");
  plastic.declares(
    ".cz-inventory__grid[data-cols] > .cz-slot",
    "width: 100%",
    "height: auto",
    "aspect-ratio: 1",
  );
  assert.equal(INVENTORY.gridGap, 8);
  assert.equal(INVENTORY.slot, 64);
  assert.equal(Number(plastic.declaration(".cz-slot", "--slot").replace("px", "")), INVENTORY.slot);

  // auto-fill: as many 64px columns as 424px of width fills, never none.
  assert.equal(inventoryColumns(424, 64, 8), 6);
  assert.equal(inventoryColumns(64, 64, 8), 1);
  assert.equal(inventoryColumns(0, 64, 8), 1);
  // A fixed count keeps its --slot while the room allows, and shrinks every column alike when it does not.
  assert.equal(inventoryCell(424, 6, 64, 8), 64);
  assert.equal(inventoryCell(400, 6, 64, 8), 60);
  assert.equal(inventoryCell(23, 6, 64, 8), 0);

  // The grid fills row by row: 24 slots in 6 columns are 4 rows, slot 13 in row 2, column 1.
  assert.equal(inventoryRows(24, 6), 4);
  assert.equal(inventoryRows(25, 6), 5);
  assert.equal(inventoryRows(0, 6), 0);
  assert.deepEqual([inventoryRowOf(13, 6), inventoryColumnOf(13, 6)], [2, 1]);
  assert.deepEqual([inventoryRowOf(23, 6), inventoryColumnOf(23, 6)], [3, 5]);
  // Where the slot stands in its row: the column's own cell, a grid gap past the one before it.
  assert.deepEqual(inventorySlotBox(13, 6, 64, 8), { x: 1 * 72, y: 0, width: 64, height: 64 });

  // The board: the window of tiles inside --cz-space-4 of padding, as tall as the rows need, or the height
  // the bag is given — and the empty message in its own box when there is no slot at all.
  const measure = (text) => ({ width: text.length * 8, height: 21 });
  const full = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 24, columns: 6, emptyText: null }, null, measure);
  assert.deepEqual(
    [full.height, full.columns, full.cell, full.gridWidth, full.rows, full.rowsHeight],
    [2 * 16 + 280, 6, 64, 424, 4, 4 * 64 + 3 * 8],
  );
  assert.deepEqual(full.window, { x: 16, y: 16, width: 424, height: 280 });
  assert.equal(full.empty, null);
  // A window shorter than the rows is the window the bag is given; the rows scroll in it.
  const capped = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 24, columns: 6, emptyText: null }, 200, measure);
  assert.deepEqual([capped.height, capped.window.height], [2 * 16 + 200, 200]);
  // No slot at all: the empty message stands in `.cz-inventory__empty`'s box, the rule's padding round it.
  const bare = layoutInventory(200, { padding: 16, gridGap: 8, slot: 64 }, { slots: 0, columns: null, emptyText: "Nothing here" }, null, measure);
  plastic.declares(".cz-inventory__empty", "grid-column: 1 / -1", "padding: var(--cz-space-4)", "color: var(--cz-text-muted)", "text-align: center");
  assert.deepEqual([bare.rows, bare.rowsHeight], [0, 0]);
  assert.deepEqual(bare.empty, { x: 16, y: 16, width: 168, height: 21 + 2 * 16 });
  assert.equal(bare.height, 2 * 16 + 21 + 2 * 16);
  // No columns given: as many --slot columns as the inner width fills.
  const filling = layoutInventory(456, { padding: 16, gridGap: 8, slot: 64 }, { slots: 7, columns: null, emptyText: null }, null, measure);
  assert.deepEqual([filling.columns, filling.cell, filling.gridWidth, filling.rows], [6, 64, 424, 2]);
});

test("the tile is .cz-slot whole: the rarity-tinted edge over the sunken face, the well, and the rule's own transition", () => {
  plastic.declares(
    ".cz-slot",
    "--edge: var(--rarity, var(--cz-outline-soft))",
    "border: var(--cz-border-thick) solid color-mix(in srgb, var(--edge) 80%, var(--cz-outline))",
    "border-radius: var(--cz-radius-md)",
    "box-shadow: var(--cz-shadow-well)",
    "color: var(--cz-text)",
    // The rise and swell ride the rule's own fast bounce; the shadows ease out.
    "transition: translate var(--cz-motion-fast) var(--cz-motion-ease-bounce), scale var(--cz-motion-fast) var(--cz-motion-ease-bounce), box-shadow var(--cz-motion-fast) ease-out",
  );
  assert.equal(plastic.declaration(".cz-slot", "background"), INVENTORY_SLOT.background);
  assert.equal(INVENTORY_SLOT.border, plastic.declaration(".cz-slot", "border").match(/^var\(--cz-border-thick\) solid (.*)$/)[1]);
  assert.equal(INVENTORY_SLOT.boxShadow, plastic.declaration(".cz-slot", "box-shadow"));
  // The same words the character sheet's equipment tiles keep (the same rule), in step — every word the sheet
  // holds, the inventory holds too; the glass tile keeps the chosen edge in addition, as glass.css's own
  // [data-selected] rule writes it, and that one is held to the rule above.
  assert.deepEqual(INVENTORY_SLOT, CHARACTER_SLOT);
  for (const [word, mine] of Object.entries(CHARACTER_SLOT_GLASS)) {
    assert.equal(INVENTORY_SLOT_GLASS[word], mine, `the glass tile's ${word} is the sheet's own`);
  }
  // The shares of the tile the pieces stand at, and the tokens they read against.
  assert.deepEqual([INVENTORY.iconFill, INVENTORY.lockFill, INVENTORY.placeholderFill], [0.72, 0.38, 0.54]);
  plastic.declares(".cz-slot__icon", "width: 72%", "height: 72%");
  plastic.declares(".cz-slot__lock", "width: 38%", "height: 38%");
  plastic.declares(".cz-slot__placeholder", "width: 54%", "height: 54%", "opacity: 0.3");
  assert.deepEqual([tokens.radius.md, tokens.border.thick], [12, 3]);
  // Under Liquid Glass: the rarity pulled to white over the clear fill, the rim and inner light, at
  // calc(--cz-radius-md + 4px); the chosen tile keeps the reward edge, the rim, the ring and the float.
  glass.declares(
    ".cz-slot",
    "border-color: color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent)",
    "border-radius: calc(var(--cz-radius-md) + 4px)",
    "background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--cz-glass-fill)",
    "-webkit-backdrop-filter: var(--cz-glass-control-filter)",
    "backdrop-filter: var(--cz-glass-control-filter)",
  );
  assert.equal(glass.declaration(".cz-slot", "box-shadow"), INVENTORY_SLOT_GLASS.boxShadow);
  assert.equal(INVENTORY_SLOT_GLASS.radiusExtra, 4);
});

test("the states of a tile are the rule's own: hovered, chosen, and the glow of an epic or a legendary item", () => {
  // Hovered — a filled, unlocked tile only: it rises 2px and swells to 1.04.
  plastic.declares(".cz-slot:not([data-empty]):not([data-locked]):hover", "translate: 0 -2px", "scale: 1.04");
  assert.deepEqual([INVENTORY.hoverLift, INVENTORY.hoverScale], [2, 1.04]);
  // Chosen: the reward edge, its 3px ring at 55%, and the rule's own rise again.
  plastic.declares(".cz-slot[data-selected]", "border-color: var(--cz-reward)", "translate: 0 -2px");
  assert.equal(plastic.declaration(".cz-slot[data-selected]", "box-shadow"), `var(--cz-shadow-well), ${INVENTORY_SLOT.selectedRing}`);
  assert.equal(INVENTORY_SLOT.selectedBorder, plastic.declaration(".cz-slot[data-selected]", "border-color"));
  assert.equal(INVENTORY.selectedLift, 2);
  // The glow of an epic or a legendary item: the well again, and the rarity's ring and halo over it. The
  // chosen state is said after it in the sheet, and takes the shadow's place, as the cascade does.
  assert.ok(
    plastic.rulesOf(".cz-slot[data-selected]").length >= 1 &&
      plastic.declaration(".cz-slot[data-rarity=\"epic\"]", "box-shadow") === `var(--cz-shadow-well), ${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`,
  );
  assert.equal(glass.declaration(".cz-slot[data-selected]", "box-shadow"), INVENTORY_SLOT_GLASS.selectedRing);
  assert.equal(glass.declaration(".cz-slot[data-selected]", "border-color"), INVENTORY_SLOT_GLASS.selectedBorder);
  // glass.css says nothing of the rarity glow: the clear slot's own shadow takes its place.
  assert.ok(!glass.text.includes('.cz-slot[data-rarity="epic"]'), "glass.css keeps no rarity glow of its own for the slots");
  // Locked: the stripes at 8% over the sunken face, the muted ink pulled to 70%, a dashed border.
  plastic.declares(".cz-slot[data-locked]", "border-style: dashed", "cursor: not-allowed");
  assert.equal(plastic.declaration(".cz-slot[data-locked]", "background"), INVENTORY_SLOT.lockedBackground);
  assert.equal(plastic.declaration(".cz-slot[data-locked]", "color"), INVENTORY_SLOT.lockedInk);
  // The keyboard's ring is the 2D :focus-visible outline in --cz-ring.
  plastic.declares(".cz-slot:focus-visible", "outline: 3px solid var(--cz-ring)", "outline-offset: 2px");
});

test("the pieces of a filled tile are the rule's own: the count, the corner mark, the meter strip", () => {
  plastic.declares(
    ".cz-slot__qty",
    "right: 4px",
    "bottom: 2px",
    "color: #fff",
    "font-size: 14px",
    "line-height: 1",
    "-webkit-text-stroke: 3px #2a1c12",
  );
  plastic.declares(".cz-slot:has(.cz-slot__meter) .cz-slot__qty", "bottom: 9px");
  plastic.declares(
    ".cz-slot__corner",
    "left: 3px",
    "top: 3px",
    "min-width: 16px",
    "height: 16px",
    "padding: 0 4px",
    "border-radius: 6px",
    "background: var(--cz-outline)",
    "color: #fff",
    "font-size: 11px",
  );
  plastic.declares(
    ".cz-slot__meter",
    "left: 5px",
    "right: 5px",
    "bottom: 4px",
    "height: 4px",
    "border-radius: 99px",
    "background: color-mix(in srgb, var(--cz-outline) 25%, transparent)",
  );
  plastic.declares(".cz-slot__meter::after", "width: var(--meter)", "background: var(--cz-success)");
  assert.deepEqual(
    [INVENTORY.qtyRight, INVENTORY.qtyBottom, INVENTORY.qtyBottomWithMeter, INVENTORY.qtySize],
    [4, 2, 9, 14],
  );
  assert.deepEqual(INVENTORY_SLOT.qtyStrokeWidth, 3);
  assert.equal(INVENTORY_SLOT.qtyStrokeColour, "#2a1c12");
  assert.deepEqual(
    [INVENTORY.cornerLeft, INVENTORY.cornerTop, INVENTORY.cornerSide, INVENTORY.cornerPadX, INVENTORY.cornerRadius, INVENTORY.cornerSize],
    [3, 3, 16, 4, 6, 11],
  );
  assert.deepEqual(INVENTORY_SLOT.meterTrack, plastic.declaration(".cz-slot__meter", "background"));
  assert.equal(INVENTORY_SLOT.meterFill, plastic.declaration(".cz-slot__meter::after", "background"));
  assert.deepEqual(
    [INVENTORY.meterInsetX, INVENTORY.meterBottom, INVENTORY.meterHeight],
    [5, 4, 4],
  );
});

test("the rarities are the colours the sheet defines at its root, and the tile reads them through --rarity", () => {
  // The tile's --rarity is what the 2D rarityStyle() sets it to: each rarity's word resolves to the very
  // colour the :root rule mixes, and the glow reads the rarity through it.
  assert.equal(cssColorText("var(--cz-rarity-epic)", withRoot), "#8e5bd0");
  const epic = withVars(withRoot, { "--rarity": "var(--cz-rarity-epic)" });
  const halo = cssOuterShadows(INVENTORY_SLOT_GLOW.halo, epic);
  assert.deepEqual(
    (halo ?? []).map(({ blur, color, alpha }) => [blur, color, alpha]),
    [[14, "#8e5bd0", 0.45]],
  );
  const ring = cssOuterShadows(INVENTORY_SLOT_GLOW.ring, epic);
  assert.deepEqual((ring ?? []).map(({ spread, alpha }) => [spread, alpha]), [[3, 0.3]]);
  // The chosen ring reads through --cz-reward, which the reader finds where the palette keeps it.
  const chosen = cssOuterShadows(INVENTORY_SLOT.selectedRing, withVars(withRoot, { "--edge": "var(--cz-outline-soft)" }));
  assert.equal(chosen?.length, 1);
  assert.equal(chosen?.[0].spread, 3);
  // The edge of an empty tile falls back on the rule's own outline-soft, as the 2D --edge does.
  assert.equal(
    cssColorText("color-mix(in srgb, var(--edge) 80%, var(--cz-outline))", withVars(withRoot, { "--edge": "var(--cz-outline-soft)" })).toLowerCase(),
    "#805438",
  );
});

test("a slot's states and its label are what the 2D component marks and says", () => {
  // The 2D flags, held line for line: lockedFrom and the pressed state (the bag's), and the tile's own marks
  // (the ItemSlot of game-core, which marks empty, locked and chosen on its button).
  assert.ok(twoDee.includes("const isLocked = (i: number) => lockedFrom != null && i >= lockedFrom;"), "the 2D bag no longer locks from lockedFrom on");
  assert.ok(twoDee.includes("aria-pressed={selected === index}"), "the 2D bag no longer presses the chosen slot");
  for (const line of ["data-empty={!item || undefined}", "data-locked={isLocked || undefined}", "data-selected={selected || undefined}", "const isLocked = locked || item?.locked;"]) {
    assert.ok(gameCore.includes(line), `the 2D tile no longer says "${line}"`);
  }
  const item = { name: "Rice seeds", quantity: 24, rarity: "common" };
  assert.deepEqual(inventorySlotFlags(3, item, 18, 3), { empty: false, locked: false, selected: true, rarity: "common" });
  assert.deepEqual(inventorySlotFlags(18, item, 18, null), { empty: false, locked: true, selected: false, rarity: "common" });
  assert.deepEqual(inventorySlotFlags(2, { name: "Charm", locked: true }, null, null).locked, true, "the 2D item.locked locks its slot too");
  assert.deepEqual(inventorySlotFlags(2, null, null, null), { empty: true, locked: false, selected: false, rarity: undefined });

  // The label, as the 2D aria-label is written — held line for line, then word for word.
  for (const line of [
    'const labelText = locked ? `Slot ${index + 1}, locked`',
    ": item ? `Slot ${index + 1}: ${item.name}",
    '${item.quantity && item.quantity > 1 ? `, ${item.quantity}` : ""}',
    '${item.rarity ? `, ${rarityLabel(item.rarity, rarities)}` : ""}',
    ': `Slot ${index + 1}, empty`',
  ]) {
    assert.ok(twoDee.includes(line), `the 2D label no longer says "${line}"`);
  }
  assert.equal(slotLabel(2, item, false, "Common"), "Slot 3: Rice seeds, 24, Common");
  assert.equal(slotLabel(2, { name: "Moon gem" }, false, undefined), "Slot 3: Moon gem");
  assert.equal(slotLabel(2, { name: "Lucky coin", quantity: 1 }, false, "Epic"), "Slot 3: Lucky coin, Epic", "a count of one is not said");
  assert.equal(slotLabel(17, null, true), "Slot 18, locked");
  assert.equal(slotLabel(17, null, false), "Slot 18, empty");
});

test("the keyboard map is the 2D grid's, held line for line and step for step", () => {
  for (const line of [
    "const map: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };",
    "if (e.key in map) { e.preventDefault(); focusSlot(focus + map[e.key]); return; }",
    'if (e.key === "Home") { e.preventDefault(); focusSlot(0); return; }',
    'if (e.key === "End") { e.preventDefault(); focusSlot(visible.length - 1); return; }',
    "const p = Math.max(0, Math.min(visible.length - 1, pos));",
  ]) {
    assert.ok(twoDee.includes(line), `the 2D grid no longer says "${line}"`);
  }
  const total = 24;
  const columns = 6;
  // An arrow a tile or a row of them, clamped into the slots there are.
  assert.equal(inventoryFocusStep(7, "ArrowLeft", columns, total), 6);
  assert.equal(inventoryFocusStep(7, "ArrowRight", columns, total), 8);
  assert.equal(inventoryFocusStep(7, "ArrowUp", columns, total), 1);
  assert.equal(inventoryFocusStep(7, "ArrowDown", columns, total), 13);
  assert.equal(inventoryFocusStep(0, "ArrowLeft", columns, total), 0, "clamped at the first");
  assert.equal(inventoryFocusStep(23, "ArrowDown", columns, total), 23, "clamped at the last");
  assert.equal(inventoryFocusStep(23, "ArrowRight", columns, total), 23);
  assert.equal(inventoryFocusStep(10, "Home", columns, total), 0);
  assert.equal(inventoryFocusStep(10, "End", columns, total), 23);
});

test("the board and its tiles are the rule composed: painted from the rule's words, on the mirror as the 2D one is", () => {
  // The board: the gradient and the light read whole; the drop is the wall the raised block stands on; under
  // glass the board is the surface at --cz-glass-board and the soft drops are cast behind it.
  assert.ok(spatial.includes("paintGradient(ctx, INVENTORY_BOARD.background, read, face, k)"), "the board is the rule's own background");
  assert.ok(spatial.includes("cssInsetShadows(INVENTORY_BOARD.boxShadow, read)"), "the light along the top edge is the rule's own box-shadow");
  assert.ok(spatial.includes('relief={glass ? "flat" : "raised"}'), "the board is a raised block in plastic, a flat board under glass");
  assert.ok(spatial.includes("depth={glass ? undefined : tokens.depth.lift}"), "the drop is the wall the block stands on");
  assert.ok(spatial.includes("fillAlpha={glass ? tokens.glass.board : undefined}"), "under glass the board is the surface at --cz-glass-board");
  assert.ok(spatial.includes('shadow={INVENTORY_GLASS.boxShadow}'), "the glass board's soft drops are the rule's own");
  // The tile: the wash (the stripes on a locked tile), the well, the rarity-tinted edge, the chosen ring, and
  // the ring and halo of an epic or a legendary item cast round the tile, as the rule's box-shadow lays them.
  assert.ok(spatial.includes("paintGradient(ctx, flags.locked ? INVENTORY_SLOT.lockedBackground : look.background, reads"), "the tile is the rule's own wash");
  assert.ok(spatial.includes("cssInsetShadows(INVENTORY_SLOT.boxShadow, read)"), "the well is the rule's own box-shadow");
  assert.ok(spatial.includes("flags.selected ? look.selectedBorder : look.border"), "the edge is the rarity's, the reward's while chosen");
  assert.ok(spatial.includes("castOf(glass ? INVENTORY_SLOT_GLASS.selectedRing : INVENTORY_SLOT.selectedRing, reads)"), "the chosen ring is the rule's own shadow");
  assert.ok(spatial.includes("castOf(`${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`, reads)"), "the glow is the rule's own ring and halo");
  assert.ok(spatial.includes('flags.rarity === "epic" || flags.rarity === "legendary"'), "the glow is the two rarities the rule names");
  // The pieces: the icon at 72%, the count over its stroke, the corner chip, the meter strip, the app's
  // placeholder at 54%.
  assert.ok(spatial.includes("size={side * INVENTORY.iconFill}"), "the icon fills 72% of the tile");
  assert.ok(spatial.includes("stroke: { width: INVENTORY_SLOT.qtyStrokeWidth, color: INVENTORY_SLOT.qtyStrokeColour }"), "the count wears the rule's own stroke");
  assert.ok(spatial.includes("INVENTORY.qtyBottomWithMeter"), "the count rises over a meter strip");
  assert.ok(spatial.includes("inkOf(INVENTORY_SLOT.cornerBackground)"), "the corner chip is the outline's");
  assert.ok(spatial.includes("size={side * INVENTORY.placeholderFill}"), "an empty slot's icon stands at the rule's 54%");
  assert.ok(spatial.includes('SpatialImage src={item.iconImage} fit="contain"'), "an image URL draws as the 2D GameIcon draws its string");
  // The rise: relief raised while the rule lifts the tile, and no filter of the kit's own anywhere.
  assert.ok(spatial.includes("relief={lift > 0 ? \"raised\" : \"flat\"}"), "the tile rises by standing on its wall");
  assert.ok(spatial.includes("feedback={{ brightness: 1, saturate: 1, scaleX: scale, scaleY: scale, lift: null }}"), "the tile writes no filter of its own");
  // The grid is a list in a window on the board, from the first row, the scrollbar at the window's inner edge.
  assert.ok(spatial.includes("<SpatialScroller box={layout.window}"), "the rows stand in a window on the board");
  assert.ok(spatial.includes("<SpatialList"), "the grid is a list");
  assert.ok(spatial.includes("row === layout.rows - 1 ? layout.cell : layout.cell + INVENTORY.gridGap"), "the last row ends the content, the rows before it keep a grid gap");
  // To assistive technology: the board a named group, each slot a pressed-able button that says what it holds.
  assert.ok(spatial.includes('useSpatialGroup(groupId, name, "group")'), "the board is the 2D role=group under its name");
  assert.ok(spatial.includes('role: "toggle"'), "a slot is a button that is pressed or not");
  assert.ok(spatial.includes("checked: flags.selected"), "the chosen slot says it is pressed");
  assert.ok(spatial.includes("slotLabel(index, item, flags.locked, rarityLabel(item?.rarity, rarities))"), "a slot says what the 2D aria-label says");
  // Nothing is a colour literal: the painters read the rule.
  const code = spatial.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  assert.ok(!/["'][#][0-9a-fA-F]{3,8}["']/.test(code) && !/\brgba?\(/.test(code), "no colour literal in the component");
});
