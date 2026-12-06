var e=`import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GameMap, type MapPlayer, type MapPoint } from "@/components/ui/game-map";
import { VillageMapArt } from "@/docs/art/map";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

export default function GameMapDemo() {
  const [player, setPlayer] = useState<MapPlayer>({ x: 520, y: 300, heading: 120, label: "Mai (you)", icon: PLAYER_ICON });
  const [regions, setRegions] = useState(REGIONS);
  const [waypoint, setWaypoint] = useState<MapPoint | null>(null);
  const hidden = regions.filter((r) => r.discovered === false);

  return (
    <div className="grid w-full gap-3">
      <GameMap
        mapWidth={MAP_W}
        mapHeight={MAP_H}
        background={<VillageMapArt />}
        markers={MARKERS}
        regions={regions}
        paths={ROUTE}
        kinds={KINDS}
        player={player}
        waypoint={waypoint}
        onWaypointChange={(p) => { setWaypoint(p); toast("Waypoint set"); }}
        scale={{ perUnit: 0.5, unit: "m" }}
        search
        markerActions={(m) => (
          <>
            <Button size="sm" variant="reward" onClick={() => { setPlayer((p) => ({ ...p, x: m.x, y: m.y + 20 })); toast.success(\`Walking to \${m.label}\`); }}>Travel</Button>
            <Button size="sm" variant="outline" onClick={() => { setWaypoint([m.x, m.y]); toast(\`Waypoint set: \${m.label}\`); }}>Set waypoint</Button>
          </>
        )}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={!hidden.length}
          onClick={() => {
            const next = hidden[0];
            setRegions((rs) => rs.map((r) => (r.id === next.id ? { ...r, discovered: true } : r)));
            toast.success(\`Discovered \${next.name}\`);
          }}
        >
          {hidden.length ? \`Explore (\${hidden.length} left under clouds)\` : "Everything explored"}
        </Button>
        {waypoint && <Button size="sm" variant="outline" onClick={() => setWaypoint(null)}>Clear waypoint</Button>}
        <span className="text-sm text-text-muted">Drag, scroll or pinch. Double-click to zoom in, right-click (or long-press) to drop a waypoint.</span>
      </div>
    </div>
  );
}
`;export{e as default};