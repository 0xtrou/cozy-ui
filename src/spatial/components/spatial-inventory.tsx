// The kit's inventory with real depth (.cz-inventory in components.css, its Liquid Glass half in glass.css,
// drawn in 2D by src/components/ui/inventory.tsx on the shared pieces of game-core.tsx): the shared game board
// — the surface fading from top through 40% to the bottom, the light along its top edge, the block's wall and
// outline ring under it — over the grid of slots. Every tile of the grid is the 2D .cz-slot: the radial wash of
// its item's rarity over the sunken face (the rule's stripes on a locked tile), the well inside the
// rarity-tinted edge, the icon at 72% of the tile, the stack count over its stroke, the corner mark, the meter
// strip — hovered it rises 2px and swells to 1.04 on the rule's own fast bounce, chosen it stands on the reward
// edge with its 3px ring cast round it, and an epic or a legendary item's ring and halo are cast with it. Items
// move: dragging a tile past the 2D drag's own 6px picks its item up — the tile dims to 45% and shrinks to
// 0.94, a ghost of the tile follows the pointer at -6° and 1.12 over its cast contact shadow, the tile it hangs
// over takes the primary edge, its 4px ring and a swell to 1.06, and letting go moves the item (two stacks of
// one item merge up to maxStack), as applyMove lays it out; on the mirror the 2D Space picks an item up with
// Enter or Space, the arrows step the rows and another activation drops it. What moving makes of the bag is
// the app's: the bag hands the next slots and the change back through onItemsChange. The grid is a list
// (PLAYBOOK section 4): rows of tiles in a SpatialList in a SpatialScroller on the board, from the first row,
// whatever the length; the scrollbar stands at the window's inner edge, outside the rule's padding. Every
// number and colour is read once from the rule in inventory-state.ts. To assistive technology the board is a
// named group on its SpatialA11yMirror, each slot a button that says what it holds and whether it is pressed,
// and what the keyboard does is said as the 2D component says it.
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { RarityConfig } from "@/components/ui/game-core";
import { useOptionalCozySound } from "@/components/ui/sound";
import { cssColorText, cssInsetShadows, cssOuterShadows, cssPx, withVars, type CssRead } from "../css";
import { SpatialCast } from "../cast";
import { paintGradient } from "../gradient";
import { SpatialIcon } from "../icon";
import { SpatialImage } from "../image";
import {
  INVENTORY,
  INVENTORY_ANNOUNCE,
  INVENTORY_BOARD,
  INVENTORY_DRAG,
  INVENTORY_GLASS,
  INVENTORY_PADDING,
  INVENTORY_SLOT,
  INVENTORY_SLOT_GLASS,
  INVENTORY_SLOT_GLOW,
  applyMove,
  inventorySlotFlags,
  inventorySlotBox,
  layoutInventory,
  moveAllowed,
  slotAtContent,
  slotLabel,
  slotLocked,
  type InventoryChange,
} from "../inventory-state";
import { rarityColour, rarityLabel } from "../item-info-state";
import { useOptionalSpatialContext, useSpatialControl, useSpatialGroup } from "../input";
import { colorWithAlpha, type CozySpatialMaterial } from "../material";
import { drawRoundedRect, measureTextBlock, paintTextBlock } from "../paint";
import { paintInsetShadows } from "../shadows";
import { SPATIAL_PLANE_GAP, SpatialSurface, useSpatialFrame, type SpatialBox, type SpatialSurfaceHandlers, type SpatialSurfacePointerEvent } from "../surface";
import { SpatialMaterialContext, useCozySpatialTheme } from "../theme";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialList } from "../list";
import { SpatialScroller } from "../scroller";

/** The item a slot holds, as the 2D ItemSlot reads it off its GameItem. */
export type SpatialInventoryItem = {
  name: string;
  /** An icon that renders one <svg> (a lucide icon, a piece of the app's art), as the 2D GameIcon takes a node. */
  icon?: React.ReactNode;
  /** The icon as an image URL, as the 2D GameIcon takes a string (object-fit: contain in the tile). */
  iconImage?: string;
  quantity?: number;
  rarity?: string;
  /** Cooldown or durability 0–1, the strip at the bottom of the tile (.cz-slot__meter, filled in --cz-success). */
  meter?: number;
  /** The mark in the tile's top-left corner (.cz-slot__corner, e.g. "E" for equipped). */
  corner?: string;
  /** This item's slot is locked, as the 2D item.locked is. */
  locked?: boolean;
  /** Items with the same stackKey (or name) merge when their stacks meet, as the 2D stackKey is. */
  stackKey?: string;
  /** Largest stack for this item; it enables merging when stacks meet, as the 2D maxStack is. */
  maxStack?: number;
  /** Anything the app needs, handed back in the callbacks, as the 2D data is. */
  data?: unknown;
};

/** What a move, a merge or a sort of the bag is, as the 2D component reports it. */
export type SpatialInventoryChange = InventoryChange;

