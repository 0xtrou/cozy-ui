// The arithmetic of the kit's inventory (.cz-inventory in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/inventory.tsx on the shared pieces of game-core.tsx): the board is the
// shared game board's rule (the one `.cz-inventory, .cz-character, .cz-gallery` says together), and every tile
// of the grid is the 2D .cz-slot — the same rule the character sheet's equipment tiles are — with the item's
// icon, its rarity tint, its stack count, corner mark and meter. The grid of slots is laid out here as rows of
// a fixed or auto-filled column count, the way grid-template-columns writes it; the slots' labels, the states
// one slot stands in, and the 2D grid's whole keyboard map are here too. The words the rules paint the board
// and its tiles with are kept once as strings and read through the theme by the component — nothing is retyped
// by hand; where another state module holds the same rule's words (character-state.ts keeps the shared board's
// and the slot's), the tests hold both against the stylesheet. Dependency-free: pnpm test.
import { autoFill, type LayoutBox } from "./layout";

/** --cz-space-4, the padding of .cz-inventory: the room the board keeps round its grid. */
export const INVENTORY_PADDING = "var(--cz-space-4)" as const;

/** The lengths and numbers of .cz-inventory and .cz-slot, each the rule's own word or figure. */
export const INVENTORY = {
  /** .cz-slot { --slot: 64px } — the tile's own default, what the 2D Inventory's slotSize falls back on. */
  slot: 64,
  /** .cz-inventory__grid gap: 8px, between the tiles both ways. */
  gridGap: 8,
  /** .cz-slot__icon: the icon fills 72% of the tile (the same share the character sheet's tiles keep). */
  iconFill: 0.72,
  /** .cz-slot__placeholder: an empty slot's own icon stands at 54% of the tile, dimmed to 30%. */
  placeholderFill: 0.54,
  /** .cz-slot__lock: the 2D lock is 38% of the tile. The kit has no glyph of it; a locked tile keeps the stripes and its muted ink. */
  lockFill: 0.38,
  /** .cz-slot:not([data-empty]):not([data-locked]):hover — translate: 0 -2px; scale: 1.04. */
  hoverLift: 2,
  hoverScale: 1.04,
  /** .cz-slot[data-selected] — translate: 0 -2px (the rule's own rise, beside its ring). */
  selectedLift: 2,
  /** .cz-slot__qty: right 4px bottom 2px, font-size 14px on a line of 1 — and bottom 9px while a meter strip stands under it. */
  qtyRight: 4,
  qtyBottom: 2,
  qtyBottomWithMeter: 9,
  qtySize: 14,
  /** .cz-slot__corner: left 3px top 3px, 16px tall and at least as wide, 4px of side padding, on the 6px radius, its mark at 11px. */
  cornerLeft: 3,
  cornerTop: 3,
  cornerSide: 16,
  cornerPadX: 4,
  cornerRadius: 6,
  cornerSize: 11,
  /** .cz-slot__meter: left 5px right 5px bottom 4px, 4px tall. */
  meterInsetX: 5,
  meterBottom: 4,
  meterHeight: 4,
} as const;

/**
 * The shared game board, `.cz-inventory, .cz-character, .cz-gallery`, as its rule paints it in plastic: the
 * surface fading from top through 40% to the bottom, the 3px light along the top edge, and the drop — the
 * block's own wall, the outline ring grown round it, and the contact shadow the scene's directional light casts
 * for real (the rule's blur is the one shadow a raised block does not paint). The same words character-state.ts
 * keeps for the sheet; the tests hold both against the rule.
 */
export const INVENTORY_BOARD = {
  background: "linear-gradient(180deg, var(--cz-surface-top) 0%, var(--cz-surface) 40%, var(--cz-surface-bottom) 100%)",
  boxShadow:
    "inset 0 3px 0 color-mix(in srgb, var(--cz-surface-top) 80%, transparent), 0 var(--cz-depth-lift) 0 var(--cz-surface-wall), 0 var(--cz-depth-lift) 0 var(--cz-border-thick) var(--cz-outline), 0 calc(var(--cz-depth-lift) + 10px) 16px -6px var(--cz-contact)",
} as const;

/** The shared game board under Liquid Glass (glass.css): the sheen over the surface at --cz-glass-board, rim and soft drops. */
export const INVENTORY_GLASS = {
  background: "var(--cz-glass-sheen), color-mix(in srgb, var(--cz-surface) var(--cz-glass-board), transparent)",
  boxShadow: "var(--cz-glass-rim), 0 18px 36px -16px rgb(0 0 0 / 0.3), 0 2px 6px rgb(0 0 0 / 0.06)",
} as const;

