var e=`import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GameMap, type MapPlayer } from "@/components/ui/game-map";
import { VillageMapArt } from "@/docs/art/map";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

export default function GameMapDemo() {
  const [player, setPlayer] = useState<MapPlayer>({ x: 520, y: 300, heading: 120, label: "Mai (you)", icon: PLAYER_ICON });
  const [regions, setRegions] = useState(REGIONS);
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
        search
        height={440}
        markerActions={(m) => (
          <>
            <Button size="sm" variant="reward" onClick={() => { setPlayer((p) => ({ ...p, x: m.x, y: m.y + 26 })); toast.success(\`Walking to \${m.label}\`); }}>Travel</Button>
            <Button size="sm" variant="outline" onClick={() => toast(\`Waypoint set: \${m.label}\`)}>Set waypoint</Button>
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
        <span className="text-sm text-text-muted">Drag, scroll or pinch to move. Click a pin for details.</span>
      </div>
    </div>
  );
}
`;export{e as default};