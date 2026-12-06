# Build game UI

Cozy UI ships ready-made game screens: inventory, item details, character sheet, collection book, collectible cards, a world map and a minimap. They hold no game rules. You pass plain data, they draw it and tell you what the player did, so they fit any game state: React state, a store, a server or an ECS.

## What is in the kit

| Component | What it does | Wire it with |
|---|---|---|
| [Inventory](https://0xtrou.github.io/cozy-ui/docs/components/inventory/) | Bag, chest or hotbar: drag and drop with mouse, touch and keyboard, stacking and merging, locked slots, tabs, search and sort. | `items``onItemsChange(next``change)` |
| [Item Info](https://0xtrou.github.io/cozy-ui/docs/components/item-info/) | Item details and tooltips: rarity, stats, compare against what is equipped (+/- in colour), action buttons. | `item``compareTo``actions` |
| [Character Info](https://0xtrou.github.io/cozy-ui/docs/components/character-info/) | Character sheet: portrait, level and XP, health and energy bars, attributes with bonuses, status chips, equipment slots. | `character``onEquipmentSelect` |
| [Gallery](https://0xtrou.github.io/cozy-ui/docs/components/gallery/) | Collection book for items, creatures or friends: silhouettes until found, progress, filters, a big view with next and previous. | `entries``onOpenChange` |
| [Item Card](https://0xtrou.github.io/cozy-ui/docs/components/item-card/) | Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip. CardHand fans a hand; CardGrid is a binder. | `card``onSelect``owned` |
| [Game Map and MiniMap](https://0xtrou.github.io/cozy-ui/docs/components/game-map/) | World map like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows. | `markers``regions``player``onMarkerSelect` |

Two full screens show them together: the [Character Screen](https://0xtrou.github.io/cozy-ui/blocks/character-screen/) (sheet, bag, item details, equip and sell, collection) and the [Village HUD](https://0xtrou.github.io/cozy-ui/blocks/village-hud/) (resources, harvest button, level-up cards, minimap that opens the map).

## Install

With npm, everything is in one package:

Terminal:

```bash
npm install @0xtrou/cozy-ui
```

main.tsx:

```tsx
import "@0xtrou/cozy-ui/styles.css"
import { Inventory, ItemCard, GameMap, MiniMap } from "@0xtrou/cozy-ui"
```

Or copy the source into your project with the shadcn CLI and change anything:

Terminal:

```bash
npx shadcn@latest add @cozy/cozy-theme @cozy/inventory @cozy/item-info @cozy/character-info @cozy/gallery @cozy/item-card @cozy/game-map
```

## Data in, events out

Every game component takes plain objects and calls you back. Keep the real state where your game keeps it and hand the components a view of it. Each item, card, entry and marker has a `data` field typed by you, so your own object comes back in every event.

Backpack.tsx:

```tsx
import { Inventory, ItemInfo, type GameItem, type InventorySlots } from "@0xtrou/cozy-ui"

// Your game state: a store, a server snapshot or ECS components.
const bag: InventorySlots = useGame((s) => s.bag)
const [selected, setSelected] = useState<number | null>(null)

<Inventory
  items={bag}
  slots={24}
  lockedFrom={18}                         // bag upgrades unlock the rest
  onItemsChange={(next, change) => {
    // change: { type: "move" | "merge" | "sort", from, to }
    game.send({ type: "bag/update", next, change })
  }}
  selected={selected}
  onSelect={(_, index) => setSelected(index)}
  onActivate={(item) => game.send({ type: "use", id: item.id })}   // double-click or Enter
/>
{selected != null && bag[selected] && <ItemInfo item={bag[selected]!} compareTo={equippedHat} />}
```

## Cards from your items

A card is one object. Art can be a React node (SVG, sprite, canvas) or an image URL; elements and rarities are your own sets.

Deck.tsx:

```tsx
import { ItemCard, CardHand, type CardData } from "@0xtrou/cozy-ui"

const toCard = (c: MyCard): CardData<MyCard> => ({
  id: c.id, name: c.name, art: c.imageUrl, rarity: c.rarity, element: c.element,
  stat: { label: "HP", value: c.hp }, type: c.typeLine,
  abilities: c.moves.map((m) => ({ name: m.name, cost: m.cost, value: m.damage, text: m.text })),
  footer: { number: `${c.no}/120`, set: "Village Set" }, data: c,
})

<CardHand cards={hand.map(toCard)} selectedId={picked} onSelect={(card) => play(card.data!)} />
<ItemCard card={toCard(reward)} size="lg" flipOnClick />
```

## Map and minimap from one world

Use your game's own coordinates. Both components take the same object, so the minimap and the full map never disagree. Mark a region `discovered: false` to keep it under clouds until the player gets there.

WorldMap.tsx:

```tsx
import { GameMap, MiniMap, useRegionChange } from "@0xtrou/cozy-ui"

const world = {
  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",
  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },
  markers: places.map((p) => ({ id: p.id, x: p.x, y: p.y, label: p.name, kind: p.kind, tracked: p.quest })),
  regions, player: { x: me.x, y: me.y, heading: me.facing }, waypoint,
}

useRegionChange(world.regions, world.player, (r) => r && toast(`Entering ${r.name}`))

<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search scale={{ perUnit: 0.5, unit: "m" }}
  onWaypointChange={setWaypoint}
  markerActions={(m) => <Button onClick={() => travel(m.id)}>Travel</Button>} />
```

## Rarities, elements and look

- Rarity colours come from the palette (`--cz-rarity-common` … `--cz-rarity-legendary`). Pass `rarities` to use your own names and colours.
- Card elements come from `DEFAULT_ELEMENTS`; pass `elements` with your own set.
- Every `render*` prop (renderCard, renderDetail, renderArt, renderMarker, renderDetails…) swaps one part and keeps the rest.
- All five [palettes](https://0xtrou.github.io/cozy-ui/docs/palettes/) and the [glass material](https://0xtrou.github.io/cozy-ui/docs/materials/) apply to the game components too.

## Input and accessibility

- Mouse, touch and keyboard everywhere: drag items or press Space to pick up and arrow keys to move; arrow keys and +/− on the map; Enter on cards.
- Changes are announced to screen readers, and every control has a name.
- Tilt, foil, map glide and other motion turn off for people who ask for reduced motion.

## Game engines

For web games (React, Phaser or PixiJS with a React overlay, Three.js) use the components directly over your canvas. For Unity, the same tokens and class names map to UI Toolkit: see the [Unity guide](https://0xtrou.github.io/cozy-ui/docs/unity/).

Docs: https://0xtrou.github.io/cozy-ui/docs/game-ui/
