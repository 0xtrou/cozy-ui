# Spatial Panel

Sculpted 3D Cozy board for machine-mounted or beside-object telemetry and controls in WebGL, VR and AR scenes. Displays title, subtitle, tone-coded metrics, an optional close SpatialButton, child 3D controls mounted flush on its face, real depth occlusion and DOM accessibility mirroring.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-panel/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-panel`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| title / subtitle | `string` | – | Header title and optional subtitle shown above the divider. |
| metrics | `SpatialPanelMetric[]` | – | Up to four { label, value, tone? } rows (`normal | success | warning | danger`). |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D position and fixed-mode rotation. |
| size | `[number, number]` | `[0.92, 0.72]` | Physical [width, height] of the sculpted board in scene units. |
| anchor | `"surface" \| "beside"` | `"surface"` | Metadata tag indicating whether the board is flush on a machine or floating beside an object. |
| facing | `"fixed" \| "camera"` | `"fixed"` | Keep fixed rotation or rotate smoothly around Y to face the camera. |
| open | `boolean` | `true` | Controls visibility and SpatialA11yMirror registration. |
| onClose | `() => void` | – | When provided, mounts a 3D × SpatialButton in the top-right corner and a Close button in SpatialA11yMirror. |
| children | `ReactNode` | – | Child 3D controls (such as SpatialButton or SpatialGauge) mounted flush on the panel face. |
| id | `string` | `auto` | Stable id for the 3D group and SpatialA11yMirror region. |

The board mesh uses solid geometry with `depthTest: true`, so physical machines or walls cleanly occlude it when orbiting behind.

Embedded `SpatialButton` children automatically share `SpatialProvider` and `CozySoundProvider`.

### Example

```tsx
import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { CozySoundProvider } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
  SpatialPanel,
  SpatialProvider,
  useCozySpatialColors,
  type SpatialPanelMetric,
} from "@/spatial";

function PanelScene({
  open,
  facing,
  testing,
  metrics,
  onRunTest,
  onClose,
}: {
  open: boolean;
  facing: "fixed" | "camera";
  testing: boolean;
  metrics: SpatialPanelMetric[];
  onRunTest: () => void;
  onClose: () => void;
}) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine pedestal behind the panel */}
      <mesh position={[-0.78, 0.42, -0.18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.84, 28]} />
        <meshStandardMaterial color={colors.info} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.08, 1.3]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialPanel
        id="demo-valve-panel"
        title="Valve V-102"
        subtitle="Main manifold · Telemetry"
        metrics={metrics}
        position={[0.12, 0.54, 0.05]}
        size={[1.08, 0.86]}
        anchor="beside"
        facing={facing}
        open={open}
        onClose={onClose}
      >
        <SpatialButton
          id="demo-panel-cta"
          label={testing ? "Testing" : "Run test"}
          variant="reward"
          width={0.42}
          height={0.14}
          position={[0, -0.29, 0.01]}
          pending={testing}
          onPress={onRunTest}
        />
      </SpatialPanel>

      <SpatialOrbitControls target={[0, 0.48, 0]} minDistance={1.5} maxDistance={4.8} />
    </>
  );
}

