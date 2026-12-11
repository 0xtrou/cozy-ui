// The kit's table (table-state.ts, table-paint.ts) held against the rules that draw it (.cz-table__* in
// components.css and glass.css) and the 2D component (src/components/ui/table.tsx): the lengths its rules
// write, how a head's sort button cycles, how the columns share the board, the face a row paints, and the
// parts the 3D one is assembled from. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cssPx } from "../src/spatial/css.ts";
import {
  TABLE,
  TABLE_DATA_PAINT,
  TABLE_GLASS_PAINT,
  TABLE_PAINT,
  columnStarts,
  columnWidths,
  cycleSort,
  rowLabel,
  sortGlyphTurn,
  sortRows,
  tableRowHeight,
} from "../src/spatial/table-state.ts";
import { paintTableRow } from "../src/spatial/table-paint.ts";
import { glass, plastic, theme } from "./kit-css.mjs";
import { SPATIAL_TOKEN_DEFAULTS as tokens } from "../src/spatial/tokens.ts";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const twoDee = source("../src/components/ui/table.tsx");
const spatial = source("../src/spatial/components/spatial-table.tsx");

/** A canvas context that pairs every fillRect with the fillStyle it was drawn in. */
function recorder() {
  const fills = [];
  let style = null;
  return {
    fills,
    ctx: {
      set fillStyle(value) {
        style = value;
      },
      get fillStyle() {
        return style;
      },
      fillRect(x, y, w, h) {
        fills.push({ style, x, y, w, h });
      },
    },
  };
}

test("the numbers are the ones .cz-table and its rules are drawn with", () => {
  // The board: .cz-table-wrap, on its wall and the outline band, cut radius-lg.
  plastic.declares(".cz-table-wrap", "border: var(--cz-border-thick) solid var(--cz-outline)", "border-radius: var(--cz-radius-lg)", "background: var(--cz-surface)");
  assert.ok(
    plastic.declaration(".cz-table-wrap", "box-shadow").includes("0 var(--cz-depth-lift-sm) 0 var(--cz-surface-wall)"),
    "the board stands --cz-depth-lift-sm off what is behind it",
  );
  // The table sets the small text of the kit; the cells pad by --cz-space-3.
  assert.equal(cssPx(plastic.declaration(".cz-table", "font-size"), theme), tokens.font.sizeSm);
  plastic.declares(".cz-table__cell", "padding: var(--cz-space-3)", "vertical-align: middle");
  // The plain row stands one line of that small text tall, on the cell's padding.
  assert.equal(tableRowHeight(tokens), 2 * tokens.space["3"] + tokens.font.sizeSm * tokens.font.lineHeight);
  // The heads: 44px tall, muted at size-xs, on the 2px outline rule.
  plastic.declares(".cz-table__head", "height: 44px", "padding: 0 var(--cz-space-3)", "border-bottom: 2px solid var(--cz-outline)", "color: var(--cz-text-muted)", "font-size: var(--cz-font-size-xs)");
  assert.deepEqual([TABLE.headHeight, TABLE.headBorder], [44, 2]);
  // The sort button: 4px by 6px of padding, swung -6px over the head's own padding, its arrow 14px.
  plastic.declares(".cz-table__sort", "gap: 4px", "padding: 4px 6px", "margin-left: -6px", "border-radius: var(--cz-radius-sm)");
  plastic.declares(".cz-table__sort svg", "width: 14px", "transition: rotate var(--cz-motion-base) var(--cz-motion-ease-bounce)");
  plastic.declares(".cz-table__sort[data-dir=\"desc\"] svg", "rotate: 180deg");
  plastic.declares(".cz-table__sort[data-dir=\"none\"] svg", "display: none");
  plastic.declares(".cz-table__head.is-num .cz-table__sort", "margin-left: 0", "margin-right: -6px");
  assert.deepEqual([TABLE.sortGap, TABLE.sortPadY, TABLE.sortPadX, TABLE.sortMargin, TABLE.sortGlyph, TABLE.sortMarginNum], [4, 4, 6, -6, 14, 6]);
  // The rows: the 2px rule under each, on sunken at 80%.
  plastic.declares(".cz-table__row", "border-bottom: 2px solid color-mix(in srgb, var(--cz-surface-sunken) 80%, transparent)");
  plastic.declares(".cz-table__body .cz-table__row:last-child", "border-bottom: 0");
  assert.equal(TABLE.rowBorder, 2);
  // The data variant's cells: 52px tall, one line each.
  plastic.declares(".cz-table--data .cz-table__cell", "height: 52px", "padding-block: 6px", "white-space: nowrap");
  assert.equal(TABLE.dataCellHeight, 52);
  // A clickable row carries the kit's ring inside itself.
  plastic.declares(".cz-table--data .cz-table__row.is-clickable:focus-visible", "outline: 3px solid var(--cz-ring)", "outline-offset: -3px");
  assert.deepEqual([TABLE.focusOutline, TABLE.focusOffset], [3, 3]);
});

