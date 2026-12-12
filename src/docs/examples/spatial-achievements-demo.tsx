import * as React from "react";
import { SpatialAchievements, type SpatialAchievement } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { lookAtWall } from "@/docs/spatial/stage-fit";

/** The camera: 1.5 m in front of the wall, where the stage shows the wall and the desk, and no page beyond the wall. */
const STAGE = lookAtWall(1.5);
const BOARD_AT: [number, number, number] = [0, STAGE.floor + (STAGE.top - STAGE.floor) * 0.5, 0.02];

const ACHIEVEMENTS: SpatialAchievement[] = [
  { id: "harvest", name: "First harvest", description: "Pick your first crop.", unlockedAt: 1, unlockedDate: "3 May 2026", points: 10 },
  { id: "rain", name: "Rain on the roof", description: "Water the fields in the rain.", progress: { current: 7, target: 10 }, points: 20 },
  { id: "fest", name: "Lantern night", description: "Hang a lantern by the door.", unlockedAt: 2, unlockedDate: "9 May 2026", points: 15 },
  { id: "secret", name: "Hidden", description: "Found by playing.", hidden: true, points: 50 },
  { id: "fish", name: "Quiet pond", description: "Catch ten fish.", progress: { current: 2, target: 10 }, points: 25 },
  { id: "fair", name: "Harvest fair", description: "Win a ribbon at the fair.", progress: { current: 0, target: 1 }, points: 40 },
];

export default function SpatialAchievementsDemo() {
  const [filter, setFilter] = React.useState<"all" | "unlocked" | "locked">("all");
  const [status, setStatus] = React.useState("Press a badge for its details");
  return (
    <SpatialDemoFrame status={status} camera={STAGE.camera} target={STAGE.target} orbit={{ minDistance: 0.6, maxDistance: 4.8 }}>
      <CozyConsole />
      <SpatialAchievements
        id="demo-achievements"
        achievements={ACHIEVEMENTS}
        filter={filter}
        onFilterChange={(f) => { setFilter(f); setStatus(`Showing ${f === "all" ? "all badges" : f}`); }}
        onSelect={(a) => setStatus(a ? `${a.name}: ${a.description}` : "Badge closed")}
        position={BOARD_AT}
        scale={0.5}
      />
    </SpatialDemoFrame>
  );
}
