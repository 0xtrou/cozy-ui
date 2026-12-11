import * as React from "react";
import { SpatialItemInfo } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Grain } from "@/docs/art";
import { Gem, StrawHat } from "@/docs/art/game";

/** The straw hat the 2D demo compares the lotus hat with, its stats as the deltas look them up. */
const EQUIPPED = { stats: [{ label: "Heat resist", amount: 4 }, { label: "Charm", amount: 1 }] };
/** The seeds sown last season: five minutes of growing, where this packet takes four. */
const LAST_SEASON = { stats: [{ label: "Grow time", amount: 5 }] };

export default function SpatialItemInfoDemo() {
  const [log, setLog] = React.useState("Press an action on a card.");
  const pick = (what: string) => () => setLog(`${what} picked.`);
  return (
    <SpatialDemoFrame
      status={log}
      camera={{ position: [0.1, 0.9, 2.9], fov: 38 }}
      target={[0, 0.6, 0]}
      orbit={{ minDistance: 1.6, maxDistance: 6 }}
    >
      <CozyConsole />
      {/* The card of the 2D demo: the lotus hat against the straw hat, its deltas and its actions. */}
      <SpatialItemInfo
        id="demo-lotus-hat"
        item={{
          name: "Lotus hat",
          icon: <StrawHat />,
          rarity: "rare",
          type: "Head",
          level: 8,
          description: "Woven by the best hands in the village.",
          stats: [
            { label: "Heat resist", value: "+7", amount: 7 },
            { label: "Charm", value: "+3", amount: 3 },
          ],
          value: 180,
          actions: [
            { id: "equip", label: "Equip", variant: "reward", onPress: pick("Equip") },
            { id: "sell", label: "Sell", variant: "secondary", onPress: pick("Sell") },
            { id: "drop", label: "Drop", variant: "ghost", onPress: pick("Drop") },
          ],
        }}
        compareTo={EQUIPPED}
        position={[-0.75, 0.62, 0.28]}
      />
      {/* The compact card, the one a tooltip shows: the moon gem, its value and no actions. */}
      <SpatialItemInfo
        id="demo-moon-gem"
        variant="compact"
        item={{
          name: "Moon gem",
          icon: <Gem />,
          rarity: "legendary",
          type: "Gem",
          description: "Glows softly on festival nights.",
          value: 1200,
        }}
        position={[0.82, 0.7, 0.28]}
      />
      {/* The panel, which fills its container: this season's seeds, a minute sooner than last season's,
          and a Plant the granary has locked for the night. */}
      <SpatialItemInfo
        id="demo-rice-seeds"
        variant="panel"
        width={384}
        item={{
          name: "Rice seeds",
          icon: <Grain />,
          quantity: 24,
          rarity: "common",
          type: "Seed · Spring",
          description: "Plant in a flooded paddy. Ready in 4 minutes.",
          stats: [
            { label: "Grow time", value: "4 min", amount: 4, better: "lower" },
            { label: "Yield", value: "×3", amount: 3 },
          ],
          value: 5,
          actions: [{ id: "plant", label: "Plant", disabled: true }],
        }}
        compareTo={LAST_SEASON}
        position={[0.05, 0.6, -0.62]}
      />
    </SpatialDemoFrame>
  );
}
