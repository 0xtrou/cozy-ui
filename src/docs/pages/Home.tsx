import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, DataTableColumnHeader, facetFilter } from "@/components/ui/data-table";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CharacterInfo } from "@/components/ui/character-info";
import { Gallery } from "@/components/ui/gallery";
import { GameMap, MiniMap } from "@/components/ui/game-map";
import { Inventory, type InventorySlots } from "@/components/ui/inventory";
import { ItemInfo } from "@/components/ui/item-info";
import { CardHand } from "@/components/ui/item-card";
import { BuffBar, type Buff } from "@/components/ui/buff-bar";
import { CurrencyBar } from "@/components/ui/currency-bar";
import { spend, type Wallet } from "@/components/ui/economy-core";
import { PerkPicker } from "@/components/ui/perk-picker";
import { Shop } from "@/components/ui/shop";
import { SkillTree, spentPoints } from "@/components/ui/skill-tree";
import { Grain, Sun } from "@/docs/art";
import { Lantern as LanternArt, Teapot } from "@/docs/art/game";
import { FIRST_THREE } from "../examples/perks-data";
import { storeItems } from "../examples/shop-data";
import { FARMER_BRANCHES, FARMER_NODES } from "../examples/skill-tree-data";
import { VillageMapArt } from "@/docs/art/map";
import { BAG, CARDS, COLLECTION, ITEMS, PARTY } from "../examples/game-data";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "../examples/map-data";
import { components, demos, example, REGISTRY_NAMESPACE } from "../content";
import { AgentPrompt } from "../site/AgentPrompt";
import { CodeBlock } from "../site/CodeBlock";
import { BrandCta } from "../site/BrandCta";
import { Link, withBase } from "../site/router";
import { NewGameKit } from "./HomeNewKit";
import { CommunityQuest } from "../site/CommunityQuest";
import { plots, statusTone, type Plot } from "../examples/data-table-plots";

export const faq: { q: string; a: string }[] = [
  { q: "What is Cozy UI?", a: "Cozy UI is a free, MIT-licensed React UI kit for 2D web apps, games, simulations, and 3D / VR / AR scenes. Every control has a chunky, toy-like 3D look — a plastic face, a solid side wall and a soft contact shadow that sinks when pressed. It ships " + components.length + " components (core UI, Game Kit, simulation controls), procedural Web Audio sound, Cozy Spatial controls on React Three Fiber + WebXR, five palettes, Liquid Glass and a motion system." },
  { q: "Does Cozy UI support 3D, VR, and AR?", a: "Yes. Cozy Spatial ships inside @0xtrou/cozy-ui/spatial with the exact same system version and design tokens — zero Three.js code is bundled into 2D apps. Mount SpatialButton, SpatialGauge, SpatialLabel and SpatialPanel directly onto 3D objects in React Three Fiber + WebXR scenes with shared Desktop 3D, VR controller ray and AR placement input, real geometric occlusion and synchronized keyboard/screen-reader DOM mirrors." },
  { q: "How do I install Cozy UI?", a: `Either npm install @0xtrou/cozy-ui and import "@0xtrou/cozy-ui/styles.css" (add three, @react-three/fiber and @react-three/xr for 3D / VR / AR), or install directly from the shadcn GitHub Registry with zero components.json setup: npx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button. Everything is documented in one unified Installation guide.` },
  { q: "Does it work with Next.js, Vite and Remix?", a: "Yes. Any React 18 or 19 project set up for shadcn/ui with Tailwind CSS v4 works. The styles are plain CSS classes in one file (cozy.css), so they also work without Tailwind." },
  { q: "Is there a dark mode?", a: "Yes. The Lantern palette is dark and is used automatically when the system is in dark mode, unless you pin a palette with data-palette." },
  { q: "Is it accessible?", a: "2D components are built on Radix UI primitives with keyboard support and ARIA; 3D / VR / AR Spatial controls pair with SpatialA11yMirror for keyboard and screen-reader access. Every palette's text pairs pass WCAG AA (4.5:1), touch targets are at least 44 px, and all motion stops under prefers-reduced-motion." },
  { q: "Is it made for games and simulations?", a: "Yes. It ships a built-in Game Kit (GameShell with desktop/mobile layers and LIFO Escape focus return, inventory, item info, character sheet, collection gallery, collectible cards, world map, minimap, shop, perks, skill tree, buffs, quest log, achievements, daily rewards, farm plots, growth timers, day clock, dialogue, reward chest, pause menu, crafting, delivery orders, leaderboard), simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider), procedural Web Audio sound, and 3D / VR / AR Spatial controls. Plain data in, events out. Tokens and class names also map to Unity UI Toolkit (USS)." },
];

