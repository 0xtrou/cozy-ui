import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";
import { REGISTRY_NAMESPACE } from "../content";

const kit: [slug: string, name: string, what: string, wire: string][] = [
  ["inventory", "Inventory", "Bag, chest or hotbar: drag and drop with mouse, touch and keyboard, stacking and merging, locked slots, tabs, search and sort.", "items, onItemsChange(next, change)"],
  ["item-info", "Item Info", "Item details and tooltips: rarity, stats, compare against what is equipped (+/- in colour), action buttons.", "item, compareTo, actions"],
  ["character-info", "Character Info", "Character sheet: portrait, level and XP, health and energy bars, attributes with bonuses, status chips, equipment slots.", "character, onEquipmentSelect"],
  ["gallery", "Gallery", "Collection book for items, creatures or friends: silhouettes until found, progress, filters, a big view with next and previous.", "entries, onOpenChange"],
  ["item-card", "Item Card", "Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip. CardHand fans a hand; CardGrid is a binder.", "card, onSelect, owned"],
  ["game-map", "Game Map and MiniMap", "World map like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows.", "markers, regions, player, onMarkerSelect"],
];

export function GameUi() {
  return (
    <article>
      <h1 className="doc-h1">Build game UI</h1>
      <p className="doc-lead">
        Cozy UI ships ready-made game screens: inventory, item details, character sheet, collection book, collectible cards,
        a world map and a minimap. They hold no game rules. You pass plain data, they draw it and tell you what the player
        did, so they fit any game state: React state, a store, a server or an ECS.
      </p>

      <h2 className="doc-h2" id="kit">What is in the kit</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Component</th><th>What it does</th><th>Wire it with</th></tr></thead>
          <tbody>
            {kit.map(([slug, name, what, wire]) => (
              <tr key={slug}><td><Link to={`/docs/components/${slug}`}>{name}</Link></td><td>{what}</td><td><span className="flex flex-wrap gap-1">{wire.split(", ").map((w) => <code key={w} className="doc-inline whitespace-nowrap">{w}</code>)}</span></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="doc-p mt-4">
        Two full screens show them together: the <Link to="/blocks/character-screen">Character Screen</Link> (sheet, bag, item details,
        equip and sell, collection) and the <Link to="/blocks/village-hud">Village HUD</Link> (resources, harvest button, level-up cards,
        minimap that opens the map).
      </p>

      <h2 className="doc-h2" id="install">Install</h2>
      <p className="doc-p">With npm, everything is in one package:</p>
      <CodeBlock title="Terminal" code={`npm install @0xtrou/cozy-ui`} />
      <CodeBlock title="main.tsx" code={`import "@0xtrou/cozy-ui/styles.css"\nimport { Inventory, ItemCard, GameMap, MiniMap } from "@0xtrou/cozy-ui"`} />
      <p className="doc-p mt-4">Or copy the source into your project with the shadcn CLI and change anything:</p>
      <CodeBlock title="Terminal" code={`npx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/inventory ${REGISTRY_NAMESPACE}/item-info ${REGISTRY_NAMESPACE}/character-info ${REGISTRY_NAMESPACE}/gallery ${REGISTRY_NAMESPACE}/item-card ${REGISTRY_NAMESPACE}/game-map`} />

      <h2 className="doc-h2" id="data">Data in, events out</h2>
      <p className="doc-p">
        Every game component takes plain objects and calls you back. Keep the real state where your game keeps it and
        hand the components a view of it. Each item, card, entry and marker has a <code className="doc-inline">data</code> field
        typed by you, so your own object comes back in every event.
      </p>
      <CodeBlock title="Backpack.tsx" code={`import { Inventory, ItemInfo, type GameItem, type InventorySlots } from "@0xtrou/cozy-ui"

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
{selected != null && bag[selected] && <ItemInfo item={bag[selected]!} compareTo={equippedHat} />}`} />

      <h2 className="doc-h2" id="cards">Cards from your items</h2>
      <p className="doc-p">A card is one object. Art can be a React node (SVG, sprite, canvas) or an image URL; elements and rarities are your own sets.</p>
      <CodeBlock title="Deck.tsx" code={`import { ItemCard, CardHand, type CardData } from "@0xtrou/cozy-ui"

const toCard = (c: MyCard): CardData<MyCard> => ({
  id: c.id, name: c.name, art: c.imageUrl, rarity: c.rarity, element: c.element,
  stat: { label: "HP", value: c.hp }, type: c.typeLine,
  abilities: c.moves.map((m) => ({ name: m.name, cost: m.cost, value: m.damage, text: m.text })),
  footer: { number: \`\${c.no}/120\`, set: "Village Set" }, data: c,
})

<CardHand cards={hand.map(toCard)} selectedId={picked} onSelect={(card) => play(card.data!)} />
<ItemCard card={toCard(reward)} size="lg" flipOnClick />`} />

      <h2 className="doc-h2" id="map">Map and minimap from one world</h2>
      <p className="doc-p">
        Use your game's own coordinates. Both components take the same object, so the minimap and the full map never disagree.
        Mark a region <code className="doc-inline">discovered: false</code> to keep it under clouds until the player gets there.
      </p>
      <CodeBlock title="WorldMap.tsx" code={`import { GameMap, MiniMap, useRegionChange } from "@0xtrou/cozy-ui"

const world = {
  mapWidth: 1200, mapHeight: 800, background: "/maps/village.png",
  kinds: { shop: { label: "Shops", icon: <CoinIcon />, color: "#7FC4E0" } },
  markers: places.map((p) => ({ id: p.id, x: p.x, y: p.y, label: p.name, kind: p.kind, tracked: p.quest })),
  regions, player: { x: me.x, y: me.y, heading: me.facing }, waypoint,
}

useRegionChange(world.regions, world.player, (r) => r && toast(\`Entering \${r.name}\`))

<MiniMap {...world} onOpen={() => setMapOpen(true)} />
<GameMap {...world} search scale={{ perUnit: 0.5, unit: "m" }}
  onWaypointChange={setWaypoint}
  markerActions={(m) => <Button onClick={() => travel(m.id)}>Travel</Button>} />`} />

      <h2 className="doc-h2" id="theming">Rarities, elements and look</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Rarity colours come from the palette (<code className="doc-inline">--cz-rarity-common</code> … <code className="doc-inline">--cz-rarity-legendary</code>). Pass <code className="doc-inline">rarities</code> to use your own names and colours.</li>
        <li>Card elements come from <code className="doc-inline">DEFAULT_ELEMENTS</code>; pass <code className="doc-inline">elements</code> with your own set.</li>
        <li>Every <code className="doc-inline">render*</code> prop (renderCard, renderDetail, renderArt, renderMarker, renderDetails…) swaps one part and keeps the rest.</li>
        <li>All five <Link to="/docs/palettes">palettes</Link> and the <Link to="/docs/materials">glass material</Link> apply to the game components too.</li>
      </ul>

      <h2 className="doc-h2" id="input">Input and accessibility</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Mouse, touch and keyboard everywhere: drag items or press Space to pick up and arrow keys to move; arrow keys and +/− on the map; Enter on cards.</li>
        <li>Changes are announced to screen readers, and every control has a name.</li>
        <li>Tilt, foil, map glide and other motion turn off for people who ask for reduced motion.</li>
      </ul>

      <h2 className="doc-h2" id="engines">Game engines</h2>
      <p className="doc-p">
        For web games (React, Phaser or PixiJS with a React overlay, Three.js) use the components directly over your canvas.
        For Unity, the same tokens and class names map to UI Toolkit: see the <Link to="/docs/unity">Unity guide</Link>.
      </p>
    </article>
  );
}
