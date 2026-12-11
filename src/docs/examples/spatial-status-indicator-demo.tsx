import * as React from "react";
import { SpatialStatusIndicator } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import type { StatusKind } from "@/components/ui/status-indicator";

/** Where a column of the grid has its centre, in metres: three lamps of the kit to a row. */
const COLUMNS = [-0.6, 0, 0.6];
const KINDS: StatusKind[] = ["online", "idle", "pending", "warning", "error", "offline"];

export default function SpatialStatusIndicatorDemo() {
  const [steady, setSteady] = React.useState(false);
  const [selected, setSelected] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "steady", label: "Steady", checked: steady, onChange: setSteady },
        { id: "selected", label: "Selected", checked: selected, onChange: setSelected },
      ]}
      status={`6 kinds · ${steady ? "no pulse" : "active kinds pulse"}`}
      camera={{ position: [0.1, 0.28, 1.45], fov: 38 }}
      target={[0, 0.22, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The six kinds, each in its own pill: a circle, a circle, a spinner over a circle, a diamond, a square, a flat disc. */}
      {KINDS.slice(0, 3).map((kind, i) => (
        <SpatialStatusIndicator key={`pill-${kind}`} id={`demo-status-${kind}`} status={kind} pulse={steady ? false : undefined} selected={selected} position={[COLUMNS[i], 0.52, 0.02]} />
      ))}
      {KINDS.slice(3).map((kind, i) => (
        <SpatialStatusIndicator key={`pill-${kind}`} id={`demo-status-${kind}`} status={kind} pulse={steady ? false : undefined} selected={selected} position={[COLUMNS[i], 0.37, 0.02]} />
      ))}
      {/* Labels of their own, as the 2D demo names its pumps and valves. */}
      <SpatialStatusIndicator id="demo-status-pump" status="online" label="Pump A running" pulse={steady ? false : undefined} selected={selected} position={[-0.5, 0.21, 0.02]} />
      <SpatialStatusIndicator id="demo-status-seal" status="error" label="Seal fault" pulse={steady ? false : undefined} selected={selected} position={[0.42, 0.21, 0.02]} />
      {/* Bare inline rows, and the lamp alone. */}
      <SpatialStatusIndicator id="demo-inline-online" status="online" variant="inline" pulse={steady ? false : undefined} position={[-0.55, 0.06, 0.02]} />
      <SpatialStatusIndicator id="demo-inline-pending" status="pending" variant="inline" pulse={steady ? false : undefined} position={[0, 0.06, 0.02]} />
      <SpatialStatusIndicator id="demo-inline-offline" status="offline" variant="inline" pulse={steady ? false : undefined} position={[0.55, 0.06, 0.02]} />
      {KINDS.map((kind, i) => (
        <SpatialStatusIndicator key={`dot-${kind}`} id={`demo-dot-${kind}`} status={kind} variant="dot" pulse={steady ? false : undefined} selected={selected} position={[-0.3 + i * 0.12, -0.08, 0.02]} />
      ))}
    </SpatialDemoFrame>
  );
}