function MiniTable() {
  const columns = useMemo<ColumnDef<Plot, any>[]>(() => [
    { accessorKey: "id", size: 88, meta: { title: "ID" }, header: ({ column }) => <DataTableColumnHeader column={column} title="ID" /> },
    { accessorKey: "crop", meta: { title: "Crop" }, filterFn: facetFilter as never, header: ({ column }) => <DataTableColumnHeader column={column} title="Crop" /> },
    { accessorKey: "status", meta: { title: "Status" }, filterFn: facetFilter as never, header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />, cell: ({ row }) => <Badge variant={statusTone[row.original.status]}>{row.original.status}</Badge> },
    { accessorKey: "yield", meta: { title: "Yield", align: "end" }, header: ({ column }) => <DataTableColumnHeader column={column} title="Yield" /> },
  ], []);
  return (
    <DataTable label="Plots preview" columns={columns} data={plots} pin={{ left: ["id"] }} facets={[{ column: "status", title: "Status" }]} pageSizes={[5, 10]} initialSort={[{ id: "yield", desc: true }]} maxHeight={360} />
  );
}

/** The launch video: muted autoplay loop with a sound toggle; a still poster under reduced motion. */
function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().then(() => setPlaying(true)).catch(() => {});
  }, []);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); }
  };
  return (
    <figure className="home-video">
      <video
        ref={ref}
        className="home-video__media"
        src={withBase("/media/cozy-ui-tour.mp4")}
        poster={withBase("/media/cozy-ui-tour.jpg")}
        width={1280}
        height={720}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onClick={toggle}
        aria-label="A 37-second tour of Cozy UI: pressing buttons, switching palettes, Liquid Glass, the calendar and menu search"
      />
      <div className="home-video__bar">
        <Button size="sm" variant="secondary" onClick={toggle}>{playing ? "Pause" : "Play"}</Button>
        <Button size="sm" variant="secondary" onClick={() => { setMuted((m) => !m); if (ref.current?.paused) toggle(); }} aria-pressed={!muted}>{muted ? "Sound on" : "Sound off"}</Button>
      </div>
    </figure>
  );
}

const world = { mapWidth: MAP_W, mapHeight: MAP_H, background: <VillageMapArt />, markers: MARKERS, regions: REGIONS, paths: ROUTE, kinds: KINDS };

function KitTile({ slug, title, text, children, className }: { slug: string; title: string; text: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`home-kit__tile ${className ?? ""}`}>
      <div className="home-kit__demo">{children}</div>
      <div className="home-kit__copy">
        <Link to={`/docs/components/${slug}`} className="home-kit__name">{title} →</Link>
        <p className="home-kit__text">{text}</p>
      </div>
    </div>
  );
}

// Shop preview: fixed items (no live deal clock, so the server and the browser render the same).
const KIT_SHOP = storeItems(0).filter((i) => ["rice", "corn", "lantern-set", "teapot"].includes(i.id));
const KIT_BUFFS = (now: number): Buff[] => [
  { id: "fed", name: "Well fed", icon: <Grain />, description: "Crops grow 10% faster.", endsAt: now + 120_000, duration: 150_000 },
  { id: "rain", name: "Rainy day", icon: <Sun />, kind: "debuff", description: "Rice cannot dry on the road.", endsAt: now + 45_000, duration: 60_000 },
  { id: "fest", name: "Festival spirit", icon: <LanternArt />, stacks: 3, description: "Neighbours cheer you on." },
  { id: "tea", name: "Tea break", icon: <Teapot />, description: "A short rest restores energy.", endsAt: now + 600_000, duration: 900_000 },
];