export type SpatialInventoryProps = {
  /** Stable id for SpatialA11yMirror: automatic when omitted. Every slot takes `${id}-slot-${index}`. */
  id?: string;
  /**
   * Slot contents in order; null is an empty slot (controlled). The bag keeps no state of its own beyond what
   * an uncontrolled one is given: what is in it is the app's, and every move hands the next slots back.
   */
  items?: (SpatialInventoryItem | null)[];
  /** The slots of an uncontrolled bag. Default: none — the bag starts empty and fills from `items`. */
  defaultItems?: (SpatialInventoryItem | null)[];
  /** Called with the next slots and the change that made them, after a move, a merge or a drop. */
  onItemsChange?: (items: (SpatialInventoryItem | null)[], change: SpatialInventoryChange) => void;
  /** Total slots, padded with empties. Default: items.length. */
  slots?: number;
  /** Slots from this index on are locked (bag upgrades). */
  lockedFrom?: number;
  /** Fixed column count; by default as many --slot columns as fill the width (auto-fill). */
  columns?: number;
  /** Tile size in px (--slot). Default 64, the rule's own. */
  slotSize?: number;
  /** The slot that wears .cz-slot[data-selected] (controlled). */
  selected?: number | null;
  defaultSelected?: number | null;
  /** Pressing a slot — pointer, touch, controller ray or the mirror — hands the slot and what it holds back. */
  onSelect?: (item: SpatialInventoryItem | null, index: number) => void;
  /**
   * Whether items move at all: a drag from a filled, unlocked tile picks the item up, and on the mirror an
   * activation picks it up (the 2D Space) instead of the click's plain select. Default true, as the 2D is.
   */
  movable?: boolean;
  /** Merge stacks of the same item when they meet. Default true, as the 2D stacking is. */
  stacking?: boolean;
  /** Return false to refuse a move (e.g. quest items), as the 2D canMove is. */
  canMove?: (from: number, to: number, items: (SpatialInventoryItem | null)[]) => boolean;
  /** What each rarity is called and what colour it is; the five defaults of game-core when not given. */
  rarities?: Record<string, RarityConfig>;
  /** An icon for the empty slots (one <svg>), at the rule's 54% of the tile. */
  placeholder?: React.ReactNode;
  /** Text when the bag holds no slot at all. Default "Nothing here", the 2D one's own. */
  emptyText?: string;
  /** The accessible name of the board. Default "Inventory". */
  label?: string;
  /**
   * Height of the grid's window, in design px, when the bag is given one shorter than its rows: the window
   * scrolls and the scrollbar stands at its inner edge. All the rows by default, as the 2D board grows.
   */
  height?: number;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Width of the board, in design px. Default: what the columns the tiles fill need, at --slot. */
  width?: number;
};

/** The rule's own outer shadows, resolved through `reads` (color-mix and all), as SpatialCast takes one. */
function castOf(words: string, reads: CssRead): string {
  const shadows = cssOuterShadows(words, reads);
  if (!shadows) throw new Error(`Cozy Spatial: "${words}" cannot be read as a shadow of a slot tile`);
  return shadows.map(({ x, y, blur, spread, color, alpha }) => `${x}px ${y}px ${blur}px ${spread}px ${colorWithAlpha(color, alpha)}`).join(", ");
}

/** The type and the weight a slot's count and corner mark are drawn at, from the numbers of their rules. */
function markStyle(tokens: ReturnType<typeof useCozySpatialTheme>["tokens"], size: number) {
  return { size, weight: tokens.font.weightRegular, lineHeight: 1 };
}

/**
 * What a slot's face paints itself with, from the rule's own words: the wash of the rarity over the sunken face
 * (the stripes on a locked tile), the well inside it — or, under Liquid Glass, the rim and inner light — and the
 * rarity-tinted edge, the reward's while the tile is chosen and the primary's while an item hangs over it. The
 * meter strip, the corner chip and the stack count stand on it where their rules put them. The tiles and the
 * ghost the drag carries paint the same face.
 */
