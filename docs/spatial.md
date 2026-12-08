# Cozy Spatial (3D / VR / AR)

@0xtrou/cozy-ui/spatialReact Three Fiber + WebXR · Shared system version

3D Cozy UI controls mounted directly on objects inside your WebGL, VR and AR scenes — shipped under `@0xtrou/cozy-ui/spatial` with shared versioning and zero Three.js footprint for 2D apps. Mouse, touch, VR controller rays and AR taps share one press/release/cancel rule set and a synchronized keyboard/screen-reader DOM mirror.

Interactive Pump Station Demo

Try the 3D Test button mounted on the pump body, watch the 3D gauge needle and 2D time-series chart update together, orbit behind the pump for real occlusion, and switch between Desktop 3D, VR and AR placement.

[Open Pump Station Demo →](https://framework.solo.engineer/cozy-ui/demos/pump-station/)

## Spatial controls

- **SpatialButton**3D / XR: 3D Cozy plastic button mesh + dedicated hit area that depresses physically along its local -Z axis on press, with hover/focus rim, pending 3D spinner, disabled state and optional CozySound click.: `label``variant``position``rotation``travel``pending``disabled``onPress`

- **SpatialLabel**3D / XR: High-DPI 3D anchor pill that either faces the camera (billboard) or keeps a fixed angle, with occlusion rules (depth, hide or fade) when scene geometry blocks the view.: `text``subtitle``position``facing``occlusion``selected``tone`

- **SpatialPanel**3D / XR: Sculpted 3D Cozy board with title, metrics, embedded SpatialButton CTAs and close button — mounted flush on a machine or floating beside the selected object, with real depth occlusion.: `title``subtitle``metrics``size``anchor``facing``open``onClose`

- **SpatialGauge**3D / XR: 3D beveled circular dial with high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout and a spring-driven 3D needle.: `label``value``min``max``unit``zones``position``radius`

## Three modes, one callback

| Mode | Input & Spatial behavior | Accessibility |
|---|---|---|
| **Desktop 3D** | Mouse & touch pointer events + Three.js `OrbitControls` (automatically pauses orbit while pressing a 3D control). | `SpatialA11yMirror` mirrors every 3D button, gauge and panel into keyboard-focusable DOM controls. |
| **VR** | WebXR immersive-vr session via `@react-three/xr` controller rays driving the exact same `useSpatialControl` state machine. | Generous hit colliders, oblique-readable high-DPI textures and shared callbacks. |
| **AR** | `SpatialArPlacementRig` preview reticle → tap to place UI cluster in space → reposition anytime, with desktop tabletop preview fallback. | Live region announces placement and telemetry updates. |

## Install

Cozy Spatial ships inside `@0xtrou/cozy-ui` under the `/spatial` subpath, keeping 2D apps completely free of Three.js:

Terminal:

```bash
npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr
# or copy the source via the shadcn GitHub Registry
npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-button Cozy-UI-Framework/cozy-ui/spatial-gauge Cozy-UI-Framework/cozy-ui/spatial-label Cozy-UI-Framework/cozy-ui/spatial-panel
```

PumpControls.tsx:

```tsx
import { Canvas } from "@react-three/fiber"
import { CozySoundProvider } from "@0xtrou/cozy-ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialGauge,
  SpatialLabel,
  SpatialPanel,
  SpatialOrbitControls,
} from "@0xtrou/cozy-ui/spatial"

export function PumpControls({ pressure, testing, onTest }: Props) {
  return (
    <CozySoundProvider>
      <SpatialProvider>
        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>
          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />
          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />
          <SpatialLabel text="V-102" position={[0.95, 0.96, 0.04]} facing="camera" occlusion="hide" />
          <SpatialOrbitControls />
        </Canvas>
        <SpatialA11yMirror />
      </SpatialProvider>
    </CozySoundProvider>
  )
}
```

Docs: https://framework.solo.engineer/cozy-ui/docs/spatial/
