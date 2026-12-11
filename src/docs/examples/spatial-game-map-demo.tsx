import * as React from "react";
import type { MapMarker, MapPoint } from "@/components/ui/game-map";
import { Button } from "@/components/ui/button";
import { SpatialGameMap } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { KINDS, MAP_H, MAP_W, MARKERS, PLAYER_ICON, REGIONS, ROUTE } from "./map-data";

/** Where the player stands, as the 2D demo holds it. */
const PLAYER = { x: 520, y: 300, heading: 120, label: "Mai (you)" };

/** The ferry across the river: the one solid route of the board, the kind its dashed ones are dashed against. */
const FERRY = { id: "ferry", label: "River ferry", points: [[300, 560], [420, 600]] as MapPoint[] };

/** The art of a place, as an image URL (the only form a WebGL face draws; the 2D demo gives a React node). */
const BANYAN_IMAGE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 140"><rect width="320" height="140" fill="#B5D86A"/><circle cx="160" cy="86" r="58" fill="#6F9440"/><circle cx="96" cy="104" r="34" fill="#7DAA45"/><circle cx="230" cy="108" r="30" fill="#7DAA45"/><rect x="152" y="108" width="16" height="26" fill="#8A5B3C"/></svg>',
  );

/** The old banyan, with a picture, a second line and a description: the sheet of the demo reads all three. */
const BANYAN = {
  id: "banyan",
  x: 560,
  y: 360,
  label: "Old banyan tree",
  kind: "quest",
  subtitle: "The lantern tree",
  description: "Hang five lanterns on the old banyan and the festival begins. Climb carefully: the low bough is for sitting.",
  image: BANYAN_IMAGE,
};

export default function SpatialGameMapDemo() {
  const [regions, setRegions] = React.useState(REGIONS);
  const [selected, setSelected] = React.useState<string | null>("banyan");
  const [waypoint, setWaypoint] = React.useState(false);
  const [clusterNote, setClusterNote] = React.useState<string | null>(null);
  const underClouds = regions.filter((region) => region.discovered === false).length;
  const cloudsAtFirst = REGIONS.filter((region) => region.discovered === false).length;
  const chosen = [...MARKERS, BANYAN].find((marker: MapMarker) => marker.id === selected);

  return (
    <SpatialDemoFrame
      toggles={[{ id: "waypoint", label: "Waypoint", checked: waypoint, onChange: setWaypoint }]}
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
          {selected && (
            <Button size="sm" variant="outline" onClick={() => setSelected(null)}>
              Deselect
            </Button>
          )}
        </DemoField>
      }
      status={
        chosen
          ? `${chosen.label}${waypoint ? " · waypoint set" : ""}${clusterNote ? ` · ${clusterNote}` : ""}`
          : `${regions.length - underClouds} of ${regions.length} regions named${waypoint ? " · waypoint set" : ""}${clusterNote ? ` · ${clusterNote}` : ""}`
      }
      camera={{ position: [0.15, 0.85, 1.85], fov: 38 }}
      target={[0, 0.45, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.5 }}
    >
      <CozyConsole />
      {/* The village board of the 2D demo: the same regions, pins and routes, propped toward the camera like a map on a table. */}
      <SpatialGameMap
        id="demo-game-map"
        label="Village map"
        mapWidth={MAP_W}
        mapHeight={MAP_H}
        regions={regions}
        paths={[...ROUTE, FERRY]}
        markers={[...MARKERS, BANYAN]}
        kinds={KINDS}
        player={{ x: PLAYER.x, y: PLAYER.y, heading: PLAYER.heading, label: PLAYER.label, icon: PLAYER_ICON }}
        waypoint={waypoint ? [560, 360] : null}
        selectedId={selected}
        onMarkerSelect={(marker) => setSelected(marker ? marker.id : null)}
        onClusterActivate={(members) => setClusterNote(`bubble of ${members.length}: ${members.map((m) => m.label).join(", ")}`)}
        position={[0, 0.52, 0.15]}
        rotation={[-0.4, 0, 0]}
      />
    </SpatialDemoFrame>
  );
}