function paintSlotFace(
  ctx: CanvasRenderingContext2D,
  k: number,
  side: number,
  radius: number,
  face: {
    reads: CssRead;
    glass: boolean;
    locked: boolean;
    selected: boolean;
    dropTarget: boolean;
    tokens: ReturnType<typeof useCozySpatialTheme>["tokens"];
    meter: number | null;
    corner?: string;
    qty: string | null;
  },
) {
  const { reads, glass, locked, selected, dropTarget, tokens, meter, corner, qty } = face;
  const look = glass ? INVENTORY_SLOT_GLASS : INVENTORY_SLOT;
  const inkOf = (words: string): string => {
    const ink = cssColorText(words, reads);
    if (!ink) throw new Error(`Cozy Spatial: "${words}" cannot be read as a colour of a slot tile`);
    return ink;
  };
  const wide = side * k;
  // The wash of the rule over the sunken face (or, on a locked tile, its stripes), clipped to the tile.
  ctx.save();
  drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
  ctx.clip();
  paintGradient(ctx, locked ? INVENTORY_SLOT.lockedBackground : look.background, reads, { x: 0, y: 0, w: wide, h: wide }, k);
  ctx.restore();
  if (!glass) {
    const well = cssInsetShadows(INVENTORY_SLOT.boxShadow, reads);
    if (!well) throw new Error(`Cozy Spatial: "${INVENTORY_SLOT.boxShadow}" cannot be read as the well of a slot tile`);
    ctx.save();
    drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
    ctx.clip();
    paintInsetShadows(ctx, well, { x: 0, y: 0, w: wide, h: wide }, k, radius);
    ctx.restore();
  } else {
    const rim = cssInsetShadows(look.boxShadow, reads);
    if (!rim) throw new Error(`Cozy Spatial: "${String(look.boxShadow)}" cannot be read as the rim of a slot tile`);
    ctx.save();
    drawRoundedRect(ctx, 0, 0, wide, wide, radius * k);
    ctx.clip();
    paintInsetShadows(ctx, rim, { x: 0, y: 0, w: wide, h: wide }, k, radius);
    ctx.restore();
  }
  // The rarity-tinted edge (--cz-border-thick), the reward's while the tile is chosen and the primary's while
  // an item hangs over it, as the cascade lays them. The 2D dashed border-style of a locked, grabbed or
  // drop-target tile is a DOM style, which a canvas stroke has no half of: the washes and rings carry them.
  const line = tokens.border.thick * k;
  ctx.lineWidth = line;
  ctx.strokeStyle = inkOf(dropTarget ? INVENTORY_DRAG.dropEdge : selected ? look.selectedBorder : look.border);
  drawRoundedRect(ctx, line / 2, line / 2, wide - line, wide - line, radius * k - line / 2);
  ctx.stroke();
  if (meter != null) {
    // .cz-slot__meter: the 4px strip inset 5px of the sides and 4px of the foot, filled to --meter.
    const trackX = INVENTORY.meterInsetX * k;
    const trackY = (side - INVENTORY.meterBottom - INVENTORY.meterHeight) * k;
    const trackW = (side - 2 * INVENTORY.meterInsetX) * k;
    drawRoundedRect(ctx, trackX, trackY, trackW, INVENTORY.meterHeight * k, (INVENTORY.meterHeight * k) / 2);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.meterTrack);
    ctx.fill();
    drawRoundedRect(ctx, trackX, trackY, trackW * meter, INVENTORY.meterHeight * k, (INVENTORY.meterHeight * k) / 2);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.meterFill);
    ctx.fill();
  }
  if (corner) {
    // .cz-slot__corner: the outline chip in the top-left corner, its mark in white.
    const style = markStyle(tokens, INVENTORY.cornerSize);
    const mark = measureTextBlock(corner, style, tokens.font.family);
    const chipW = Math.max(INVENTORY.cornerSide, mark.width + 2 * INVENTORY.cornerPadX) * k;
    drawRoundedRect(ctx, INVENTORY.cornerLeft * k, INVENTORY.cornerTop * k, chipW, INVENTORY.cornerSide * k, INVENTORY.cornerRadius * k);
    ctx.fillStyle = inkOf(INVENTORY_SLOT.cornerBackground);
    ctx.fill();
    paintTextBlock(
      ctx,
      mark,
      style,
      tokens.font.family,
      inkOf(INVENTORY_SLOT.cornerInk),
      { x: (INVENTORY.cornerLeft + chipW / k / 2) * k, y: (INVENTORY.cornerTop + INVENTORY.cornerSide / 2) * k },
      "center",
      k,
    );
  }
  if (qty) {
    // .cz-slot__qty: white over the rule's own stroke, paint-order: stroke, at right 4px bottom 2px — 9px up
    // while a meter strip stands under it (.cz-slot:has(.cz-slot__meter)).
    const bottom = meter != null ? INVENTORY.qtyBottomWithMeter : INVENTORY.qtyBottom;
    paintTextBlock(
      ctx,
      measureTextBlock(qty, markStyle(tokens, INVENTORY.qtySize), tokens.font.family),
      markStyle(tokens, INVENTORY.qtySize),
      tokens.font.family,
      inkOf(INVENTORY_SLOT.qtyInk),
      { x: (side - INVENTORY.qtyRight) * k, y: (side - bottom - INVENTORY.qtySize / 2) * k },
      "right",
      k,
      { stroke: { width: INVENTORY_SLOT.qtyStrokeWidth, color: INVENTORY_SLOT.qtyStrokeColour } },
    );
  }
}