test("the words the rows paint themselves with are the rule's own, in plastic and under Liquid Glass", () => {
  assert.equal(TABLE_PAINT.rowHover, plastic.declaration(".cz-table__body .cz-table__row:hover", "background"));
  assert.equal(TABLE_PAINT.rowSelected, plastic.declaration(".cz-table__row[data-state=\"selected\"]", "background"));
  assert.equal(TABLE_PAINT.rowBorder, plastic.declaration(".cz-table__row", "border-bottom").replace("2px solid ", ""));
  assert.equal(TABLE_PAINT.sortHover, plastic.declaration(".cz-table__sort:hover", "background"));
  assert.equal(TABLE_PAINT.headBorder, plastic.declaration(".cz-table__head", "border-bottom").replace("2px solid ", ""));
  assert.equal(TABLE_PAINT.footer, plastic.declaration(".cz-table__footer", "background"));
  assert.ok(plastic.declaration(".cz-table__footer", "box-shadow").includes("inset 0 2px 0 var(--cz-outline)"), "the footer carries the rule's light line");
  // The data variant tints the cells, not the row, and over the cells' own face.
  assert.equal(TABLE_DATA_PAINT.cell, plastic.declaration(".cz-table--data .cz-table__cell", "background"));
  assert.equal(TABLE_DATA_PAINT.cellHover, plastic.declaration(".cz-table--data .cz-table__body .cz-table__row:hover .cz-table__cell", "background"));
  assert.equal(TABLE_DATA_PAINT.cellSelected, plastic.declaration(".cz-table--data .cz-table__row[data-state=\"selected\"] .cz-table__cell", "background"));
  assert.equal(TABLE_DATA_PAINT.cellBorder, plastic.declaration(".cz-table--data .cz-table__cell", "border-bottom").replace("2px solid ", ""));
  // Under Liquid Glass the head strip and its rule go clear, on a quarter of the outline.
  glass.declares(".cz-table__header", "background: transparent");
  glass.declares(".cz-table__head", "background: transparent", "border-bottom-color: color-mix(in srgb, var(--cz-outline) 25%, transparent)");
  assert.equal(TABLE_GLASS_PAINT.headBorder, glass.declaration(".cz-table__head", "border-bottom-color"));
  // The boards of the tables are the panels' clear glass.
  glass.declares(".cz-table-wrap", "border-width: 0");
  glass.declares(".cz-dt__board", "border-width: 0");
});

test("the sort cycles ascending, descending, off, and the arrow swings with it", () => {
  assert.deepEqual([cycleSort("none"), cycleSort("asc"), cycleSort("desc")], ["asc", "desc", "none"]);
  assert.deepEqual([sortGlyphTurn("asc"), sortGlyphTurn("desc"), sortGlyphTurn("none")], [0, 180, 0]);
});

test("the columns share the room, the fills equally and the fixed ones whole", () => {
  assert.deepEqual(columnWidths([{ width: 96 }, {}, { width: "fill" }], 400), [96, 152, 152]);
  assert.deepEqual(columnWidths([{}, {}, {}], 300), [100, 100, 100]);
  // A room too small for the fixed widths leaves the fills nothing, and never takes from the fixed ones.
  assert.deepEqual(columnWidths([{ width: 500 }, {}], 400), [500, 0]);
  assert.deepEqual(columnStarts(columnWidths([{}, {}, {}], 300)), [0, 100, 200]);
  // The rows sort numbers by their value and words by the collator, the wordless ones last.
  const rows = [
    { v: "10", n: "Luffa" },
    { v: "9", n: "Rice" },
    { v: "", n: "—" },
    { v: "108", n: "Corn" },
  ];
  assert.deepEqual(sortRows(rows, (row) => row.v, "asc").map((row) => row.v), ["9", "10", "108", ""]);
  assert.deepEqual(sortRows(rows, (row) => row.v, "desc").map((row) => row.v), ["108", "10", "9", ""]);
  assert.deepEqual(sortRows(rows, (row) => row.n, "asc").map((row) => row.n), ["—", "Corn", "Luffa", "Rice"], "the collator puts the dash ahead of the letters, as the 2D one's localeCompare does");
  // The mirror names a row by its cells, as the 2D <tr> is named by them.
  assert.equal(rowLabel(["Plot 1", "Rice", "Ripe", "120 coins"]), "Plot 1, Rice, Ripe, 120 coins");
  assert.equal(rowLabel(["", "", ""]), "");
});