export default function SpatialPanelDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [open, setOpen] = React.useState(true);
  const [facing, setFacing] = React.useState<"fixed" | "camera">("fixed");
  const [testing, setTesting] = React.useState(false);
  const [pressure, setPressure] = React.useState(5.6);

  React.useEffect(() => setMounted(true), []);

  const runTest = () => {
    if (testing) return;
    setTesting(true);
    setTimeout(() => {
      setPressure((p) => Number((p >= 8 ? 5.4 : p + 1.4).toFixed(1)));
      setTesting(false);
    }, 650);
  };

  const metrics: SpatialPanelMetric[] = [
    { label: "Pressure", value: `${pressure.toFixed(1)} bar`, tone: pressure >= 8 ? "danger" : pressure >= 6.8 ? "warning" : "success" },
    { label: "Flow rate", value: `${Math.round(pressure * 24)} L/m`, tone: "normal" },
    { label: "Seal status", value: testing ? "Checking…" : "Nominal", tone: testing ? "warning" : "success" },
  ];

  return (
    <CozySoundProvider>
      <SpatialProvider>
        <div className="grid w-full gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ToggleGroup
              type="single"
              value={facing}
              onValueChange={(v) => v && setFacing(v as "fixed" | "camera")}
              aria-label="Panel facing"
            >
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
              <ToggleGroupItem value="camera">Follow camera</ToggleGroupItem>
            </ToggleGroup>
            <Button size="sm" variant={open ? "secondary" : "default"} onClick={() => setOpen((o) => !o)}>
              {open ? "Close panel" : "Reopen panel"}
            </Button>
          </div>

          <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]">
            {mounted ? (
              <Canvas shadows dpr={[1, 2]} camera={{ position: [0.35, 0.72, 2.25], fov: 38 }}>
                <PanelScene
                  open={open}
                  facing={facing}
                  testing={testing}
                  metrics={metrics}
                  onRunTest={runTest}
                  onClose={() => setOpen(false)}
                />
              </Canvas>
            ) : (
              <div className="grid h-full place-items-center text-sm text-[var(--cz-text-muted)]">
                Loading 3D Cozy Spatial scene…
              </div>
            )}
          </div>
          <SpatialA11yMirror />
        </div>
      </SpatialProvider>
    </CozySoundProvider>
  );
}
```

### Source (spatial/components/spatial-panel.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useOptionalSpatialContext } from "../input";
import {
  createRoundedRectShape,
  drawRoundedRect,
  makeCanvasTexture,
  useCozySpatialColors,
} from "../theme";
import { SpatialButton } from "./spatial-button";

export type SpatialPanelMetric = {
  label: string;
  value: string;
  tone?: "normal" | "success" | "warning" | "danger";
};

export type SpatialPanelProps = {
  id?: string;
  title: string;
  subtitle?: string;
  metrics?: SpatialPanelMetric[];
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Physical size [width, height] in scene units (meters). */
  size?: [number, number];
  anchor?: "surface" | "beside";
  facing?: "fixed" | "camera";
  open?: boolean;
  onClose?: () => void;
  children?: React.ReactNode;
};

function panelFaceCanvas(
  title: string,
  subtitle: string | undefined,
  metrics: SpatialPanelMetric[] | undefined,
  colors: ReturnType<typeof useCozySpatialColors>,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, 640, 512);
  drawRoundedRect(ctx, 10, 10, 620, 492, 40);
  ctx.fillStyle = colors.surface;
  ctx.fill();

  const grad = ctx.createLinearGradient(0, 10, 0, 502);
  grad.addColorStop(0, "rgba(255,255,255,0.45)");
  grad.addColorStop(0.45, "rgba(255,255,255,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.06)");
  drawRoundedRect(ctx, 10, 10, 620, 492, 40);
  ctx.fillStyle = grad;
  ctx.fill();

  drawRoundedRect(ctx, 10, 10, 620, 492, 40);
  ctx.lineWidth = 10;
  ctx.strokeStyle = colors.outline;
  ctx.stroke();

  // Header divider
  ctx.beginPath();
  ctx.moveTo(36, 134);
  ctx.lineTo(604, 134);
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.surfaceWall;
  ctx.stroke();

  ctx.fillStyle = colors.text;
  ctx.font = "800 44px Nunito, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 40, 64, 460);

  if (subtitle) {
    ctx.fillStyle = colors.textMuted;
    ctx.font = "600 28px Nunito, system-ui, sans-serif";
    ctx.fillText(subtitle, 40, 106, 520);
  }

  // Metrics rows
  const rows = metrics ?? [];
  rows.slice(0, 4).forEach((m, i) => {
    const y = 166 + i * 64;
    drawRoundedRect(ctx, 36, y, 568, 52, 18);
    ctx.fillStyle = colors.surfaceSunken;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = colors.surfaceWall;
    ctx.stroke();

    ctx.fillStyle = colors.textMuted;
    ctx.font = "600 26px Nunito, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(m.label, 56, y + 27, 300);

    ctx.fillStyle =
      m.tone === "danger" ? colors.danger
      : m.tone === "warning" ? colors.rewardWall
      : m.tone === "success" ? colors.success
      : colors.text;
    ctx.font = "800 30px Nunito, system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(m.value, 582, y + 27, 230);
  });

  return canvas;
}

/** 3D Cozy rounded panel for machine-mounted or beside-object inspection, with real depth occlusion and close CTA. */
function SpatialPanel({
  id,
  title,
  subtitle,
  metrics,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  size = [0.92, 0.72],
  anchor = "surface",
  facing = "fixed",
  open = true,
  onClose,
  children,
}: SpatialPanelProps) {
  const autoId = React.useId();
  const panelId = id ?? `spatial-panel-${autoId}`;
  const colors = useCozySpatialColors();
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const hasClose = Boolean(onClose);
  const { camera } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const [w, h] = size;

  React.useEffect(() => {
    if (!open || !registerMirror || !unregisterMirror) return;
    registerMirror({
      id: panelId,
      kind: "panel",
      label: title,
      onClose: hasClose ? () => onCloseRef.current?.() : undefined,
    });
    return () => unregisterMirror(panelId);
  }, [open, panelId, title, hasClose, registerMirror, unregisterMirror]);

  const boardGeo = React.useMemo(() => {
    const shape = createRoundedRectShape(w, h, 0.06);
    return new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3 });
  }, [w, h]);

  React.useEffect(() => () => boardGeo.dispose(), [boardGeo]);

  const texture = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(panelFaceCanvas(title, subtitle, metrics, colors));
  }, [title, subtitle, metrics, colors]);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame(() => {
    if (facing === "camera" && groupRef.current) {
      groupRef.current.lookAt(camera.position.x, groupRef.current.position.y, camera.position.z);
    }
  });

  if (!open) return null;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={facing === "fixed" ? rotation : [0, 0, 0]}
      name={panelId}
      userData={{ spatialAnchor: anchor }}
    >
      {/* Solid 3D Cozy board housing with real depth occlusion */}
      <mesh geometry={boardGeo} castShadow receiveShadow>
        <meshStandardMaterial color={colors.outline} roughness={0.55} metalness={0.05} />
      </mesh>
      {texture && (
        <mesh position={[0, 0, 0.042]}>
          <planeGeometry args={[w * 0.96, h * 0.96]} />
          <meshBasicMaterial map={texture} transparent toneMapped={false} />
        </mesh>
      )}
      {onClose && (
        <SpatialButton
          id={`${panelId}-close`}
          label="×"
          variant="secondary"
          width={0.13}
          height={0.11}
          position={[w / 2 - 0.11, h / 2 - 0.1, 0.032]}
          onPress={onClose}
        />
      )}
      {/* Child 3D controls mount flush on the panel face */}
      <group position={[0, 0, 0.036]}>{children}</group>
    </group>
  );
}

export { SpatialPanel };
```

npm: `import { SpatialPanel } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).

Types: `import type { SpatialPanelMetric } from "@0xtrou/cozy-ui/spatial"`
