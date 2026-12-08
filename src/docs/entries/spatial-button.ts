import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-button",
  title: "Spatial Button",
  file: "spatial-button",
  extraFiles: ["spatial/control-state.ts", "spatial/material.ts", "spatial/theme.ts", "spatial/input.tsx"],
  dependencies: ["three", "@react-three/fiber", "@react-three/xr"],
  description:
    "3D Cozy plastic button mesh mounted directly inside React Three Fiber and WebXR scenes. Depresses physically along its local -Z axis on press, with a generous invisible hit box, hover/focus collar, 3D pending spinner, disabled state, procedural CozySound click and keyboard/screen-reader DOM mirror.",
  examples: [
    {
      id: "spatial-button-demo",
      description:
        "All five variants mounted on a 3D console. Click or tap any button, orbit with the pointer, or toggle Pending and Disabled.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { CozySoundProvider } from "@0xtrou/cozy-ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
} from "@0xtrou/cozy-ui/spatial"

<CozySoundProvider>
  <SpatialProvider>
    <Canvas shadows camera={{ position: [0, 0.5, 2.2], fov: 38 }}>
      <SpatialButton
        label="Test"
        variant="reward"
        position={[0, 0.3, 0]}
        pending={testing}
        onPress={runTest}
      />
      <SpatialOrbitControls />
    </Canvas>
    <SpatialA11yMirror />
  </SpatialProvider>
</CozySoundProvider>`,
  props: [
    { name: "label", type: "string", default: "", description: "Text rendered on the high-DPI button face." },
    { name: "variant", type: '"primary" | "reward" | "success" | "secondary" | "destructive"', default: '"reward"', description: "Face and wall colours read live from the active Cozy palette." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Surface material: tactile plastic (local -Z press) or Liquid Glass (translucent capsule with press swell)." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "width / height", type: "number", default: "0.42 / 0.18", description: "Physical button dimensions in scene units." },
    { name: "travel", type: "number", default: "0.036", description: "Press travel distance along the button's local -Z axis." },
    { name: "pending", type: "boolean", default: "false", description: "Holds the cap half-depressed, shows a 3D spinning ring, sets aria-busy on the DOM mirror and blocks presses." },
    { name: "disabled", type: "boolean", default: "false", description: "Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation." },
    { name: "sound", type: "boolean", default: "true", description: "Plays CozySound press and release cues when wrapped in CozySoundProvider." },
    { name: "onPress", type: "() => void", default: "", description: "Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror)." },
    { name: "id", type: "string", default: "auto", description: "Stable control id for SpatialA11yMirror focus sync." },
  ],
  notes: [
    "Imports from `@0xtrou/cozy-ui/spatial` share the exact system version with `@0xtrou/cozy-ui` while adding zero Three.js footprint to 2D apps.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) with a rounded keyboard-only focus halo — never a square border on hover or pointer click.",
    "Supports Liquid Glass automatically via `data-material=\"glass\"` or `material=\"glass\"` (falling back to solid opaque surfaces under `prefers-reduced-transparency: reduce`).",
    "Press travel, glass press swell and spinner rotation automatically respect `prefers-reduced-motion`.",
  ],
};