test("a row's face paints the tint the rule gives and the 2px rule under it", () => {
  // Hovered: --cz-secondary at 22% over the board, the whole row, then the rule on sunken at 80% at the foot.
  const hover = recorder();
  paintTableRow(hover.ctx, 4, 100, 44, { tint: TABLE_PAINT.rowHover, border: TABLE_PAINT.rowBorder, ring: null }, theme);
  assert.deepEqual(hover.fills[0], { style: "rgba(233, 199, 126, 0.22)", x: 0, y: 0, w: 400, h: 176 }, JSON.stringify(hover.fills));
  assert.deepEqual(hover.fills[1], { style: "rgba(232, 215, 174, 0.8)", x: 0, y: 168, w: 400, h: 8 }, "the 2px rule at the foot of the row");
  // A row at rest paints only the rule under it; the last row paints nothing at all.
  const rest = recorder();
  paintTableRow(rest.ctx, 4, 100, 44, { tint: null, border: null, ring: null }, theme);
  assert.deepEqual(rest.fills, [], "a plain row at rest keeps the board's face");
  // The keyboard's ring runs 3px in, along all four edges, as the rule's -3px offset puts it.
  const ring = recorder();
  paintTableRow(ring.ctx, 4, 100, 44, { tint: null, border: null, ring: "var(--cz-ring)" }, theme);
  const bands = ring.fills.map((fill) => [fill.x, fill.y, fill.w, fill.h]);
  assert.deepEqual(bands, [
    [12, 12, 376, 12],
    [12, 152, 376, 12],
    [12, 24, 12, 128],
    [376, 24, 12, 128],
  ], JSON.stringify(bands));
});

test("the 3D table is the kit's parts: the rows a list in a window, the header at its top, the sort button a control", () => {
  // The 2D component this mirrors, as it is written.
  assert.ok(twoDee.includes('data-dir={direction}'), "the 2D sort button holds its direction in data-dir");
  assert.ok(twoDee.includes("<ArrowUpGlyph />"), "the 2D sort button carries the kit's arrow-up");
  // The rows are a SpatialList in a SpatialScroller from the first row, whatever the length.
  assert.ok(spatial.includes("<SpatialList"), "the rows are a SpatialList");
  assert.ok(spatial.includes("<SpatialScroller"), "the rows scroll in a window");
  assert.ok(spatial.includes("itemSize={rowLine}"), "every row stands one line of the rule tall");
  assert.ok(spatial.includes("scrolls ? SPATIAL_SCROLLBAR_PX : 0"), "the columns share what the scrollbar leaves");
  // The header sticks at the top of the scrolling body, where the 2D sticky header stands.
  assert.ok(spatial.includes("y: border + TABLE.headHeight"), "the window starts where the head strip ends");
  // The sort button is the control the 2D one is, with the kit's arrow and its own transition.
  assert.ok(spatial.includes('glyph="arrow-up"'), "the sort button carries the kit's arrow-up");
  assert.ok(spatial.includes("useSpatialTween(sortGlyphTurn(direction)"), "the arrow swings on the rule's rotate transition");
  assert.ok(spatial.includes("sortRows(rows,"), "the sort runs by the state module's collator");
  assert.ok(spatial.includes("cycleSort(current)"), "pressing a head cycles the sort");
  // A row that opens is a control of the mirror, named by its cells; one that opens nothing takes no place there.
  assert.ok(spatial.includes('role: "button"'), "a row that opens is a control");
  assert.ok(spatial.includes("rowLabel(row.cells.map(cellText))"), "the row is named by its cells");
  assert.ok(spatial.includes("onRowPress ?"), "the rows are controls only where the app opens them");
  // The table reads as one set under its name, as the 2D <table> reads under its aria-label.
  assert.ok(spatial.includes('useSpatialGroup(tableId, label, "grid")'), "the table reads as one set");
  // The face of a row is the painter's, with the words of the rule.
  assert.ok(spatial.includes("paintTableRow("), "the row's face is the painter's");
  assert.ok(spatial.includes("TABLE_GLASS_PAINT.headBorder"), "under glass the strip's rule takes a quarter of the outline");
  // No TanStack Table: the app gives plain columns and rows.
  assert.ok(!spatial.includes("tanstack"), "the Spatial table imports no TanStack Table");
  const imports = [...spatial.matchAll(/from "([^"]+)"/g)].map(([, specifier]) => specifier);
  assert.deepEqual(imports.filter((specifier) => specifier.startsWith("@") || specifier === "react" || specifier === "three"), ["react", "@react-three/fiber"], "nothing beyond react, three, fiber and the foundation");
});