/**
 * .cz-slot, as its rule writes it in plastic: the rarity-tinted edge, the radial wash of the rarity over the
 * sunken face, the well inside it; the reward edge and its 3px ring while the slot is chosen; the meter strip
 * of outline at 25% over the success that fills it; the corner chip in the outline, its mark in white; the
 * stack count in white over the rule's own stroke; the locked tile of stripes at 8%, its pieces in the muted
 * ink pulled to 70%. The same words character-state.ts keeps for the sheet's equipment tiles; the tests hold
 * both against the rule.
 */
export const INVENTORY_SLOT = {
  border: "color-mix(in srgb, var(--edge) 80%, var(--cz-outline))",
  background: "radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 22%, transparent), transparent 70%), var(--cz-surface-sunken)",
  boxShadow: "var(--cz-shadow-well)",
  /** .cz-slot[data-selected]: the reward edge and its 3px ring at 55%. */
  selectedBorder: "var(--cz-reward)",
  selectedRing: "0 0 0 3px color-mix(in srgb, var(--cz-reward) 55%, transparent)",
  /** .cz-slot__meter: the track of outline at 25%, filled to --meter in --cz-success. */
  meterTrack: "color-mix(in srgb, var(--cz-outline) 25%, transparent)",
  meterFill: "var(--cz-success)",
  /** .cz-slot__corner: the outline chip, its mark in white. */
  cornerBackground: "var(--cz-outline)",
  cornerInk: "#fff",
  /** .cz-slot__qty: white over a 3px stroke of the kit's own #2a1c12 (paint-order: stroke). */
  qtyInk: "#fff",
  qtyStrokeWidth: 3,
  qtyStrokeColour: "#2a1c12",
  /** .cz-slot[data-locked]: the dashed tile of stripes at 8%, its pieces in the muted ink pulled to 70%. */
  lockedBackground: "repeating-linear-gradient(-45deg, transparent 0 6px, color-mix(in srgb, var(--cz-outline) 8%, transparent) 6px 12px), var(--cz-surface-sunken)",
  lockedInk: "color-mix(in srgb, var(--cz-text-muted) 70%, transparent)",
} as const;

/**
 * .cz-slot[data-rarity="epic"], .cz-slot[data-rarity="legendary"]: the well again, and over it a 3px ring of
 * the rarity at 30% and a 14px halo of it at 45%.
 */
export const INVENTORY_SLOT_GLOW = {
  ring: "0 0 0 3px color-mix(in srgb, var(--rarity) 30%, transparent)",
  halo: "0 0 14px color-mix(in srgb, var(--rarity) 45%, transparent)",
} as const;

/** .cz-slot under Liquid Glass (glass.css): the rarity pulled to white over the clear fill, rim and inner light. */
export const INVENTORY_SLOT_GLASS = {
  border: "color-mix(in srgb, var(--rarity, rgb(255 255 255)) 55%, transparent)",
  background: "radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--rarity, transparent) 26%, transparent), transparent 70%), var(--cz-glass-fill)",
  boxShadow: "var(--cz-glass-rim), inset 0 2px 6px rgb(0 0 0 / 0.08)",
  /** glass.css: border-radius calc(var(--cz-radius-md) + 4px). */
  radiusExtra: 4,
  /** .cz-slot[data-selected]: the reward edge, the rim, the 3px ring of reward at 55%, and the float under the chosen tile. */
  selectedBorder: "var(--cz-reward)",
  selectedRing: "var(--cz-glass-rim), 0 0 0 3px color-mix(in srgb, var(--cz-reward) 55%, transparent), var(--cz-glass-float)",
} as const;

/**
 * What moving an item lays on the tiles, as the moving rules write it: the tile picked up by the keyboard dims
 * to 45% and shrinks to 0.94 (.cz-slot[data-grabbed], its dashed border-style a DOM style the canvas keeps no
 * half of), the tile an item hangs over takes the primary edge, its 4px ring at 35% and a swell to 1.06
 * (.cz-slot[data-drop-target]), and the ghost that follows the pointer turns -6° and swells to 1.12 over the
 * contact shadow it casts (.cz-inventory__ghost, whose translate -50% -50% and position: fixed are the 2D page's
 * own way to put it under the pointer). Under Liquid Glass glass.css says nothing of any of them, and the base
 * rules stand.
 */