/** One tile of the grid: the 2D .cz-slot — a button on the mirror — in its cell of the row. */
function InventoryTile({
  id,
  index,
  item,
  flags,
  label,
  box,
  reads,
  glass,
  tokens,
  movable,
  grabbed,
  pointerTarget,
  keyboardTarget,
  placeholder,
  onPress,
  onPressDown,
  onPressCancelled,
}: {
  id: string;
  index: number;
  item: SpatialInventoryItem | null;
  flags: ReturnType<typeof inventorySlotFlags>;
  /** What the slot says of itself, as the 2D aria-label is written. */
  label: string;
  box: SpatialBox;
  /** The theme's reader, with --rarity and --edge set to the item's own colour when it has one. */
  reads: CssRead;
  glass: boolean;
  tokens: ReturnType<typeof useCozySpatialTheme>["tokens"];
  movable: boolean;
  /** The keyboard has this tile picked up, or the pointer is dragging its item away (the 2D data-grabbed). */
  grabbed: boolean;
  /** The pointer's item hangs over this tile (the 2D data-drop-target of the tile under it). */
  pointerTarget: boolean;
  /** The keyboard is ready to drop its item here (the 2D drop-target of the tile the focus is on). */
  keyboardTarget: boolean;
  placeholder?: React.ReactNode;
  onPress: () => void;
  /** A press that may become a drag began here: which pointer pressed it, and where in the world it stands. */
  onPressDown: (index: number, pointerId: number | undefined, point: { x: number; y: number; z: number } | null) => void;
  /** The pointer that pressed this tile had its claim cancelled: the bag ends what it began, and the tile's press with it. */
  onPressCancelled: (pointerId: number) => void;
}) {
  const frame = useSpatialFrame();
  const { px } = useCozySpatialTheme();
  const spatial = useOptionalSpatialContext();
  const holdPress = spatial?.holdPress;
  const { state, pointerHandlers, dispatch } = useSpatialControl({
    id,
    label,
    // The 2D slot is a button that is pressed or not (aria-pressed on the chosen one).
    role: "toggle",
    checked: flags.selected,
    onPress,
  });
  if (!frame) return null;
  const side = box.width;
  const radius = glass ? tokens.radius.md + INVENTORY_SLOT_GLASS.radiusExtra : tokens.radius.md;
  const usable = !flags.empty && !flags.locked;
  // The tile an item hangs over — under the pointer's drag, or the keyboard's while the focus is on it.
  const dropTarget = pointerTarget || (keyboardTarget && state.focused);

  // The rule's hover and chosen rise: a filled, unlocked tile rises 2px and swells to 1.04 while it is used,
  // the chosen one stands 2px up; everything else keeps the tile in place (the 2D states write no filter).
  // A picked-up tile dims to 45% and shrinks to 0.94; one an item hangs over swells to 1.06 — neither lifts.
  const using = usable && !grabbed && !dropTarget && (state.phase === "pressed" || state.phase === "hovered");
  const lift = using ? INVENTORY.hoverLift : flags.selected ? INVENTORY.selectedLift : 0;
  const scale = grabbed ? INVENTORY_DRAG.grabbedScale : dropTarget ? INVENTORY_DRAG.dropScale : using ? INVENTORY.hoverScale : 1;

  // What the rule lays round the tile, beyond its face: the chosen ring of reward (and, under glass, the rim
  // and the float with it), the 4px ring of primary round the tile an item hangs over, or the ring and halo of
  // an epic or a legendary item — each later state taking the shadow's place, as the cascade does.
  const glow = !glass && !flags.selected && !dropTarget && (flags.rarity === "epic" || flags.rarity === "legendary");
  const cast = dropTarget
    ? castOf(INVENTORY_DRAG.dropRing, reads)
    : flags.selected
      ? castOf(glass ? INVENTORY_SLOT_GLASS.selectedRing : INVENTORY_SLOT.selectedRing, reads)
      : glow
        ? castOf(`${INVENTORY_SLOT_GLOW.ring}, ${INVENTORY_SLOT_GLOW.halo}`, reads)
        : null;

  const meter = item?.meter != null ? Math.max(0, Math.min(1, item.meter)) : null;
  const qty = item?.quantity != null && item.quantity > 1 ? `${item.quantity}` : null;
  const corner = flags.locked ? undefined : item?.corner;

  // The claim the press began with says nothing of an axis; an item is dragged along the window's own, so the
  // tile says so — the window then lets the drag keep the pointer, as it does for a slider's thumb — and holds
  // the pointer to this tile, wherever it goes, as the 2D slot's touch-action none holds a touch.
  const handlers: SpatialSurfaceHandlers = React.useMemo(
    () => ({
      ...pointerHandlers,
      onPointerDown: (event: SpatialSurfacePointerEvent) => {
        pointerHandlers.onPointerDown(event);
        const pointerId = event.pointerId;
        if (movable && usable && pointerId !== undefined) {
          event.target?.setPointerCapture?.(pointerId);
          holdPress?.(
            pointerId,
            () => {
              onPressCancelled(pointerId);
              dispatch({ type: "pointerCancel" });
            },
            "y",
          );
          onPressDown(index, pointerId, event.point ?? null);
        }
      },
      onLostPointerCapture: (event: SpatialSurfacePointerEvent) => {
        // The pointer was taken back mid-press: what the drag began ends, and the press with it. A click's own
        // capture lets go of itself after the release — nothing to cancel, and the hover stays.
        if (event.pointerId !== undefined && onPressCancelled(event.pointerId)) dispatch({ type: "pointerCancel" });
      },
    }),
    [pointerHandlers, movable, usable, holdPress, onPressCancelled, dispatch, onPressDown, index],
  );

  return (
    <group position={frame.place(box)}>
      {cast && (
        // The ring (and the rim and float with it, under glass) the rule's box-shadow lays round the tile.
        <SpatialCast size={[side * px(1), side * px(1)]} radius={radius} shadow={cast} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />
      )}
      <SpatialSurface
        size={[side * px(1), side * px(1)]}
        finish="none"
        relief={lift > 0 ? "raised" : "flat"}
        depth={lift > 0 ? lift : undefined}
        radius={radius}
        border={0}
        band={0}
        animate={false}
        feedback={{ brightness: 1, saturate: 1, scaleX: scale, scaleY: scale, lift: null }}
        opacity={grabbed ? INVENTORY_DRAG.grabbedAlpha : undefined}
        handlers={handlers}
        focus={state.focused}
        name={id}
        userData={{ spatialLabel: label }}
        paint={(ctx, k) =>
          paintSlotFace(ctx, k, side, radius, {
            reads,
            glass,
            locked: flags.locked,
            selected: flags.selected,
            dropTarget,
            tokens,
            meter,
            corner,
            qty,
          })
        }
      >
        {flags.empty ? (
          // .cz-slot__placeholder: the app's own icon at 54% of the tile.
          placeholder != null && <SpatialIcon icon={placeholder} size={side * INVENTORY.placeholderFill} />
        ) : (
          !flags.locked &&
          (item?.iconImage != null ? (
            <SpatialImage src={item.iconImage} fit="contain" size={{ width: side * INVENTORY.iconFill, height: side * INVENTORY.iconFill }} />
          ) : (
            item?.icon != null && <SpatialIcon icon={item.icon} size={side * INVENTORY.iconFill} />
          ))
        )}
      </SpatialSurface>
    </group>
  );
}

