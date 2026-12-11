import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-inventory",
  title: "Spatial Inventory",
  file: "spatial-inventory",
  section: "Game kit",
  order: 40,
  short: "3D Cozy inventory: the shared game board over a grid of .cz-slot tiles — items with icon, rarity tint, count, corner and meter; empty, locked and chosen slots; rows that scroll.",
  card: {
    what: "The kit's bag in depth: the shared game board over the grid of .cz-slot tiles, chosen in the ring of --cz-reward.",
    props: "items, slots, lockedFrom, columns, slotSize, selected, onSelect",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy inventory, the `.cz-inventory` of the kit with real depth: the shared game board — the surface fading from top through 40% to the bottom inside its 3px outline, the 3px light along its top edge, the block standing on its own wall and outline ring — over the grid of slots. Every tile is the `.cz-slot` of game-core: the radial wash of its item's rarity over the sunken face (the rule's stripes at 8% on a locked tile, its pieces in the muted ink pulled to 70%), the well of `--cz-shadow-well` inside the rarity-tinted edge, the icon at 72% of the tile, the stack count in white over the rule's own stroke, the corner chip, the meter strip filled in `--cz-success`. A filled, unlocked tile rises 2px and swells to 1.04 under the pointer on the rule's own fast bounce; the chosen one stands 2px up on the reward edge, its 3px ring of `--cz-reward` at 55% cast round it — and an epic or a legendary item's ring and halo of rarity are cast with it. The grid lays its columns as the 2D grid does — fixed, or as many `--slot` tiles as fill the width — and is a list: rows of tiles in a `SpatialList` in a `SpatialScroller` on the board, from the first row, whatever the length. Under Liquid Glass the board is the glass board the rule makes of it, and the tiles lie over the clear fill at `calc(--cz-radius-md + 4px)`.",
  examples: [
    {
      id: "spatial-inventory-demo",
      description:
        "The bag of the 2D demo: the five rarities, the counts, the corner marks, the meter strips, the locked tail and the chosen slot. Switch to the Cellar for a bag longer than its window — the rows scroll under the scrollbar at the window's edge — and to Empty for the bag that holds no slot at all. Press a tile to choose it; step the rows with the arrows on the mirror.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialInventory } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}>
    <SpatialInventory
      items={bag}
      columns={6}
      lockedFrom={18}
      selected={picked}
      onSelect={(item, index) => pick(item, index)}
    />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "items", type: "(SpatialInventoryItem | null)[]", default: "[]", description: "Slot contents in order; null is an empty slot. The bag itself keeps no state: what is in it is the app's, as the 2D controlled form is. An item carries name, icon (one <svg>) or iconImage (a URL, contain in the tile), quantity, rarity, meter (0–1), corner and locked." },
    { name: "slots", type: "number", default: "items.length", description: "Total slots, padded with empties — the 24 of a bag upgrade, whatever is in it so far." },
    { name: "lockedFrom", type: "number", default: "", description: "Slots from this index on are locked: the rule's stripes and its muted ink, and no icon. An item with locked of its own locks its slot too, as the 2D item.locked does." },
    { name: "columns", type: "number", default: "auto-fill", description: "Fixed column count; the tiles shrink alike on a narrow board instead of overflowing it (minmax(0, var(--slot))), as the 2D grid does. Without it, as many --slot columns as fill the width." },
    { name: "slotSize", type: "number", default: "64", description: "Tile size in px (--slot) — the rule's own default." },
    { name: "selected, defaultSelected, onSelect", type: "number | null, number | null, (item, index) => void", default: "uncontrolled", description: "The slot that wears .cz-slot[data-selected], and what pressing a tile — pointer, touch, controller ray or the mirror — hands back: the slot and what it holds, null when it holds nothing." },
    { name: "rarities", type: "Record<string, RarityConfig>", default: "game-core's five", description: "What each rarity is called and what colour it is; --rarity and --edge are set to it per tile, and the wash, the edge and the glow read their rules through them." },
    { name: "placeholder", type: "React.ReactNode", default: "", description: "An icon for the empty slots (one <svg>), at the rule's 54% of the tile. The 2D one dims it to 30% — a share of opacity the kit's 3D pieces do not carry yet." },
    { name: "emptyText", type: "string", default: '"Nothing here"', description: "The muted line .cz-inventory__empty stands in, when the bag holds no slot at all." },
    { name: "height", type: "number", default: "all the rows", description: "Height of the grid's window in design px, when the bag is given one shorter than its rows: the rows scroll and the scrollbar stands at the window's inner edge, outside the rule's padding." },
    { name: "label", type: "string", default: '"Inventory"', description: "The accessible name of the board, as the 2D role=\"group\" is named." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic: tiles that rise on their walls and the chosen ring cast round them. Liquid Glass: the glass board the rule makes of it, the tiles over the clear fill at calc(--cz-radius-md + 4px), the chosen tile wearing the rim, the ring and the float." },
    { name: "position, rotation, scale", type: "[x, y, z], [x, y, z], number", default: "[0, 0, 0]", description: "Where the board stands, turned and sized. It is as wide as its columns need and as tall as its rows — or the height its window is given." },
    { name: "width", type: "number", default: "six --slot columns", description: "Width of the board in design px; the columns fill what it gives them." },
  ],
  notes: [
    "The grid is a list (PLAYBOOK section 4): a SpatialList of rows of tiles in a SpatialScroller on the board, from the first row, whatever the length — a bag of two hundred slots costs what its window shows. The window is the grid's own, inside the rule's --cz-space-4 of padding, and the scrollbar stands at the window's inner edge, outside the padding. By default the window is as tall as the rows and never scrolls, as the 2D board grows with its content; the `height` prop is the bag given a shorter window.",
    "To assistive technology the board is a named group (the 2D role=\"group\" under its label), each tile a button that says what the 2D aria-label says — \"Slot 3: Rice seeds, 24, Common\", \"Slot 18, locked\", \"Slot 5, empty\" — and whether it is pressed (aria-pressed on the chosen one). The arrows step the rows of the grid as a list's rows, wrapping at the ends; the window shows the row the focus comes to.",
    "The 2D grid moves the focus a tile at a time — an arrow left or right, --columns up, +columns down, Home and End the first and the last, all clamped, and Enter uses the item. The mirror carries the row stepping; the whole per-tile map is `inventoryFocusStep` in inventory-state.ts, held there against the 2D component, and Enter (and the double click) has no counterpart yet: pressing a tile on the mirror selects it, as a click does in 2D.",
    "Not carried yet, said plainly: the drag and drop of the 2D bag — pointer pick-up, the keyboard's Space pick-up and drop, stacks merging up to maxStack, the ghost that follows the pointer at -6°, and the \"cz-item-drag\" events another component can catch; the head (title, the used/capacity chip, headerEnd) and the tools row (the category tabs, the search box, the sort buttons — the 2D tabs are the kit's own tab list and come with it); the ItemTooltip of compact item info that opens beside a slot on hover and focus (it comes with the item card's tooltip piece); `onActivate` (Enter, double click), `canMove`, `movable`, `stacking`, `categories`, `search`, `sorts`, `formatValue`, `headerEnd`, `title` and `showCapacity`; the sounds the 2D bag plays on drag and drop (the press and release of a tile sound, as every control of the kit does); `canDrag`'s touch-action. The locked tile's dashed border-style is a DOM border, which a canvas stroke has no half of: the stripes carry the tile.",
    "Not carried yet, too: the lock's own <svg> of the 2D ItemSlot (the kit has no glyph of it; a locked tile keeps the stripes and its muted ink); the 30% dim of an empty slot's placeholder icon; the 2D glow's spill past a tile is carried whole here by casting it (SpatialCast) round the tile instead of clipping it at the tile's canvas; `hideSingleQuantity` (the count shows from two up, as the 2D default does); `font-variant-numeric: tabular-nums` on the count (a canvas cannot set it); the 2D board's `max-width` shrinking with a narrow container; the help paragraph and the live region the 2D bag renders for its drag-and-drop keys, which have nothing to say while the bag cannot move items yet.",
    "The glass rules read their numbers where the document keeps them: `--cz-glass-rim`, `--cz-glass-float` and `--cz-glass-fill` are defined on `[data-material=\"glass\"]` (glass.css), and the reader asks the document for what neither the palette nor the tokens hold. On a page whose document does not carry the attribute, Liquid Glass cannot be read and a glass tile names the rule it could not read in an error — the character sheet's tiles do the same, and what cannot be read is never guessed. The site's own Liquid Glass switch sets `data-material=\"glass\"` on `<html>`, and there every word reads.",
  ],
};
