import * as React from "react";
import { SpatialInventory, type SpatialInventoryItem } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Coin, Fish, Grain, Pumpkin, Sprout, Tools, Tree } from "@/docs/art";
import { Gem, Hoe, Lantern, StrawHat, Teapot, WateringCan } from "@/docs/art/game";

/** The bag of the 2D demo — the same slots in the same order, with the tail of the bag locked. */
const BAG: (SpatialInventoryItem | null)[] = [
  { name: "Rice seeds", icon: <Grain />, quantity: 24, rarity: "common" },
  { name: "Corn seeds", icon: <Sprout />, quantity: 12, rarity: "uncommon" },
  { name: "Giant pumpkin", icon: <Pumpkin />, quantity: 2, rarity: "rare" },
  null,
  { name: "River carp", icon: <Fish />, quantity: 3, rarity: "uncommon" },
  { name: "Lucky coin", icon: <Coin />, rarity: "epic" },
  { name: "Lotus hat", icon: <StrawHat />, rarity: "rare" },
  { name: "Paper lantern", icon: <Lantern />, quantity: 4, rarity: "rare" },
  { name: "Rice seeds", icon: <Grain />, quantity: 9, rarity: "common" },
  { name: "Banana sapling", icon: <Tree />, quantity: 2, rarity: "common" },
  null,
  { name: "Moon gem", icon: <Gem />, rarity: "legendary", corner: "★" },
  { name: "Jade teapot", icon: <Teapot />, rarity: "epic" },
  { name: "Repair kit", icon: <Tools />, quantity: 5, rarity: "common" },
  { name: "Watering can", icon: <WateringCan />, rarity: "common", meter: 0.6, corner: "2" },
  { name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", meter: 0.85, corner: "1" },
];

/** The cellar: more slots than its window holds, so the window scrolls and its scrollbar stands at its edge. */
const CELLAR: (SpatialInventoryItem | null)[] = Array.from({ length: 54 }, (_, i) =>
  i % 7 === 3 ? null : { name: `Jar ${i + 1}`, icon: <Grain />, quantity: 1 + (i % 9), rarity: (["common", "common", "uncommon", "rare", "epic"] as const)[i % 5] },
);

export default function SpatialInventoryDemo() {
  const [view, setView] = React.useState<"bag" | "cellar" | "empty">("bag");
  const [lockedTail, setLockedTail] = React.useState(true);
  const [picked, setPicked] = React.useState<number | null>(2);
  const bag = view === "bag" ? BAG : view === "cellar" ? CELLAR : [];
  const item = picked != null ? bag[picked] : null;
  const tall = view === "cellar" ? 240 : view === "empty" ? 85 : 312;
  const status = item ? `Picked slot ${(picked ?? 0) + 1}: ${item.name}` : view === "empty" ? "The bag holds no slot at all." : "Pick a slot of the bag.";
  return (
    <SpatialDemoFrame
      toggles={[{ id: "locked", label: "Locked tail", checked: lockedTail, onChange: setLockedTail }]}
      controls={
        <DemoField label="Bag">
          <ToggleGroup type="single" value={view} onValueChange={(next) => next && setView(next as "bag" | "cellar" | "empty")} aria-label="Which bag is shown">
            <ToggleGroupItem value="bag">Backpack</ToggleGroupItem>
            <ToggleGroupItem value="cellar">Cellar</ToggleGroupItem>
            <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={status}
      camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}
      target={[0, 0.55, 0]}
      orbit={{ minDistance: 1.8, maxDistance: 7 }}
    >
      <CozyConsole />
      {/* The board of the 2D demo, standing on the console: the five rarities, the counts over their stroke,
         the corner marks, the meter strips, the locked tail, and the chosen slot in its ring of --cz-reward.
         The cellar is given a shorter window, and its rows scroll under the scrollbar at the window's edge;
         the empty bag shows the rule's own line where its grid would stand. */}
      <SpatialInventory
        id="demo-bag"
        items={bag}
        columns={6}
        lockedFrom={view === "bag" && lockedTail ? 18 : undefined}
        selected={picked}
        onSelect={(_, index) => setPicked(index)}
        height={view === "cellar" ? 208 : undefined}
        position={[0, 0.71 + (tall * 0.00375) / 2, 0.03]}
      />
    </SpatialDemoFrame>
  );
}