function GameKit() {
  const [picked, setPicked] = useState<string | null>("lantern");
  const [bag, setBag] = useState<InventorySlots>(() => BAG.slice(0, 12));
  const [wallet, setWallet] = useState<Wallet>({ coin: 1250, gem: 40 });
  const [perk, setPerk] = useState<string | null>(null);
  const [ranks, setRanks] = useState<Record<string, number>>({ till: 1 });
  const [buffs, setBuffs] = useState<Buff[]>(() => KIT_BUFFS(0).filter((b) => b.endsAt == null));
  useEffect(() => setBuffs(KIT_BUFFS(Date.now())), []);
  return (
    <section className="home-kit" aria-labelledby="kit">
      <div className="home-kit__head">
        <p className="home-kit__eyebrow">Game kit</p>
        <h2 id="kit" className="home-h2">Your game's UI, already built.</h2>
        <p className="home-p">Inventory, character sheet, cards, a world map, a shop, perks and a skill tree, in the same cozy style (and more below: quests, farming, crafting, dialogue). Feed them your items, cards and places; they handle drag and drop, layout, touch, keyboard and screen readers, and tell you what the player did. No game logic inside, so they fit React state, a store, a server or an ECS.</p>
        <div className="home-cta">
          <Button asChild variant="reward"><Link to="/docs/game-ui">Build game UI guide</Link></Button>
          <Button asChild variant="outline"><Link to="/blocks/character-screen">Open a full screen</Link></Button>
          <Button asChild variant="ghost"><Link to="/docs/unity">Port it to Unity</Link></Button>
        </div>
      </div>
      <div className="home-kit__grid">
        <KitTile slug="game-map" title="Game Map" className="home-kit__tile--wide" text="A world map that works like a maps app: pins that make room for each other, a place panel, search, filter chips, waypoints and clouds over places not found yet.">
          <GameMap {...world} player={{ x: 520, y: 300, heading: 120, label: "You", icon: PLAYER_ICON }} height={340} gestures="cooperative" scale={{ perUnit: 0.5, unit: "m" }} label="Village map preview" />
        </KitTile>
        <KitTile slug="item-card" title="Item Card" text="Collectible cards with rarity frames, foil, 3D tilt and flip. Fan them as a hand or file them in a binder.">
          <CardHand cards={CARDS.slice(0, 5)} size={150} selectedId={picked} onSelect={(c) => setPicked((p) => (p === c.id ? null : c.id))} label="Card hand preview" />
        </KitTile>
        <KitTile slug="shop" title="Shop and Currency Bar" className="home-kit__tile--wide" text="An in-game store with tabs, deals, stock and real-money packs, and a HUD wallet whose numbers count up and down. Your game charges; the UI just asks.">
          <Shop items={KIT_SHOP} wallet={wallet} cardSize={128} onBuy={(item) => { const next = spend(wallet, item.price); if (next) { setWallet(next); toast.success(`Bought ${item.label ?? String(item.name)}`); } }}
            headerEnd={<CurrencyBar wallet={wallet} size="sm" onAdd={() => setWallet((w) => ({ ...w, coin: (w.coin ?? 0) + 500 }))} />} label="Shop preview" />
        </KitTile>
        <KitTile slug="perk-picker" title="Perk Picker" text="Level up and pick one: rarity edges, reroll, skip and confirm, with keyboard and screen reader support.">
          <PerkPicker perks={FIRST_THREE} value={perk} onValueChange={(id) => setPerk(id)} title="Level 8!" variant="list" />
        </KitTile>
        <KitTile slug="skill-tree" title="Skill Tree" className="home-kit__tile--wide" text="Prerequisites, ranks and points, learn and refund, pan and zoom, and a details panel that never covers the node.">
          <SkillTree nodes={FARMER_NODES} branches={FARMER_BRANCHES} ranks={ranks} onRanksChange={(next) => setRanks(next)} points={8 - spentPoints(ranks, FARMER_NODES)} height={360} label="Skill tree preview" />
        </KitTile>
        <KitTile slug="buff-bar" title="Buff Bar" text="Active effects with countdown rings, stacks, debuffs and tooltips.">
          <div className="grid place-items-center py-4"><BuffBar buffs={buffs} /></div>
        </KitTile>
        <KitTile slug="inventory" title="Inventory" className="home-kit__tile--wide" text="Drag items between slots, merge stacks, lock bag space, sort and search. Mouse, touch and keyboard.">
          <Inventory label="Backpack preview" items={bag} onItemsChange={(next) => setBag(next)} columns={6} slotSize={56} />
        </KitTile>
        <KitTile slug="character-info" title="Character Info" text="Portrait, level and XP, bars, attributes and equipment slots.">
          <CharacterInfo character={PARTY[0]} variant="compact" />
        </KitTile>
        <KitTile slug="game-map" title="MiniMap" text="A HUD minimap that follows the player, turns with them and points to tracked places off the edge.">
          <div className="grid place-items-center py-3"><MiniMap {...world} player={{ x: 600, y: 520, heading: 30 }} size={150} zoom={0.8} label="Minimap preview" /></div>
        </KitTile>
        <KitTile slug="item-info" title="Item Info" text="Item details and tooltips with rarity, stats and a compare against what you wear.">
          <ItemInfo item={ITEMS.hat2} compareTo={ITEMS.hat} variant="compact" />
        </KitTile>
        <KitTile slug="gallery" title="Gallery" text="A collection book for items, fish or friends: silhouettes until found, with a progress bar.">
          <Gallery entries={COLLECTION.slice(0, 6)} cardSize={88} artScale={0.66} label="Collection preview" />
        </KitTile>
      </div>
    </section>
  );
}

