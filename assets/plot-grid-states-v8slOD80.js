var e=`import { PlotGrid, type PlotTile } from "@/components/ui/plot-grid";
import { PUMPKIN, RICE } from "./plot-grid-data";

const now = Date.now();
const TILES: PlotTile[] = [
  { id: "locked", state: "locked", label: "Locked plot" },
  { id: "empty", state: "empty" },
  { id: "tilled", state: "tilled" },
  { id: "wet", state: "tilled", watered: true, label: "Watered plot" },
  { id: "planted", state: "planted", crop: RICE },
  { id: "g1", state: "growing", crop: RICE, plantedAt: now - 3_000_000, endsAt: now + 9_000_000 },
  { id: "g2", state: "growing", crop: PUMPKIN, plantedAt: now - 5_000_000, endsAt: now + 5_000_000, watered: true },
  { id: "g3", state: "growing", crop: RICE, plantedAt: now - 9_000_000, endsAt: now + 1_000_000, fertilized: true },
  { id: "ready", state: "ready", crop: PUMPKIN },
  { id: "ready2", state: "ready", crop: RICE, fertilized: true },
  { id: "withered", state: "withered", crop: RICE },
  { id: "empty2", state: "empty", fertilized: true },
];

export default function PlotGridStates() {
  return <PlotGrid tiles={TILES} columns={4} tileSize={64} tool="inspect" />;
}
`;export{e as default};