export const INVENTORY_DRAG = {
  /** The 2D component's own drag begins past 6px of movement (its Math.hypot check). */
  slop: 6,
  /** .cz-slot[data-grabbed]. */
  grabbedAlpha: 0.45,
  grabbedScale: 0.94,
  /** .cz-slot[data-drop-target]. */
  dropEdge: "var(--cz-primary)",
  dropRing: "0 0 0 4px color-mix(in srgb, var(--cz-primary) 35%, transparent)",
  dropScale: 1.06,
  /** .cz-inventory__ghost: the turn and the swell, and the shadow it casts (the well inside it is the tile's own). */
  rotate: -6,
  scale: 1.12,
  ghostShadow: "var(--cz-shadow-well), 0 12px 18px -6px var(--cz-contact)",
} as const;

/** What the bag says as its keyboard move runs, as the 2D component writes it. */
export const INVENTORY_ANNOUNCE = {
  pickedUp: (name: string) => `Picked up ${name}. Use the arrow keys, then Space to drop or Escape to cancel.`,
  dropped: (index: number) => `Dropped in slot ${index + 1}.`,
  cannotDrop: "Cannot drop there.",
  moveCancelled: "Move cancelled.",
} as const;

/* ------------------------------------------------------------------ the grid */

/** The lengths the layout lays the board out with, in design px. */
export type InventoryMetrics = {
  /** --cz-space-4 of padding round the grid. */
  padding: number;
  /** The 8px gap of .cz-inventory__grid. */
  gridGap: number;
  /** --slot, the tile's side. */
  slot: number;
};

/** What the board lays out: how many slots there are, the fixed column count, and the empty message when the bag holds nothing. */
export type InventorySpec = {
  /** Total slots, the items padded with empties, as the 2D slots prop is. */
  slots: number;
  /** The fixed column count; null fills the width with as many --slot columns as fit (auto-fill). */
  columns: number | null;
  /** The empty message, when the bag holds no slot at all to lay a tile in. */
  emptyText: string | null;
};

/** The grid of slots, laid out as .cz-inventory__grid lays it: columns of tiles, 8px apart, from the left. */
export type InventoryLayout = {
  /** How tall the board stands: the 2D board grows with its content, and so does this one. */
  height: number;
  /** The window the rows of tiles stand in, inside the rule's padding; the scrollbar stands along its inner edge. */
  window: LayoutBox;
  /** How many columns the grid lays, fixed or auto-filled. */
  columns: number;
  /** The side of one tile: --slot, or what a fixed column count shrinks it to on a narrow board. */
  cell: number;
  /** How far the grid reaches across the window: the columns and their gaps (justify-content: start keeps the rest). */
  gridWidth: number;
  /** How many rows the slots make. */
  rows: number;
  /** What the rows take when all are shown: the rows and their gaps. */
  rowsHeight: number;
  /** The empty message in the box `.cz-inventory__empty` stands in, when there is no slot at all. */
  empty: LayoutBox | null;
};

/** Measures one line the way the component will draw it, in design px. */
export type InventoryMeasure = (text: string) => { width: number; height: number };

/** How many columns of `--slot` tiles, 8px apart, fill `inner` px: repeat(auto-fill, var(--slot)), and never none. */
export function inventoryColumns(inner: number, slot: number, gap: number): number {
  return autoFill(inner, slot, gap);
}

/**
 * The side of one tile under a fixed column count: `grid-template-columns: repeat(var(--cols), minmax(0, var(--slot)))`
 * keeps a column at --slot and shrinks every column alike on a narrow board, so the grid never overflows it.
 */
export function inventoryCell(inner: number, columns: number, slot: number, gap: number): number {
  return Math.max(0, Math.min(slot, (inner - gap * (columns - 1)) / columns));
}

/** The row and the column a slot of the grid stands in, from its index, as a grid fills row by row. */
export function inventoryRowOf(index: number, columns: number): number {
  return columns > 0 ? Math.floor(index / columns) : 0;
}

export function inventoryColumnOf(index: number, columns: number): number {
  return columns > 0 ? index % columns : 0;
}

/** How many rows `total` slots make. */
export function inventoryRows(total: number, columns: number): number {
  return columns > 0 ? Math.ceil(Math.max(0, total) / columns) : 0;
}

/** Where the slot `index` stands in its row, from the row's own top-left corner, y down like a canvas. */
export function inventorySlotBox(index: number, columns: number, cell: number, gap: number): LayoutBox {
  return {
    x: inventoryColumnOf(index, columns) * (cell + gap),
    y: 0,
    width: cell,
    height: cell,
  };
}

