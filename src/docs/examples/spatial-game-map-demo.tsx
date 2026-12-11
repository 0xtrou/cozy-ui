import * as React from "react";
import type { MapPath, MapRegion } from "@/components/ui/game-map";
import { Button } from "@/components/ui/button";
import { SpatialGameMap } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { MAP_H, MAP_W, REGIONS, ROUTE } from "./map-data";

/** The ferry across the river: the one solid route of the board, the kind its dashed ones are dashed against. */
const FERRY: MapPath = { id: "ferry", label: "River ferry", points: [[300, 560], [420, 600]] };

export default function SpatialGameMapDemo() {
  const [regions, setRegions] = React.useState<MapRegion[]>(REGIONS);
  const underClouds = regions.filter((region) => region.discovered === false).length;
  const cloudsAtFirst = REGIONS.filter((region) => region.discovered === false).length;

  return (
    <SpatialDemoFrame
      controls={
        <DemoField label="Map">
          <Button
            size="sm"
            variant="secondary"
            disabled={!underClouds}
            onClick={() => setRegions((rs) => rs.map((region) => (region.discovered === false ? { ...region, discovered: true } : region)))}
          >
            {underClouds ? `Explore (${underClouds} under clouds)` : "Everything explored"}
          </Button>
          {underClouds < cloudsAtFirst && (
            <Button size="sm" variant="outline" onClick={() => setRegions(REGIONS)}>
              Clouds again
            </Button>
          )}
        </DemoField>
      }
      status={`${regions.length - underClouds} of ${regions.length} regions named · ${ROUTE.length + 1} routes`}
      camera={{ position: [0.15, 0.85, 1.85], fov: 38 }}
      target={[0, 0.45, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.5 }}
    >
      <CozyConsole />
      {/* The village board of the 2D demo: the same regions and routes, propped toward the camera like a map on a table. */}
      <SpatialGameMap
        id="demo-game-map"
        label="Village map"
        mapWidth={MAP_W}
        mapHeight={MAP_H}
        regions={regions}
        paths={[...ROUTE, FERRY]}
        position={[0, 0.52, 0.15]}
        rotation={[-0.4, 0, 0]}
      />
    </SpatialDemoFrame>
  );
}