/**
 * 3D Cozy inventory, the .cz-inventory of the kit with real depth: the shared game board over the grid of
 * .cz-slot tiles, laid out as the 2D grid lays its columns — fixed, or as many --slot tiles as fill the width —
 * as rows of a list in a window on the board, from the first row, whatever the length. A tile is chosen in the
 * ring of --cz-reward, rises and swells under the pointer, carries its item's icon, rarity tint, stack count,
 * corner mark and meter, and a locked tile keeps the rule's stripes. Its item moves: drag a tile onto another
 * to swap the two (stacks of one item merge), or pick one up on the mirror and drop it with a second
 * activation; the bag hands the next slots and the change back through onItemsChange. Under Liquid Glass the
 * board is the glass board the rule makes of it, and the tiles lie over the clear fill at
 * calc(--cz-radius-md + 4px).
 */
function SpatialInventory({
  id,
  items,
  defaultItems,
  onItemsChange,
  slots,
  lockedFrom,
  columns,
  slotSize = INVENTORY.slot,
  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  movable = true,
  stacking = true,
  canMove,
  rarities,
  placeholder,
  emptyText = "Nothing here",
  label,
  height,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width,
}: SpatialInventoryProps) {
  const groupId = id ?? `spatial-inventory-${React.useId()}`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const inherited = material ?? parentMaterial;
  const { tokens, px, colors, read } = useCozySpatialTheme(material);
  const unit = px(1);
  const measureBase = useSpatialMeasure();
  const spatial = useOptionalSpatialContext();
  const sfx = useOptionalCozySound();
  const glass = colors.isGlass;
  const name = label ?? "Inventory";

  // The board is the grid's name for a screen reader, as the 2D one labels its role="group".
  useSpatialGroup(groupId, name, "group");

  // What is in the bag: the slots given — or, uncontrolled, what the bag was given to start with and what its
  // moves have made of it since — padded with empties, as the 2D component lays them out.
  const [inner, setInner] = React.useState<(SpatialInventoryItem | null)[]>(() => defaultItems ?? []);
  const source = items ?? inner;
  const total = Math.max(slots ?? 0, source.length);
  const padded = React.useMemo(
    () => Array.from({ length: total }, (_, i) => source[i] ?? null),
    [source, total],
  );
  const [innerSelected, setInnerSelected] = React.useState<number | null>(defaultSelected);
  const selected = selectedProp !== undefined ? selectedProp : innerSelected;
  const select = (index: number) => {
    if (selectedProp === undefined) setInnerSelected(index);
    onSelect?.(padded[index] ?? null, index);
  };
  const commit = (next: (SpatialInventoryItem | null)[], change: InventoryChange) => {
    if (items === undefined) setInner(next);
    onItemsChange?.(next, change);
  };

  // What moving an item makes of the bag: the 2D doMove's gate and applyMove, with the drop's own cue.
  const doMove = (from: number, to: number): boolean => {
    if (!moveAllowed(source, from, to, lockedFrom ?? null)) return false;
    if (canMove && !canMove(from, to, source)) return false;
    const [next, change] = applyMove(source, from, to, stacking);
    sfx?.play("drop");
    commit(next, change);
    return true;
  };

  // The lengths of the rule, read through the theme: what cannot be read is an error that names it, never a guess.
  const padding = cssPx(INVENTORY_PADDING, read);
  if (padding === null) throw new Error(`Cozy Spatial: "${INVENTORY_PADDING}" cannot be read as the padding of the inventory`);

  // The board's width: what the columns the tiles fill need, when none is given — six --slot tiles and their
  // gaps, the bag the 2D demos are given. A fixed column count never overflows a given width: the tiles shrink
  // alike (minmax(0, var(--slot))), as the 2D grid does.
  const boardWidth = width ?? (columns != null ? columns * slotSize + (columns - 1) * INVENTORY.gridGap : 6 * slotSize + 5 * INVENTORY.gridGap);
  const layout = React.useMemo(
    () =>
      layoutInventory(
        boardWidth,
        { padding, gridGap: INVENTORY.gridGap, slot: slotSize },
        { slots: total, columns: columns ?? null, emptyText: total === 0 ? emptyText : null },
        height ?? null,
        (text) => measureBase(text, "small"),
      ),
    [boardWidth, padding, slotSize, total, columns, emptyText, height, measureBase],
  );
  const boardHeight = layout.height;
  const size: [number, number] = [px(boardWidth), px(boardHeight)];

  // What the tiles read their rarity through: each tile sets --rarity to its own item's colour — where the 2D
  // rarityStyle() sets it, and where there is none it is left unset for the rules' own fallbacks — and --edge,
  // which the rule itself reads off --rarity (outline-soft where there is none).
  const readsOf = (item: SpatialInventoryItem | null): CssRead => {
    const colour = rarityColour(item?.rarity, rarities);
    return withVars(read, {
      ...(colour ? { "--rarity": colour } : {}),
      "--edge": colour ?? "var(--cz-outline-soft)",
    });
  };

  // The board's own paint in plastic: the surface fading from top to bottom, and the light along its top edge
  // (the first entry of the rule's box-shadow). The drop is the wall the raised block stands on; the rule's
  // blurred contact shadow is the shadow the scene's directional light casts for real. Under glass the surface
  // paints the glass board the rule makes of it.
  const paintBoard = React.useCallback(
    (ctx: CanvasRenderingContext2D, k: number) => {
      if (glass) return;
      const line = tokens.border.thick * k;
      const face = { x: line, y: line, w: boardWidth * k - 2 * line, h: boardHeight * k - 2 * line };
      paintGradient(ctx, INVENTORY_BOARD.background, read, face, k);
      const light = cssInsetShadows(INVENTORY_BOARD.boxShadow, read);
      if (!light) throw new Error(`Cozy Spatial: "${INVENTORY_BOARD.boxShadow}" cannot be read as the light of the inventory board`);
      paintInsetShadows(ctx, light, face, k, tokens.radius.lg - tokens.border.thick);
    },
    [glass, read, boardWidth, boardHeight, tokens.radius.lg, tokens.border.thick],
  );

  // ---- moving items: what the pointer holds, and what the keyboard has picked up

  const boardRef = React.useRef<THREE.Group>(null);
  const scrollRef = React.useRef(0);
  /** The pointer's press that may become a drag: the tile it pressed, and where it pressed, in the grid's content. */
  const pressRef = React.useRef<{ index: number; pointerId: number; x: number; y: number } | null>(null);
  /** The drag under way: whose item, where the pointer stands in the grid's content, and the tile it hangs over. */
  const dragRef = React.useRef<{ from: number; pointerId: number; x: number; y: number; over: number | null } | null>(null);
  const [drag, setDrag] = React.useState<{ from: number; pointerId: number; x: number; y: number; over: number | null } | null>(null);
  /** The keyboard's pick-up (the 2D grabbed), and the press the pointer's release is about to make again. */
  const grabbedRef = React.useRef<number | null>(null);
  const [grabbed, setGrabbed] = React.useState<number | null>(null);
  const pointerPressRef = React.useRef<number | null>(null);
  const suppressRef = React.useRef(false);
  const hit = React.useMemo(() => new THREE.Vector3(), []);

  // What the frame the handlers run on read: no closure goes stale.
  const live = React.useRef({ boardWidth, boardHeight, window: layout.window, cell: layout.cell, columns: layout.columns, total, movable });
  live.current = { boardWidth, boardHeight, window: layout.window, cell: layout.cell, columns: layout.columns, total, movable };
  const actions = React.useRef({ doMove, select, sfx, announce: spatial?.announce });
  actions.current = { doMove, select, sfx, announce: spatial?.announce };

  /** A point of the world in the grid's content, in design px: x to the right, y down the rows as they stand. */
  const pointOf = React.useCallback(
    (point: { x: number; y: number; z: number } | null | undefined) => {
      const root = boardRef.current;
      if (!root || !point) return null;
      hit.set(point.x, point.y, point.z);
      root.updateWorldMatrix(true, false);
      root.worldToLocal(hit);
      const now = live.current;
      const x = hit.x / unit + now.boardWidth / 2 - now.window.x;
      const y = now.boardHeight / 2 - hit.y / unit - now.window.y;
      return { x, y: y + scrollRef.current };
    },
    [unit, hit],
  );

  const endDrag = () => {
    dragRef.current = null;
    setDrag(null);
    if (typeof document !== "undefined") document.body.style.cursor = "";
  };

  /** The drag's pointer let go over the grid: the move runs (a merge when two stacks of one item meet), and the
     tile it landed on is chosen, as the 2D release is. Over nothing, the item stays where it was. */
  const dropDrag = () => {
    const held = dragRef.current;
    endDrag();
    if (!held) return;
    if (held.over != null) {
      actions.current.doMove(held.from, held.over);
      actions.current.select(held.over);
    }
  };

  /** The pointer's press was cancelled (its capture was taken back): the drag ends where it stands. Says
     whether anything of this pointer was under way — a click's own capture letting go cancels nothing. */
  const cancelDragFor = (pointerId: number): boolean => {
    let cancelled = false;
    const held = dragRef.current;
    if (held && held.pointerId === pointerId) {
      endDrag();
      cancelled = true;
    }
    if (pressRef.current?.pointerId === pointerId) {
      pressRef.current = null;
      cancelled = true;
    }
    return cancelled;
  };

  // What a pointer does from the moment a tile takes it down: past the 2D drag's own 6px the item is picked up
  // (its own cue, and the cursor of a grid that is dragging), until then it hangs over what it reaches, and the
  // release moves it or gives it back.
  React.useEffect(() => {
    if (!spatial?.subscribePointer) return;
    return spatial.subscribePointer((report) => {
      if (report.type === "move") {
        const held = pressRef.current;
        const drag = dragRef.current;
        if (!report.point || !held || report.pointerId !== held.pointerId) return;
        const at = pointOf(report.point);
        if (!at) return;
        const now = live.current;
        if (!drag) {
          if (now.movable && Math.hypot(at.x - held.x, at.y - held.y) >= INVENTORY_DRAG.slop) {
            const next = {
              from: held.index,
              pointerId: held.pointerId,
              x: at.x,
              y: at.y,
              over: slotAtContent(at.x, at.y, now.cell, INVENTORY.gridGap, now.columns, now.total),
            };
            dragRef.current = next;
            setDrag(next);
            actions.current.sfx?.play("drag");
            if (typeof document !== "undefined") document.body.style.cursor = "grabbing";
          }
          return;
        }
        if (report.pointerId === drag.pointerId) {
          const next = { ...drag, x: at.x, y: at.y, over: slotAtContent(at.x, at.y, now.cell, INVENTORY.gridGap, now.columns, now.total) };
          dragRef.current = next;
          setDrag(next);
        }
        return;
      }
      if (report.type === "up") {
        if (dragRef.current?.pointerId === report.pointerId) {
          dropDrag();
          // The captured tile hears the release after the drop has run: its press is not a click.
          suppressRef.current = true;
        }
        if (pressRef.current?.pointerId === report.pointerId) pressRef.current = null;
        return;
      }
      if (report.type === "cancel") cancelDragFor(report.pointerId);
    });
    // The reads run on the frame they happen: pointOf turns the world point, the rest reads what the refs hold.
  }, [spatial, pointOf]);

  /** What a press on a tile is, pointer or keyboard, as the 2D click and Space are: the pointer's press picks
     nothing up — it has already had its drag and its drop, or it selects. The keyboard's activation picks a
     filled, unlocked item up, drops it on another tile, and gives up on the one it came from. */
  const press = (index: number) => {
    if (suppressRef.current) {
      suppressRef.current = false;
      pointerPressRef.current = null;
      return;
    }
    const fromPointer = pointerPressRef.current === index;
    pointerPressRef.current = null;
    const up = grabbedRef.current;
    if (up != null && !fromPointer) {
      const ok = doMove(up, index);
      actions.current.announce?.(ok ? INVENTORY_ANNOUNCE.dropped(index) : INVENTORY_ANNOUNCE.cannotDrop);
      grabbedRef.current = null;
      setGrabbed(null);
      select(index);
      return;
    }
    const item = padded[index] ?? null;
    const locked = slotLocked(index, lockedFrom ?? null) || item?.locked === true;
    if (movable && !fromPointer && item && !locked) {
      grabbedRef.current = index;
      setGrabbed(index);
      sfx?.play("drag");
      actions.current.announce?.(INVENTORY_ANNOUNCE.pickedUp(item.name));
      return;
    }
    select(index);
  };

  /** A press that may become a drag began on a tile: where the pointer stands, before anything has moved. */
  const pressDown = React.useCallback(
    (index: number, pointerId: number | undefined, point: { x: number; y: number; z: number } | null) => {
      pointerPressRef.current = index;
      if (pointerId === undefined) return;
      const at = pointOf(point);
      if (at) pressRef.current = { index, pointerId, x: at.x, y: at.y };
    },
    [pointOf],
  );
  const pressCancelled = React.useCallback((pointerId: number) => cancelDragFor(pointerId), []);

  // The rows of the grid, as a list in a window on the board (PLAYBOOK section 4): the last row ends the
  // content, the rows before it keep a grid gap to the next.
  const rows = React.useMemo(() => Array.from({ length: layout.rows }, (_, row) => row), [layout.rows]);

  // The ghost of the tile the drag carries: the tile's own face, turned -6° and swollen to 1.12, floating over
  // the board at the pointer and casting the shadow its rule lays under it. The 2D ghost is position: fixed at
  // the pointer; the distance it floats at is the kit's own off-the-face depth — a rendering distance the rule
  // has no metre of, as a floating layer's distance is.
  const ghostRef = React.useRef<THREE.Group>(null);
  const dragItem = drag ? padded[drag.from] ?? null : null;
  const ghostReads = readsOf(dragItem);
  const ghostRadius = glass ? tokens.radius.md + INVENTORY_SLOT_GLASS.radiusExtra : tokens.radius.md;
  const ghostCast = glass ? INVENTORY_SLOT_GLASS.boxShadow : INVENTORY_DRAG.ghostShadow;
  const onScrollChange = React.useCallback((value: number) => {
    scrollRef.current = value;
  }, []);
  useFrame(() => {
    const ghost = ghostRef.current;
    if (!ghost) return;
    const held = dragRef.current;
    if (!held) {
      ghost.visible = false;
      return;
    }
    const now = live.current;
    ghost.visible = true;
    ghost.position.set(
      (-now.boardWidth / 2 + now.window.x + held.x) * unit,
      (now.boardHeight / 2 - now.window.y - (held.y - scrollRef.current)) * unit,
      tokens.depth.lift * unit,
    );
  });

  return (
    <SpatialMaterialContext.Provider value={inherited}>
      <group ref={boardRef} position={position} rotation={rotation} scale={scale} name={groupId} userData={{ spatialLabel: name }}>
        {glass && <SpatialCast size={size} radius={tokens.radius.lg} shadow={INVENTORY_GLASS.boxShadow} />}
        <SpatialSurface
          size={size}
          tone="surface"
          finish="plain"
          relief={glass ? "flat" : "raised"}
          depth={glass ? undefined : tokens.depth.lift}
          wall={colors.surfaceWall}
          band={glass ? 0 : tokens.border.thick}
          border={glass ? 0 : tokens.border.thick}
          radius={tokens.radius.lg}
          fillAlpha={glass ? tokens.glass.board : undefined}
          animate={false}
          paint={paintBoard}
        >
          {layout.empty ? (
            // .cz-inventory__empty: a row of its own, the rule's --cz-space-4 of padding round a muted line.
            <SpatialText variant="small" tone="muted" align="center" box={layout.empty}>
              {emptyText}
            </SpatialText>
          ) : (
            <SpatialScroller box={layout.window} material={material} onScrollChange={onScrollChange}>
              <SpatialList
                items={rows}
                itemSize={(row) => (row === layout.rows - 1 ? layout.cell : layout.cell + INVENTORY.gridGap)}
                keyOf={(row) => row}
              >
                {(row, _index, rowBox) => (
                  <>
                    {Array.from({ length: Math.min(layout.columns, total - row * layout.columns) }, (_, column) => {
                      const index = row * layout.columns + column;
                      const item = padded[index] ?? null;
                      const flags = inventorySlotFlags(index, item, lockedFrom ?? null, selected);
                      const place = inventorySlotBox(index, layout.columns, layout.cell, INVENTORY.gridGap);
                      return (
                        <InventoryTile
                          key={index}
                          id={`${groupId}-slot-${index}`}
                          index={index}
                          item={item}
                          flags={flags}
                          label={slotLabel(index, item, flags.locked, rarityLabel(item?.rarity, rarities))}
                          box={{ x: rowBox.x + place.x, y: rowBox.y, width: place.width, height: place.height }}
                          reads={readsOf(item)}
                          glass={glass}
                          tokens={tokens}
                          movable={movable}
                          grabbed={grabbed === index || drag?.from === index}
                          pointerTarget={drag != null && drag.over === index && drag.from !== index}
                          keyboardTarget={grabbed != null && grabbed !== index}
                          placeholder={placeholder}
                          onPress={() => press(index)}
                          onPressDown={pressDown}
                          onPressCancelled={pressCancelled}
                        />
                      );
                    })}
                  </>
                )}
              </SpatialList>
            </SpatialScroller>
          )}
        </SpatialSurface>
        {drag && dragItem && (
          // .cz-inventory__ghost: the tile that follows the pointer, over everything the grid holds.
          <group ref={ghostRef} name={`${groupId}-ghost`} userData={{ spatialHit: true }}>
            <group rotation={[0, 0, (-INVENTORY_DRAG.rotate * Math.PI) / 180]} scale={INVENTORY_DRAG.scale}>
              <SpatialCast size={[layout.cell * unit, layout.cell * unit]} radius={ghostRadius} shadow={castOf(ghostCast, ghostReads)} position={[0, 0, -SPATIAL_PLANE_GAP / 2]} />
              <SpatialSurface
                size={[layout.cell * unit, layout.cell * unit]}
                finish="none"
                relief="flat"
                radius={ghostRadius}
                border={0}
                band={0}
                animate={false}
                paint={(ctx, k) =>
                  paintSlotFace(ctx, k, layout.cell, ghostRadius, {
                    reads: ghostReads,
                    glass,
                    locked: false,
                    selected: false,
                    dropTarget: false,
                    tokens,
                    meter: null,
                    qty: dragItem.quantity != null && dragItem.quantity > 1 ? `${dragItem.quantity}` : null,
                  })
                }
              >
                {dragItem.iconImage != null ? (
                  <SpatialImage src={dragItem.iconImage} fit="contain" size={{ width: layout.cell * INVENTORY.iconFill, height: layout.cell * INVENTORY.iconFill }} />
                ) : (
                  dragItem.icon != null && <SpatialIcon icon={dragItem.icon} size={layout.cell * INVENTORY.iconFill} />
                )}
              </SpatialSurface>
            </group>
          </group>
        )}
      </group>
    </SpatialMaterialContext.Provider>
  );
}

export { SpatialInventory };