/**
 * Lays a board of `width` design px out at kit sizes: the window of tiles inside the rule's padding, the
 * columns fixed or auto-filled, and — when the bag holds no slot at all — the empty message in the box
 * `.cz-inventory__empty` stands in (a row of its own, the rule's --cz-space-4 of padding round it).
 * `windowHeight` is the height the window is given: what all the rows take by default.
 */
export function layoutInventory(width: number, m: InventoryMetrics, spec: InventorySpec, windowHeight: number | null, measure: InventoryMeasure): InventoryLayout {
  const inner = Math.max(0, width - 2 * m.padding);
  const columns = spec.columns != null ? Math.max(1, spec.columns) : inventoryColumns(inner, m.slot, m.gridGap);
  const cell = spec.columns != null ? inventoryCell(inner, columns, m.slot, m.gridGap) : m.slot;
  const gridWidth = columns * cell + (columns - 1) * m.gridGap;
  const rows = inventoryRows(spec.slots, columns);
  const rowsHeight = rows > 0 ? rows * cell + (rows - 1) * m.gridGap : 0;
  const empty = spec.emptyText != null ? measure(spec.emptyText) : null;
  const window: LayoutBox = {
    x: m.padding,
    y: m.padding,
    width: inner,
    height: empty ? empty.height + 2 * m.padding : (windowHeight ?? rowsHeight),
  };
  return {
    height: 2 * m.padding + window.height,
    window,
    columns,
    cell,
    gridWidth,
    rows,
    rowsHeight,
    empty: empty ? { x: m.padding, y: m.padding, width: inner, height: empty.height + 2 * m.padding } : null,
  };
}

/* ------------------------------------------------------------------ states and keys */

/** What of a GameItem the tile and its label read: enough of game-core's shape to say what the slot holds. */
export type InventorySlotItem = {
  name?: string;
  quantity?: number;
  rarity?: string;
  /** Cooldown or durability 0–1, the strip at the bottom of the tile (.cz-slot__meter). */
  meter?: number;
  /** The mark in the tile's top-left corner (.cz-slot__corner), e.g. "E". */
  corner?: string;
  /** This item's slot is locked, as the 2D item.locked is. */
  locked?: boolean;
  /** Items with the same stackKey (or name) merge when their stacks meet, as the 2D stackKey is. */
  stackKey?: string;
  /** Largest stack for this item; it enables merging when stacks meet, as the 2D maxStack is. */
  maxStack?: number;
};

/** The states one tile stands in, as the 2D ItemSlot marks them on its button. */
export type InventorySlotFlags = {
  /** data-empty: the slot holds nothing. */
  empty: boolean;
  /** data-locked: the slot cannot hold items yet (bag upgrade). */
  locked: boolean;
  /** data-selected: the slot is the chosen one. */
  selected: boolean;
  /** The rarity the tile takes --rarity from, when its item has one. */
  rarity?: string;
};

/**
 * The states of the slot `index`: locked from `lockedFrom` on (and when its own item is locked, as the 2D
 * ItemSlot reads item.locked too), chosen when `selected` names it, empty when nothing is in it.
 */
export function inventorySlotFlags(index: number, item: InventorySlotItem | null | undefined, lockedFrom: number | null, selected: number | null): InventorySlotFlags {
  const locked = (lockedFrom != null && index >= lockedFrom) || item?.locked === true;
  return {
    empty: !item,
    locked,
    selected: selected === index,
    rarity: item?.rarity,
  };
}

/**
 * What the 2D slot says of itself, as its aria-label is written: "Slot 3, empty", "Slot 3, locked", or
 * "Slot 3: Rice seeds, 24, Common" — the name, the count past one, and the rarity's own name.
 */
export function slotLabel(index: number, item: InventorySlotItem | null | undefined, locked: boolean, rarityLabelText?: string): string {
  const slot = `Slot ${index + 1}`;
  if (locked) return `${slot}, locked`;
  if (!item) return `${slot}, empty`;
  const count = item.quantity != null && item.quantity > 1 ? `, ${item.quantity}` : "";
  const rarity = rarityLabelText ? `, ${rarityLabelText}` : "";
  return `${slot}: ${item.name ?? ""}${count}${rarity}`;
}

/** The keys the 2D grid answers, as its onKeyDown map is. */
export type InventoryFocusKey = "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown" | "Home" | "End";

/**
 * The slot the 2D grid moves the focus to, as its onKeyDown map is: an arrow a tile or a row of them
 * (--columns up, +columns down), Home and End the first and the last, all clamped into the slots there are.
 * The Spatial mirror steps the rows of the grid as a list's rows; this is the whole map, held here against
 * the 2D component, for whoever wires the rest of it.
 */
