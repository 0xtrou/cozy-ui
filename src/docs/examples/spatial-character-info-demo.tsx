import * as React from "react";
import { SpatialCharacterInfo } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { Grain, Pumpkin } from "@/docs/art";
import { CatFace, DuckFace, StrawHat, Hoe } from "@/docs/art/game";

/** The sheet of the 2D demo: Mai, the rice farmer south of the bridge. */
const MAI = {
  name: "Mai",
  portrait: <CatFace />,
  rarity: "rare",
  title: "Rice farmer",
  level: 12,
  xp: { value: 640, max: 1000 },
  bars: [
    { id: "hp", label: "Health", value: 82, max: 100, tone: "success" as const },
    { id: "energy", label: "Energy", value: 35, max: 60, tone: "info" as const },
    { id: "mood", label: "Mood", value: 9, max: 10, tone: "reward" as const, valueText: "Cheerful" },
  ],
  status: [
    { id: "fed", label: "Well fed", tone: "success" as const },
    { id: "rain", label: "Rain soon", tone: "info" as const },
    { id: "chief", label: "Village chief", tone: "primary" as const },
  ],
  description: "Runs the paddies south of the bamboo bridge. Up before the rooster, asleep before the owl.",
  attributes: [
    { id: "str", label: "Strength", value: "12", icon: <Grain />, bonus: 2 },
    { id: "dex", label: "Craft", value: "9", icon: <Pumpkin /> },
    { id: "cha", label: "Charm", value: "14", bonus: 3 },
    { id: "luck", label: "Luck", value: "7" },
  ],
  equipment: [
    { id: "head", label: "Head", item: { name: "Straw hat", icon: <StrawHat />, rarity: "uncommon", corner: "E" } },
    { id: "tool", label: "Tool", item: { name: "Iron hoe", icon: <Hoe />, rarity: "uncommon", meter: 0.85 } },
    { id: "back", label: "Back", locked: true },
  ],
};

/** The compact sheet of the demo: a villager of the HUD, portrait, name, level and bars. */
const BINH = {
  name: "Bình",
  portrait: <DuckFace />,
  rarity: "common",
  title: "Fisher",
  level: 4,
  xp: { value: 120, max: 400 },
  bars: [{ id: "hp", label: "Health", value: 55, max: 80, tone: "success" as const }],
};

export default function SpatialCharacterInfoDemo() {
  const [picked, setPicked] = React.useState<string | null>("head");
  const [log, setLog] = React.useState("Press an equipment slot of Mai's sheet.");
  const pick = (slot: { id: string; label: string }) => {
    setPicked(slot.id);
    setLog(`${slot.label} picked.`);
  };
  return (
    <SpatialDemoFrame
      status={log}
      camera={{ position: [0.15, 0.85, 3.4], fov: 38 }}
      target={[0, 0.55, 0]}
      orbit={{ minDistance: 1.8, maxDistance: 7 }}
    >
      <CozyConsole />
      {/* The sheet of the 2D demo, with its slots pressable and the chosen one in the ring of --cz-reward. */}
      <SpatialCharacterInfo
        id="demo-mai"
        character={MAI}
        selectedEquipment={picked}
        onEquipmentSelect={pick}
        position={[-0.92, 0.86, 0.1]}
      />
      {/* The compact sheet of the HUD: portrait, name, level, xp and the bars — no status, description,
          attributes or equipment, as the 2D compact renders none. */}
      <SpatialCharacterInfo id="demo-binh" variant="compact" character={BINH} position={[1.15, 0.9, 0.1]} />
    </SpatialDemoFrame>
  );
}
