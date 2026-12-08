import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-panel",
  title: "Spatial Panel",
  file: "spatial-panel",
  extraFiles: ["spatial-button", "spatial/control-state.ts", "spatial/material.ts", "spatial/theme.ts", "spatial/input.tsx"],
  dependencies: ["three", "@react-three/fiber", "@react-three/xr"],
  description:
    "Sculpted 3D Cozy board for machine-mounted or beside-object telemetry and controls in WebGL, VR and AR scenes. Displays title, subtitle, tone-coded metrics, an optional close SpatialButton, child 3D controls mounted flush on its face, real depth occlusion and DOM accessibility mirroring.",
  examples: [
    {
      id: "spatial-panel-demo",
      description:
        "Press Run test on the embedded 3D SpatialButton, close the panel with the corner × button (or reopen it), and switch between Fixed and Follow camera facing.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialPanel,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.3, 0.7, 2.2], fov: 38 }}>
    <SpatialPanel
      title="Valve V-102"
      subtitle="Main manifold"
      metrics={[
        { label: "Pressure", value: "5.6 bar", tone: "success" },
        { label: "Flow rate", value: "134 L/m" },
      ]}
      position={[0, 0.55, 0]}
      size={[1.08, 0.86]}
      open={open}
      onClose={() => setOpen(false)}
    >
      <SpatialButton label="Run test" variant="reward" width={0.42} height={0.14} position={[0, -0.29, 0.01]} onPress={runTest} />
    </SpatialPanel>
    <SpatialOrbitControls />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "title / subtitle", type: "string", default: "", description: "Header title and optional subtitle shown above the divider." },
    { name: "metrics", type: "SpatialPanelMetric[]", default: "", description: "Up to four { label, value, tone? } rows (`normal | success | warning | danger`)." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: solid Cozy board or glossy frosted Liquid Glass slab (embedded SpatialButton children inherit it automatically)." },
    { name: "position / rotation", type: "[number, number, number]", default: "[0, 0, 0]", description: "3D position and fixed-mode rotation." },
    { name: "size", type: "[number, number]", default: "[0.92, 0.72]", description: "Physical [width, height] of the sculpted board in scene units." },
    { name: "anchor", type: '"surface" | "beside"', default: '"surface"', description: "Metadata tag indicating whether the board is flush on a machine or floating beside an object." },
    { name: "facing", type: '"fixed" | "camera"', default: '"fixed"', description: "Keep fixed rotation or rotate smoothly around Y to face the camera." },
    { name: "open", type: "boolean", default: "true", description: "Controls visibility and SpatialA11yMirror registration." },
    { name: "onClose", type: "() => void", default: "", description: "When provided, mounts a 3D × SpatialButton in the top-right corner and a Close button in SpatialA11yMirror." },
    { name: "children", type: "ReactNode", default: "", description: "Child 3D controls (such as SpatialButton or SpatialGauge) mounted flush on the panel face." },
    { name: "id", type: "string", default: "auto", description: "Stable id for the 3D group and SpatialA11yMirror region." },
  ],
  notes: [
    "The board mesh uses solid geometry with `depthTest: true`, so physical machines or walls cleanly occlude it when orbiting behind.",
    "Embedded `SpatialButton` children automatically share `SpatialProvider` and `CozySoundProvider`.",
  ],
};