export function inventoryFocusStep(index: number, key: InventoryFocusKey, columns: number, total: number): number {
  const at = Math.min(Math.max(0, total - 1), Math.max(0, index));
  // Home and End the 2D map answers before its arrows: the first and the last slot there is.
  if (key === "Home") return 0;
  if (key === "End") return Math.max(0, total - 1);
  const map: Record<"ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown", number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
  return Math.min(Math.max(0, total - 1), Math.max(0, at + map[key]));
}

/* ------------------------------------------------------------------ moving items */

/** What the 2D component's keyOf is: items with the same stackKey (or, without one, the same name) merge. */
export function stackKeyOf(item: { stackKey?: string; name: string }): string {
  return item.stackKey ?? item.name;
}

/** What a move, a merge or a sort of the bag is, as the 2D component reports it. */
export type InventoryChange =
  | { type: "move"; from: number; to: number }
  | { type: "merge"; from: number; to: number; moved: number }
  | { type: "sort"; sortId: string };

/** Whether the slot `index` is locked by the bag's own lockedFrom, as the 2D isLocked(i) is. */
export function slotLocked(index: number, lockedFrom: number | null): boolean {
  return lockedFrom != null && index >= lockedFrom;
}

/**
 * Whether a move may run at all, as the 2D doMove's own gate is: not onto itself, not out of or into a locked
 * slot, not from an empty one. What the app's own canMove says of the pair is the caller's to ask.
 */
export function moveAllowed<T>(items: readonly (T | null)[], from: number, to: number, lockedFrom: number | null): boolean {
  if (from === to || slotLocked(to, lockedFrom) || slotLocked(from, lockedFrom) || !items[from]) return false;
  return true;
}

/**
 * What moving one item onto another makes of the bag, as the 2D component's applyMove is: two stacks of the
 * same item (the same stackKey, or name) merge up to the stack's maxStack — as much as the landing stack has
 * room for, the rest staying where it was — and anything else swaps the two slots. `stacking` off, or a
 * landing stack that is full or single, is a swap.
 */
export function applyMove<T extends InventorySlotItem & { name: string }>(items: readonly (T | null)[], from: number, to: number, stacking: boolean): [(T | null)[], InventoryChange] {
  const next = items.slice();
  const a = next[from], b = next[to];
  if (stacking && a && b && stackKeyOf(a) === stackKeyOf(b) && (b.maxStack ?? 1) > 1) {
    const room = (b.maxStack ?? 1) - (b.quantity ?? 1);
    if (room > 0) {
      const moved = Math.min(room, a.quantity ?? 1);
      next[to] = { ...b, quantity: (b.quantity ?? 1) + moved };
      const left = (a.quantity ?? 1) - moved;
      next[from] = left > 0 ? { ...a, quantity: left } : null;
      return [next, { type: "merge", from, to, moved }];
    }
  }
  next[from] = b ?? null;
  next[to] = a ?? null;
  return [next, { type: "move", from, to }];
}

/**
 * What sorting the bag makes of it, as the 2D component's sortBy is: the filled slots the bag is not locking
 * are sorted by `compare` and laid back into the unlocked slots in order, empty ones last; every locked slot
 * keeps whatever it holds.
 */
export function applySort<T extends InventorySlotItem & { name: string }>(items: readonly (T | null)[], lockedFrom: number | null, compare: (a: T, b: T) => number): (T | null)[] {
  const unlocked = items.filter((_, i) => !slotLocked(i, lockedFrom));
  const filled = unlocked.filter(Boolean) as T[];
  filled.sort(compare);
  return items.map((it, i) => (slotLocked(i, lockedFrom) ? it : filled[i] ?? null));
}

/**
 * The slot a point of the grid's content stands in, as the 2D slotAt is: the tile whose own box holds the
 * point — a point in the gap between two tiles, past the last row or off the grid holds nothing, and null
 * says so. `cell` is the tile's side, `gap` the grid gap, `columns` the column count and `total` the slots.
 */
export function slotAtContent(x: number, y: number, cell: number, gap: number, columns: number, total: number): number | null {
  if (x < 0 || y < 0 || !(cell > 0) || !(columns > 0)) return null;
  const column = Math.floor(x / (cell + gap));
  const row = Math.floor(y / (cell + gap));
  if (x - column * (cell + gap) >= cell || y - row * (cell + gap) >= cell) return null;
  const index = row * columns + column;
  return index >= 0 && index < total ? index : null;
}
