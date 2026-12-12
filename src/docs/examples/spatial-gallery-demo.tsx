import * as React from "react";
import * as THREE from "three";
import { SpatialGallery, type SpatialGalleryEntry } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Coin, Fish, Grain, Pumpkin, Sprout, Tree } from "@/docs/art";
import { Gem, Lantern, StrawHat, Teapot } from "@/docs/art/game";

/** The console's desk top, the ground the board stands on. */
const DESK_TOP = 0.71;

/** The collection of the 2D demo, its pieces read as strings: three of the ten stand locked. */
const COLLECTION: SpatialGalleryEntry[] = [
  { id: "carp", name: "River carp", icon: <Fish />, rarity: "uncommon", group: "fish", caption: "River · Dawn", description: "Common in slow water. Best caught before the sun is high.", badge: "×3" },
  { id: "pumpkin", name: "Giant pumpkin", icon: <Pumpkin />, rarity: "rare", group: "crops", caption: "Autumn", description: "Needs rich soil and a lot of patience." },
  { id: "gem", name: "Moon gem", icon: <Gem />, rarity: "legendary", group: "treasure", caption: "Festival night", description: "Only appears when the moon is full.", badge: "New" },
  { id: "lantern", name: "Paper lantern", icon: <Lantern />, rarity: "rare", group: "decor", caption: "Workshop", description: "Red paper, bamboo ribs, warm light." },
  { id: "teapot", name: "Jade teapot", icon: <Teapot />, rarity: "epic", group: "decor", unlocked: false },
  { id: "rice", name: "Rice", icon: <Grain />, rarity: "common", group: "crops", caption: "Spring", description: "The village eats it every day." },
  { id: "coin", name: "Lucky coin", icon: <Coin />, rarity: "epic", group: "treasure", unlocked: false },
  { id: "corn", name: "Corn", icon: <Sprout />, rarity: "uncommon", group: "crops", caption: "Summer", description: "Grilled at the night market." },
  { id: "banana", name: "Banana tree", icon: <Tree />, rarity: "common", group: "crops", unlocked: false },
  { id: "hat", name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", group: "decor", caption: "Market", description: "Every farmer owns at least two." },
];

/** The cellar: more rows than its window holds, so the rows scroll under the scrollbar at the window's edge. */
const CELLAR: SpatialGalleryEntry[] = Array.from({ length: 28 }, (_, i) => ({
  id: `jar-${i + 1}`,
  name: `Jar ${i + 1}`,
  icon: <Grain />,
  rarity: (["common", "common", "uncommon", "rare", "epic"] as const)[i % 5],
  group: "decor",
  caption: "Cellar",
}));

const GROUPS = [
  { id: "crops", label: "Crops" },
  { id: "fish", label: "Fish" },
  { id: "decor", label: "Decor" },
  { id: "treasure", label: "Treasure" },
];

/** The board stands on the console, its centre as high as the board itself stands — the head, the tools and the
   filter change what the board's own layout makes of it, so it is measured where it stands. */
function OnDesk({ content, children }: { content: unknown; children: React.ReactNode }) {
  const stand = React.useRef<THREE.Group>(null);
  const board = React.useRef<THREE.Group>(null);
  const bounds = React.useMemo(() => new THREE.Box3(), []);
  const size = React.useMemo(() => new THREE.Vector3(), []);
  React.useEffect(() => {
    let raf = 0;
    const measure = () => {
      const group = stand.current;
      if (!board.current || !group) return;
      bounds.setFromObject(board.current);
      bounds.getSize(size);
      if (size.y > 0) group.position.set(0, DESK_TOP + size.y / 2 + 0.0005, 0.03);
    };
    // The frame after the one the scene drew the new content in.
    raf = requestAnimationFrame(() => {
      measure();
      raf = requestAnimationFrame(measure);
    });
    return () => cancelAnimationFrame(raf);
  }, [content, bounds, size]);
  return (
    <group ref={stand} position={[0, DESK_TOP + 1, 0.03]}>
      <group ref={board}>{children}</group>
    </group>
  );
}

export default function SpatialGalleryDemo() {
  const [view, setView] = React.useState<"collection" | "cellar" | "empty">("collection");
  const [openLocked, setOpenLocked] = React.useState(false);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [log, setLog] = React.useState("");
  const entries = view === "collection" ? COLLECTION : view === "cellar" ? CELLAR : [];
  const opened = entries.find((entry) => entry.id === openId) ?? null;
  return (
    <SpatialDemoFrame
      toggles={[{ id: "open-locked", label: "Open locked", checked: openLocked, onChange: setOpenLocked }]}
      controls={
        <DemoField label="Collection">
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(next) => {
              if (!next) return;
              setView(next as "collection" | "cellar" | "empty");
              setOpenId(null);
              setLog("");
            }}
            aria-label="Which collection is shown"
          >
            <ToggleGroupItem value="collection">Collection</ToggleGroupItem>
            <ToggleGroupItem value="cellar">Cellar</ToggleGroupItem>
            <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={log || (opened ? `Showing ${opened.name}` : "Pick a card of the grid.")}
      camera={{ position: [0.12, 1.4, 4.6], fov: 38 }}
      target={[0, 1.4, 0]}
      orbit={{ minDistance: 2.2, maxDistance: 9 }}
    >
      <CozyConsole />
      {/* The collection of the 2D demo, head and tools and all: the title and the found/total bar filling in
         the reward, the tabs of Crops through Treasure in their tray and the search field — the bag's own
         tools row — over the grid of cards. A card rises 3px under the pointer; the locked ones are the
         rule's silhouettes, and (with Open locked on) open as silhouettes too. Opening an entry shows the
         viewer in the dialog's own board — the stage's halo round the art, the name, the rarity chip, the
         description, and prev and next stepping over what opens. The cellar is given a shorter window and its
         rows scroll under the scrollbar at the window's edge; the empty collection shows the rule's own line. */}
      <OnDesk content={{ entries, openLocked }}>
        <SpatialGallery
          id="demo-gallery"
          entries={entries}
          groups={GROUPS}
          search
          title="Collection"
          openLocked={openLocked}
          openId={openId}
          onOpenChange={(id) => {
            setOpenId(id);
            setLog(id ? `Opened ${entries.find((entry) => entry.id === id)?.name ?? id}.` : "Closed the viewer.");
          }}
          height={view === "cellar" ? 220 : undefined}
        />
      </OnDesk>
    </SpatialDemoFrame>
  );
}
