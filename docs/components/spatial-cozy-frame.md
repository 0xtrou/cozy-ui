# Spatial Cozy Frame

3D Cozy frame, the CozyFrame of the kit in depth: it sets the clock time of every moment and time-driven piece beneath it, so a scene is drawn at one time, the same at every render. Give it a time from a slider, from a video frame, or from your own timeline. Its children are the moment pieces (the cut-in, the skill charge, the victory banner, the scoreboard's bump, the combo's pop), and any piece with its own `t` keeps it.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-cozy-frame/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-cozy-frame`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialCozyFrame, SpatialCutIn, SpatialProvider } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.3, 1.9], fov: 38 }}>
    <SpatialCozyFrame time={t}>
      <SpatialCutIn title="PETAL BURST!" tone="reward" />
    </SpatialCozyFrame>
  </Canvas>
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| time | `number` | – | The time in seconds the pieces beneath draw at. A piece with its own `t` keeps it. |
| children | `ReactNode` | – | The pieces drawn at this time. |

A CozyFrame outside the canvas cannot drive a piece inside it: React context does not cross an R3F `<Canvas>`. So the frame is put inside the canvas, around the pieces, as this page does; a CozyFrame of the 2D page wrapped round a canvas does not reach them.

Under `prefers-reduced-motion` a piece with no time of its own shows its settled state, but a frame draws the time it is given: the render is the same picture on every machine, as the 2D CozyFrame is.

The frame is the kit's SpatialClock (the same component, under the name the 2D page uses), so a piece sees one time whether it is wrapped in a frame or a clock.

### Example

```tsx
import * as React from "react";
import { SpatialCozyFrame, SpatialCutIn, SpatialSlider } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The slider counts hundredths of a second: 0 to 2 s. */
const HUNDREDTHS = 200;

export default function SpatialCozyFrameDemo() {
  const [time, setTime] = React.useState(0.5);
  return (
    <SpatialDemoFrame
      status={`The frame at ${time.toFixed(2)} s: the cut-in is drawn at that time, and the same time draws the same picture.`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <SpatialSlider id="demo-cozy-frame-time" label="Time" value={Math.round(time * 100)} min={0} max={HUNDREDTHS} step={1} onValueChange={(value) => setTime(value / 100)} width={1} position={[0, 0.62, 0.02]} />
      <SpatialCozyFrame time={time}>
        <SpatialCutIn title="PETAL BURST!" tone="reward" />
      </SpatialCozyFrame>
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-cozy-frame.tsx)

```tsx
import { SpatialClock } from "../clock";
const SpatialCozyFrame = SpatialClock;
export { SpatialCozyFrame };
```

npm: `import { SpatialCozyFrame } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
