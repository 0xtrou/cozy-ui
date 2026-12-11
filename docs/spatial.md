# Cozy Spatial (3D / VR / AR)

@0xtrou/cozy-ui/spatialReact Three Fiber + WebXR · Shared system versionPlastic & Liquid Glass

3D Cozy UI controls mounted directly on objects inside your WebGL, VR and AR scenes — shipped inside `@0xtrou/cozy-ui/spatial` with shared system versioning, automatic [Liquid Glass](https://framework.solo.engineer/cozy-ui/docs/materials/#spatial-glass) support (`data-material="glass"`), and zero Three.js footprint for 2D apps. Mouse, touch, VR controller rays and AR taps share one press/release/cancel rule set and a synchronized keyboard/screen-reader DOM mirror.

Interactive Pump Station Playground

Try the 3D Test button mounted on the pump body, watch the 3D gauge needle and 2D time-series chart update together, orbit behind the pump for real occlusion, and switch between Desktop 3D, VR and AR placement.

[Open Pump Station →](https://framework.solo.engineer/cozy-ui/demos/pump-station/)

## Spatial components

### Components

- **SpatialButton**3D / XR: 3D Cozy plastic button mesh + dedicated hit area that depresses physically along its local -Z axis on press, with hover/focus rim, pending 3D spinner, disabled state and optional CozySound click.: `label``variant``position``rotation``travel``pending``disabled``onPress`

- **SpatialLabel**3D / XR: High-DPI 3D anchor pill that either faces the camera (billboard) or keeps a fixed angle, with occlusion rules (depth, hide or fade) when scene geometry blocks the view.: `text``subtitle``position``facing``occlusion``selected``tone`

- **SpatialPanel**3D / XR: Sculpted 3D Cozy board with title, metrics, embedded SpatialButton CTAs and close button — mounted flush on a machine or floating beside the selected object, with real depth occlusion.: `title``subtitle``metrics``size``anchor``facing``open``onClose`

- **SpatialGauge**3D / XR: 3D beveled circular dial with high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout and a spring-driven 3D needle.: `label``value``min``max``unit``zones``position``radius`

### Forms

- **SpatialCheckbox**3D / XR: The kit's checkbox with real depth: a well that turns into a raised success block carrying the check mark, with the kit's jelly and stamp animations.: `label``checked``defaultChecked``onCheckedChange``disabled``size`

- **SpatialSwitch**3D / XR: The kit's switch with real depth: a jewel thumb sliding across its well, with pending, error and disabled states.: `label``checked``onCheckedChange``pending``error``disabled``size`

- **SpatialRadioGroup**3D / XR: Round wells in a row or a column, the chosen one holding the success jewel. One keyboard tab stop with arrow keys.: `label``value``onValueChange``orientation``gap``disabled`

- **SpatialToggleGroup**3D / XR: A sunken tray of keys that stay pressed in while chosen: one choice or several, laid out from their labels.: `label``type``value``onValueChange``gap``disabled`

- **SpatialSlider**3D / XR: A sunken track with a reward-coloured run and a jewel thumb to drag, click or step with the keyboard.: `label``value``min``max``step``onValueChange``pending``error``disabled``width`

- **SpatialInput**3D / XR: A field of one line to type in: press in it, drag to select, double click for a word.: `label``value``defaultValue``onValueChange``placeholder``masked``invalid``disabled``width`

- **SpatialTextarea**3D / XR: A field of several lines: the text wraps, Up and Down move by lines, a wheel scrolls it when it is full.: `label``value``defaultValue``onValueChange``placeholder``invalid``disabled``width``height`

### Overlays

- **SpatialTooltip**3D / XR: The kit's tooltip in depth: a wooden tag with a real pointer, standing off what it explains.: `content``side``open``delay`

### Feedback

- **SpatialProgress**3D / XR: The kit's progress with real depth: a fill that springs along a sunken tube, stripes rolling across it.: `label``value``max``tone``size``pending``error`

### Props & camera

- **SpatialTree**3D / XR: A round, cozy tree for the background of a scene, in three palette greens, with an optional breeze.: `tone``sway``scale``position``t`

- **SpatialCameraPath**3D / XR: A keyframed camera: shots eased between, a portrait pull-back and shake impulses, all functions of time.: `keys``t``shakes``portrait``loop``enabled`

## Three modes, one callback

| Mode | Input & Spatial behavior | Accessibility |
|---|---|---|
| **Desktop 3D** | Mouse & touch pointer events + Three.js `OrbitControls` (automatically pauses orbit while pressing a 3D control). | `SpatialA11yMirror` mirrors every 3D button, gauge and panel into keyboard-focusable DOM controls. |
| **VR** | WebXR immersive-vr session via `@react-three/xr` controller rays driving the exact same `useSpatialControl` state machine. | Generous hit colliders, oblique-readable high-DPI textures and shared callbacks. |
| **AR** | `SpatialArPlacementRig` preview reticle → tap to place UI cluster in space → reposition anytime, with desktop tabletop preview fallback. | Live region announces placement and telemetry updates. |

## Usage

For npm and shadcn GitHub Registry setup steps, see the unified [Installation guide](https://framework.solo.engineer/cozy-ui/docs/installation/#spatial). Once installed, mount spatial controls directly inside your React Three Fiber `<Canvas>`:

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