export function Home() {
  const hud = example("block-village-hud");
  const Hud = hud.Component;
  return (
    <TooltipProvider>
    <div className="home">
      <section className="home-hero">
        <div className="home-hero__copy">
          <Link to="/docs/spatial" className="home-pill">
            <Badge variant="primary">New</Badge> Cozy Spatial (3D / VR / AR), Game Kit &amp; UI Sound →
          </Link>
          <h1 className="home-title">Cozy UI you can press — in 2D,{"\u00A0"}3D, VR{"\u00A0"}&amp;{"\u00A0"}AR.</h1>
          <p className="home-lead">
            Chunky, toy-like React components for shadcn/ui, web games, simulations and spatial worlds. Every button,
            card, gauge and 3D control has a face, a wall and a satisfying press — from desktop HUDs to WebGL, VR and AR.
          </p>
          <div className="home-cta">
            <Button asChild size="lg"><Link to="/docs/installation">Get started</Link></Button>
            <Button asChild size="lg" variant="outline"><a href="#install-with-ai">Install with AI</a></Button>
          </div>
          <p className="home-meta">Free &amp; MIT · {components.length} components · 3D / VR / AR Spatial · UI Sound · 5 palettes · Liquid Glass</p>
          <a className="home-ph" href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank" rel="noopener noreferrer" aria-label="Cozy UI on Product Hunt">
            <img className="home-ph__light" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Cozy UI on Product Hunt" width={250} height={54} loading="lazy" />
            <img className="home-ph__dark" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=dark" alt="" width={250} height={54} loading="lazy" />
          </a>
        </div>
        <HeroVideo />
      </section>

      <CommunityQuest />

      <section className="home-kit" aria-labelledby="spatial-spotlight">
        <div className="home-kit__head">
          <p className="home-kit__eyebrow">Cozy Spatial · 3D, VR &amp; AR</p>
          <h2 id="spatial-spotlight" className="home-h2">Now in 3D, VR and AR too.</h2>
          <p className="home-p">
            Mount tactile Cozy controls directly onto objects in WebGL, WebXR VR and WebXR AR scenes via{" "}
            <code className="doc-inline">@0xtrou/cozy-ui/spatial</code> — sharing the exact same version, palettes and
            callbacks while keeping 2D apps completely free of Three.js.
          </p>
          <div className="home-cta">
            <Button asChild variant="reward"><Link to="/demos/pump-station">Try 3D / VR / AR Pump Station</Link></Button>
            <Button asChild variant="outline"><Link to="/docs/spatial">Explore Cozy Spatial</Link></Button>
            <Button asChild variant="ghost"><Link to="/docs/installation#spatial">Install Spatial</Link></Button>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>SpatialButton &amp; SpatialGauge</CardTitle>
              <CardDescription>Physical 3D button meshes that depress along local -Z on press and spring-driven 3D beveled dials with threshold zones and oblique-readable text.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>SpatialLabel &amp; SpatialPanel</CardTitle>
              <CardDescription>High-DPI 3D anchor pills and sculpted Cozy boards mounted flush on machines or beside selected objects, with real geometric depth occlusion.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Desktop 3D, VR &amp; AR input</CardTitle>
              <CardDescription>One state machine handles mouse/touch orbit, WebXR VR controller rays, AR placement reticles, plus synchronized keyboard and screen-reader DOM mirrors.</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Synced 2D + 3D telemetry</CardTitle>
              <CardDescription>Pair GameShell, SelectionProvider, Knob, Gauge, StatusIndicator, TimeSeriesChart and procedural Web Audio UI sound across 2D HUDs and 3D worlds.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <GameKit />
      <NewGameKit />

      <section className="home-points" aria-label="Why Cozy UI">
        {[
          ["2D, 3D, VR & AR", "One tactile visual language from flat web pages to WebGL scenes, VR controller rays and AR placement — with zero Three.js cost in 2D apps."],
          ["Ready for games & sims", "GameShell, inventory, cards, world map, shop, skill tree, Knob, Gauge, StatusIndicator, TimeSeriesChart and Web Audio UI sound. Plain data in, events out."],
          ["Your brand, fast", "Five palettes, Liquid Glass, theme pack hooks and design tokens. Every text pair passes WCAG AA and motion stops under reduced motion."],
          ["Install your way", "One unified install guide: npm, zero-config shadcn GitHub Registry, plain CSS for any stack, Unity USS, or one prompt for your AI agent."],
        ].map(([t, d]) => (
          <div key={t} className="home-point"><h2 className="home-point__title">{t}</h2><p className="home-point__text">{d}</p></div>
        ))}
      </section>

      <section className="home-grid" aria-label="Examples">
        <h2 className="home-h2 home-cell--wide">Everything an app needs, too.</h2>
        <div className="home-cell home-cell--wide"><Hud /></div>
        <Card className="home-cell">
          <CardHeader><CardTitle>Settings</CardTitle><CardDescription>Switches, slider and select.</CardDescription></CardHeader>
          <Label className="cursor-pointer"><Switch defaultChecked /> Music</Label>
          <Label className="cursor-pointer"><Switch /> Vibration</Label>
          <div className="grid gap-1"><Label>Volume</Label><Slider defaultValue={[60]} aria-label="Volume" /></div>
          <Select defaultValue="normal">
            <SelectTrigger aria-label="Game speed"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="slow">Slow</SelectItem><SelectItem value="normal">Normal speed</SelectItem><SelectItem value="fast">Fast</SelectItem></SelectContent>
          </Select>
        </Card>
        <Card className="home-cell">
          <CardHeader><CardTitle>Press, toggle, reward</CardTitle><CardDescription>Every control has depth.</CardDescription></CardHeader>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => toast.success("Harvested!", { description: "+120 coins, +8 XP" })}>Harvest</Button>
            <Button variant="secondary">Later</Button>
            <Button variant="reward" size="icon" aria-label="Claim">★</Button>
          </div>
          <ToggleGroup type="single" defaultValue="day" aria-label="Time of day">
            <ToggleGroupItem value="dawn">Dawn</ToggleGroupItem><ToggleGroupItem value="day">Day</ToggleGroupItem><ToggleGroupItem value="dusk">Dusk</ToggleGroupItem>
          </ToggleGroup>
          <div className="grid gap-1"><span className="text-sm">Experience · 72%</span><Progress value={72} aria-label="Experience" /></div>
        </Card>
        <div className="home-cell home-cell--wide"><MiniTable /></div>
        <Card className="home-cell home-cell--wide">
          <Tabs defaultValue="village">
            <TabsList>
              {["village", "meadow", "lotus", "river", "lantern"].map((p) => <TabsTrigger key={p} value={p} className="capitalize">{p}</TabsTrigger>)}
            </TabsList>
            {["village", "meadow", "lotus", "river", "lantern"].map((p) => (
              <TabsContent key={p} value={p}>
                <div data-palette={p} className="home-palette">
                  <Button>Plant</Button><Button variant="secondary">Water</Button><Button variant="success">Done</Button>
                  <Switch defaultChecked aria-label={`${p} switch`} /><Badge variant="info">Rain</Badge>
                  <Progress value={58} tone="success" className="max-w-48" aria-label={`${p} progress`} />
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
      </section>

      <section className="home-install-band" id="install-with-ai" aria-labelledby="install-title">
        <h2 id="install-title" className="home-h2">Install it in one prompt.</h2>
        <p className="home-p">Paste this into Claude Code, Cursor or Copilot. Your agent picks npm, the shadcn registry or plain CSS, wires the imports and checks the build. Prefer doing it yourself? It is one command.</p>
        <AgentPrompt className="home-install" maxHeight={220} />
        <CodeBlock className="home-install" code={`npm install @0xtrou/cozy-ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button`} />
      </section>

      <section className="home-demos" aria-labelledby="demos">
        <h2 id="demos" className="home-h2">Play before you install.</h2>
        <p className="home-p">Playable 2D games and 3D / VR / AR simulations built from Cozy UI components — open the full <Link to="/playground">Playground</Link> to try every demo and game screen in fullscreen.</p>
        <div className="doc-features">
          {demos.map((d) => (
            <Link key={d.slug} to={`/demos/${d.slug}`} className="cz-card cz-card--interactive no-underline" style={{ color: "inherit", textDecoration: "none" }}>
              <CardTitle>{d.title}</CardTitle>
              <CardDescription>{d.description}</CardDescription>
              <span className="text-sm">Play →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-faq" aria-labelledby="faq">
        <h2 id="faq" className="home-h2">Questions</h2>
        <Accordion type="multiple" defaultValue={["q0"]}>
          {faq.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <BrandCta />
    </div>
    </TooltipProvider>
  );
}
