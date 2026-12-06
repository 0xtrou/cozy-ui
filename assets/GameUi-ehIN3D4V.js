import{t as e}from"./CodeBlock-mvR6keOx.js";import{f as t,i as n,q as r}from"./index-b6r8Ip8p.js";var i=r(),a=[[`inventory`,`Inventory`,`Bag, chest or hotbar: drag and drop with mouse, touch and keyboard, stacking and merging, locked slots, tabs, search and sort.`,`items, onItemsChange(next, change)`],[`item-info`,`Item Info`,`Item details and tooltips: rarity, stats, compare against what is equipped (+/- in colour), action buttons.`,`item, compareTo, actions`],[`character-info`,`Character Info`,`Character sheet: portrait, level and XP, health and energy bars, attributes with bonuses, status chips, equipment slots.`,`character, onEquipmentSelect`],[`gallery`,`Gallery`,`Collection book for items, creatures or friends: silhouettes until found, progress, filters, a big view with next and previous.`,`entries, onOpenChange`],[`item-card`,`Item Card`,`Collectible cards with rarity frames, elements, abilities, foil, 3D tilt and flip. CardHand fans a hand; CardGrid is a binder.`,`card, onSelect, owned`],[`currency-bar`,`Currency Bar`,`HUD wallet: animated amounts, floating +/- deltas, caps like 35 / 60, a get-more button and a "not enough" shake.`,`wallet, onAdd, highlight`],[`shop`,`Shop`,`In-game store: category tabs, featured deals with countdowns, discounts, stock, owned items and real-money currency packs.`,`items, wallet, onBuy`],[`purchase-dialog`,`Purchase Dialog`,`The confirm step: quantity, total, balance before and after, get more, then busy, success or error. Your game charges.`,`item, wallet, onConfirm`],[`perk-picker`,`Perk Picker`,`Pick one of a few perks on level-up, with rarity, reroll, skip and confirm.`,`perks, onConfirm, onReroll`],[`skill-tree`,`Skill Tree`,`Talent tree: prerequisites, ranks, points, learn and refund, pan and zoom, a details panel.`,`nodes, ranks, onRanksChange, points`],[`buff-bar`,`Buff Bar`,`Active buffs and debuffs with countdown rings, stacks and tooltips.`,`buffs, onExpire`],[`game-map`,`Game Map and MiniMap`,`World map like a maps app (pins, clusters, place panel, search, filter chips, waypoints, clouds over unexplored land) and a HUD minimap with edge arrows.`,`markers, regions, player, onMarkerSelect`]];function o(){return(0,i.jsxs)(`article`,{children:[(0,i.jsx)(`h1`,{className:`doc-h1`,children:`Build game UI`}),(0,i.jsx)(`p`,{className:`doc-lead`,children:`Cozy UI ships ready-made game screens: inventory, item details, character sheet, collection book, collectible cards, a world map, a minimap, a shop with a wallet and purchase dialog, perks, a skill tree and buffs. They hold no game rules. You pass plain data, they draw it and tell you what the player did, so they fit any game state: React state, a store, a server or an ECS.`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`kit`,children:`What is in the kit`}),(0,i.jsx)(`div`,{className:`doc-table-wrap`,children:(0,i.jsxs)(`table`,{className:`doc-table`,children:[(0,i.jsx)(`thead`,{children:(0,i.jsxs)(`tr`,{children:[(0,i.jsx)(`th`,{children:`Component`}),(0,i.jsx)(`th`,{children:`What it does`}),(0,i.jsx)(`th`,{children:`Wire it with`})]})}),(0,i.jsx)(`tbody`,{children:a.map(([e,t,r,a])=>(0,i.jsxs)(`tr`,{children:[(0,i.jsx)(`td`,{children:(0,i.jsx)(n,{to:`/docs/components/${e}`,children:t})}),(0,i.jsx)(`td`,{children:r}),(0,i.jsx)(`td`,{children:(0,i.jsx)(`span`,{className:`flex flex-wrap gap-1`,children:a.split(`, `).map(e=>(0,i.jsx)(`code`,{className:`doc-inline whitespace-nowrap`,children:e},e))})})]},e))})]})}),(0,i.jsxs)(`p`,{className:`doc-p mt-4`,children:[`Two full screens show them together: the `,(0,i.jsx)(n,{to:`/blocks/character-screen`,children:`Character Screen`}),` (sheet, bag, item details, equip and sell, collection) and the `,(0,i.jsx)(n,{to:`/blocks/village-hud`,children:`Village HUD`}),` (resources, harvest button, level-up cards, minimap that opens the map) and the `,(0,i.jsx)(n,{to:`/blocks/village-shop`,children:`Village Shop`}),` (wallet, shelves, purchase dialog, gem packs).`]}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`install`,children:`Install`}),(0,i.jsx)(`p`,{className:`doc-p`,children:`With npm, everything is in one package:`}),(0,i.jsx)(e,{title:`Terminal`,code:`npm install @0xtrou/cozy-ui`}),(0,i.jsx)(e,{title:`main.tsx`,code:`import "@0xtrou/cozy-ui/styles.css"
import { Inventory, ItemCard, GameMap, MiniMap } from "@0xtrou/cozy-ui"`}),(0,i.jsx)(`p`,{className:`doc-p mt-4`,children:`Or copy the source into your project with the shadcn CLI and change anything:`}),(0,i.jsx)(e,{title:`Terminal`,code:`npx shadcn@latest add ${[`cozy-theme`,`inventory`,`item-info`,`character-info`,`gallery`,`item-card`,`game-map`,`currency-bar`,`shop`,`purchase-dialog`,`perk-picker`,`skill-tree`,`buff-bar`].map(e=>`${t}/${e}`).join(` `)}`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`data`,children:`Data in, events out`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Every game component takes plain objects and calls you back. Keep the real state where your game keeps it and hand the components a view of it. Each item, card, entry and marker has a `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`data`}),` field typed by you, so your own object comes back in every event.`]}),(0,i.jsx)(e,{title:`Backpack.tsx`,code:`import { Inventory, ItemInfo, type GameItem, type InventorySlots } from "@0xtrou/cozy-ui"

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
{selected != null && bag[selected] && <ItemInfo item={bag[selected]!} compareTo={equippedHat} />}`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`cards`,children:`Cards from your items`}),(0,i.jsx)(`p`,{className:`doc-p`,children:`A card is one object. Art can be a React node (SVG, sprite, canvas) or an image URL; elements and rarities are your own sets.`}),(0,i.jsx)(e,{title:`Deck.tsx`,code:`import { ItemCard, CardHand, type CardData } from "@0xtrou/cozy-ui"

const toCard = (c: MyCard): CardData<MyCard> => ({
  id: c.id, name: c.name, art: c.imageUrl, rarity: c.rarity, element: c.element,
  stat: { label: "HP", value: c.hp }, type: c.typeLine,
  abilities: c.moves.map((m) => ({ name: m.name, cost: m.cost, value: m.damage, text: m.text })),
  footer: { number: \`\${c.no}/120\`, set: "Village Set" }, data: c,
})

<CardHand cards={hand.map(toCard)} selectedId={picked} onSelect={(card) => play(card.data!)} />
<ItemCard card={toCard(reward)} size="lg" flipOnClick />`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`map`,children:`Map and minimap from one world`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Use your game's own coordinates. Both components take the same object, so the minimap and the full map never disagree. Mark a region `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`discovered: false`}),` to keep it under clouds until the player gets there.`]}),(0,i.jsx)(e,{title:`WorldMap.tsx`,code:`import { GameMap, MiniMap, useRegionChange } from "@0xtrou/cozy-ui"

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
  markerActions={(m) => <Button onClick={() => travel(m.id)}>Travel</Button>} />`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`shop`,children:`Shop and payments`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`Cozy UI draws the store; it never charges anyone. In-game prices use your currencies (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`{ currency: "coin", amount: 120 }`}),`); real-money prices are strings your store SDK already formatted (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`{ real: "$4.99" }`}),`). Call the App Store or Google Play in-app purchase API (required for digital goods in mobile apps) or Stripe on the web from `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`onConfirm`}),`, and return its Promise: the dialog shows busy, then success or the error with a retry.`]}),(0,i.jsx)(e,{title:`Store.tsx`,code:`import { CurrencyBar, Shop, PurchaseDialog, spend } from "@0xtrou/cozy-ui"

<Shop items={stock} wallet={wallet} categories={tabs} onBuy={setPicked} onSelect={setPicked}
  headerEnd={<CurrencyBar wallet={wallet} onAdd={() => setTab("gems")} highlight={short} />} />

<PurchaseDialog
  open={!!picked} onOpenChange={(o) => !o && setPicked(null)}
  item={picked} wallet={wallet} maxQuantity={10}
  realMoneyNote="Charged by the App Store"
  onGetMore={(currency) => { setPicked(null); setTab("gems"); setShort(currency) }}
  onConfirm={(item, qty) => item.data.iap
    ? store.purchase(item.data.sku)                    // your IAP / Stripe call, returns a Promise
    : game.buy(item.id, qty)}                          // or spend(wallet, price) for in-game coins
/>`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`progression`,children:`Perks, skills and buffs`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`The game keeps the rules: which perks are offered, how many points the player has, when a buff ends. The components show them and report choices. Skill points are yours to count; `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`spentPoints(ranks, nodes)`}),` and `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`canLearn(...)`}),` help on the server too.`]}),(0,i.jsx)(e,{title:`LevelUp.tsx`,code:`import { PerkPicker, SkillTree, BuffBar, spentPoints } from "@0xtrou/cozy-ui"

<PerkPicker perks={offer} rerolls={rerolls} onReroll={reroll} onConfirm={(perk) => game.takePerk(perk.id)} />

<SkillTree nodes={tree} ranks={ranks} onRanksChange={(next, change) => game.learn(change.id, change.to)}
  points={level * 2 - spentPoints(ranks, tree)} level={level} allowRefund />

<BuffBar buffs={effects.map((e) => ({ id: e.id, name: e.name, icon: e.icon, endsAt: e.endsAt }))}
  onExpire={(b) => game.removeEffect(b.id)} />`}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`theming`,children:`Rarities, elements and look`}),(0,i.jsxs)(`ul`,{className:`doc-p list-disc pl-5`,children:[(0,i.jsxs)(`li`,{children:[`Rarity colours come from the palette (`,(0,i.jsx)(`code`,{className:`doc-inline`,children:`--cz-rarity-common`}),` … `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`--cz-rarity-legendary`}),`). Pass `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`rarities`}),` to use your own names and colours.`]}),(0,i.jsxs)(`li`,{children:[`Card elements come from `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`DEFAULT_ELEMENTS`}),`; pass `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`elements`}),` with your own set.`]}),(0,i.jsxs)(`li`,{children:[`Every `,(0,i.jsx)(`code`,{className:`doc-inline`,children:`render*`}),` prop (renderCard, renderDetail, renderArt, renderMarker, renderDetails…) swaps one part and keeps the rest.`]}),(0,i.jsxs)(`li`,{children:[`All five `,(0,i.jsx)(n,{to:`/docs/palettes`,children:`palettes`}),` and the `,(0,i.jsx)(n,{to:`/docs/materials`,children:`glass material`}),` apply to the game components too.`]})]}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`input`,children:`Input and accessibility`}),(0,i.jsxs)(`ul`,{className:`doc-p list-disc pl-5`,children:[(0,i.jsx)(`li`,{children:`Mouse, touch and keyboard everywhere: drag items or press Space to pick up and arrow keys to move; arrow keys and +/− on the map; Enter on cards.`}),(0,i.jsx)(`li`,{children:`Changes are announced to screen readers, and every control has a name.`}),(0,i.jsx)(`li`,{children:`Tilt, foil, map glide and other motion turn off for people who ask for reduced motion.`})]}),(0,i.jsx)(`h2`,{className:`doc-h2`,id:`engines`,children:`Game engines`}),(0,i.jsxs)(`p`,{className:`doc-p`,children:[`For web games (React, Phaser or PixiJS with a React overlay, Three.js) use the components directly over your canvas. For Unity, the same tokens and class names map to UI Toolkit: see the `,(0,i.jsx)(n,{to:`/docs/unity`,children:`Unity guide`}),`.`]})]})}export{o as GameUi};