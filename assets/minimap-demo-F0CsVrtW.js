var e=`import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { GameMap, MiniMap, useRegionChange, type MapPlayer } from "@/components/ui/game-map";
import { VillageMapArt } from "@/docs/art/map";
import { KINDS, MAP_H, MAP_W, MARKERS, REGIONS, ROUTE } from "./map-data";

/* A walk around the village: the minimaps follow the player, tracked places
   off the edge show as arrows, and clicking a minimap opens the full map. */
const LOOP: [number, number][] = [[520, 300], [600, 330], [600, 560], [600, 690], [380, 690], [250, 640], [180, 330], [420, 310]];

export default function MiniMapDemo() {
  const [player, setPlayer] = useState<MapPlayer>({ x: 520, y: 300, heading: 90 });
  const [walking, setWalking] = useState(false);
  const [open, setOpen] = useState(false);
  useRegionChange(REGIONS, player, (r) => r && toast(r.discovered === false ? "Entering unexplored land" : \`Entering \${r.name}\`));

  useEffect(() => {
    if (!walking) return;
    let leg = 0;
    const id = setInterval(() => {
      setPlayer((p) => {
        const [tx, ty] = LOOP[(leg + 1) % LOOP.length];
        const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
        if (d < 12) { leg = (leg + 1) % LOOP.length; return { ...p, x: tx, y: ty }; }
        return { ...p, x: p.x + (dx / d) * 10, y: p.y + (dy / d) * 10, heading: (Math.atan2(dx, -dy) * 180) / Math.PI };
      });
    }, 90);
    return () => clearInterval(id);
  }, [walking]);

  const step = (dx: number, dy: number) => setPlayer((p) => ({ ...p, x: Math.max(0, Math.min(MAP_W, p.x + dx)), y: Math.max(0, Math.min(MAP_H, p.y + dy)), heading: (Math.atan2(dx, -dy) * 180) / Math.PI }));
  const data = { mapWidth: MAP_W, mapHeight: MAP_H, background: <VillageMapArt />, markers: MARKERS, regions: REGIONS, paths: ROUTE, kinds: KINDS, player };

  return (
    <div className="flex w-full flex-wrap items-center justify-center gap-10">
      <MiniMap {...data} onOpen={() => setOpen(true)} label="Minimap, north up" />
      <MiniMap {...data} shape="square" size={150} rotate zoom={0.8} onOpen={() => setOpen(true)} label="Minimap, heading up">
        <span className="absolute -top-3 left-2 rounded-full border-2 border-outline bg-surface-top px-2 text-xs">6:40 am</span>
      </MiniMap>
      <div className="grid justify-items-center gap-2">
        <Button size="sm" variant={walking ? "secondary" : "reward"} onClick={() => setWalking((w) => !w)}>{walking ? "Stop walking" : "Walk around"}</Button>
        <div className="grid grid-cols-3 gap-1" aria-label="Move">
          <span />
          <Button size="icon-sm" variant="outline" aria-label="North" onClick={() => step(0, -40)}>↑</Button>
          <span />
          <Button size="icon-sm" variant="outline" aria-label="West" onClick={() => step(-40, 0)}>←</Button>
          <Button size="icon-sm" variant="outline" aria-label="South" onClick={() => step(0, 40)}>↓</Button>
          <Button size="icon-sm" variant="outline" aria-label="East" onClick={() => step(40, 0)}>→</Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent style={{ width: "min(94vw, 960px)", maxWidth: "none" }}>
          <DialogTitle>Village map</DialogTitle>
          <DialogDescription>Pins with arrows on the minimap are tracked places.</DialogDescription>
          <GameMap {...data} player={{ ...player, label: "You" }} search height="min(62vh, 520px)" scale={{ perUnit: 0.5, unit: "m" }} defaultView={{ x: player.x, y: player.y }} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
`;export{e as default};