# Spatial Gauge

3D Cozy beveled circular dial mounted in WebGL, VR and AR scenes. Features a cylindrical Cozy housing, high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout, spring-driven 3D needle and accessible meter DOM mirror.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-gauge/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-gauge`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import type { GaugeZone } from "@0xtrou/cozy-ui"
import { SpatialProvider, SpatialA11yMirror, SpatialGauge, SpatialOrbitControls } from "@0xtrou/cozy-ui/spatial"

const zones: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
]

<SpatialProvider>
  <Canvas shadows camera={{ position: [0.4, 0.6, 1.85], fov: 38 }}>
    <SpatialGauge
      label="PRESSURE"
      value={pressure}
      min={0}
      max={10}
      unit="bar"
      zones={zones}
      position={[0, 0.46, 0]}
      radius={0.34}
    />
    <SpatialOrbitControls />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | – | Caption shown beneath the numeric readout and used as the meter's aria-label. |
| value | `number` | – | Current reading (clamped between min and max). |
| min / max | `number` | `0 / 10` | Scale range mapped across the 270° dial sweep. |
| unit | `string` | `"bar"` | Unit suffix displayed next to the label and announced in aria-valuetext. |
| zones | `GaugeZone[]` | – | { from, to, tone } threshold colour arcs (`primary | success | warning | danger | info`). |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: solid Cozy housing or Liquid Glass crystal bezel with glossy cover lens over the 3D needle. |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D position and Euler rotation of the dial housing. |
| radius | `number` | `0.24` | Outer dial radius in scene units (meters). |
| id | `string` | `auto` | Stable id registered with SpatialA11yMirror as a `role="meter"` element. |

Shares the `GaugeZone` type with the 2D `Gauge` component so your 2D HUD and 3D machine dials use one threshold configuration.

Under `prefers-reduced-motion`, the 3D needle snaps directly to the target value without spring damping.

### Example

```tsx
import * as React from "react";
import { Canvas } from "@react-three/fiber";
import type { GaugeZone } from "@/components/ui/gauge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  SpatialA11yMirror,
  SpatialGauge,
  SpatialOrbitControls,
  SpatialProvider,
  useCozySpatialColors,
  type CozySpatialMaterial,
} from "@/spatial";

const ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
];

function GaugeScene({ value }: { value: number }) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine faceplate holding the 3D gauge */}
      <mesh position={[0, 0.45, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 1.05, 0.16]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.08, 0.9]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialGauge
        id="demo-pressure-gauge"
        label="PRESSURE"
        value={value}
        min={0}
        max={10}
        unit="bar"
        zones={ZONES}
        position={[0, 0.46, 0.02]}
        radius={0.34}
      />

      <SpatialOrbitControls target={[0, 0.45, 0]} minDistance={1.35} maxDistance={4.4} />
    </>
  );
}

export default function SpatialGaugeDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [material, setMaterial] = React.useState<CozySpatialMaterial | undefined>(undefined);
  const [pressure, setPressure] = React.useState(5.4);
  const theme = useCozySpatialColors(material);

  React.useEffect(() => setMounted(true), []);

  return (
    <SpatialProvider material={material}>
      <div className="grid w-full gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Label className="cursor-pointer">
            <Switch
              checked={theme.material === "glass"}
              onCheckedChange={(on) => setMaterial(on ? "glass" : "plastic")}
            />{" "}
            Liquid Glass
          </Label>
          <div className="min-w-[160px] flex-1">
            <Slider
              value={[pressure]}
              min={0}
              max={10}
              step={0.1}
              aria-label="Pressure in bar"
              onValueChange={([v]) => setPressure(v)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setPressure(2.4)}>2.4 bar</Button>
            <Button size="sm" variant="reward" onClick={() => setPressure(7.2)}>7.2 bar</Button>
            <Button size="sm" variant="destructive" onClick={() => setPressure(9.3)}>9.3 bar</Button>
          </div>
        </div>

        <div
          data-slot="spatial-stage"
          className="relative h-[340px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]"
        >
          {mounted ? (
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0.42, 0.62, 1.85], fov: 38 }}>
              <GaugeScene value={pressure} />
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
  );
}
```

### Source (spatial/components/spatial-gauge.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { GaugeZone } from "@/components/ui/gauge";
import { useOptionalSpatialContext } from "../input";
import {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  makeCanvasTexture,
  prefersReducedMotion,
  useCozySpatialColors,
  type CozySpatialColors,
  type CozySpatialMaterial,
} from "../theme";

export type SpatialGaugeProps = {
  id?: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  zones?: GaugeZone[];
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
};

const START_DEG = -135;
const SWEEP_DEG = 270;

function gaugeFaceCanvas(
  value: number,
  min: number,
  max: number,
  unit: string | undefined,
  label: string,
  zones: GaugeZone[] | undefined,
  colors: CozySpatialColors,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = 256;
  const cy = 256;
  const r = 236;
  const glass = colors.isGlass;
  const swatch = computeSpatialGlassSwatch(colors, "surface");

  ctx.clearRect(0, 0, 512, 512);

  // Dial background: solid plastic face or frosted Liquid Glass dial
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = glass ? colorWithAlpha(swatch.tintHex, colors.reducedTransparency ? 1 : 0.82) : colors.surface;
  ctx.fill();

  if (glass) {
    const sheen = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sheen.addColorStop(0, colors.scheme === "dark" ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.5)");
    sheen.addColorStop(0.45, "rgba(255,255,255,0.03)");
    sheen.addColorStop(1, "rgba(255,255,255,0.12)");
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = sheen;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = swatch.rimRgba;
    ctx.stroke();
  } else {
    ctx.lineWidth = 14;
    ctx.strokeStyle = colors.outline;
    ctx.stroke();
  }

  const deg2rad = (d: number) => ((d - 90) * Math.PI) / 180;

  // Base scale track
  ctx.beginPath();
  ctx.arc(cx, cy, 184, deg2rad(START_DEG), deg2rad(START_DEG + SWEEP_DEG));
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.strokeStyle = glass
    ? colorWithAlpha(colors.surfaceSunken, colors.scheme === "dark" ? 0.6 : 0.68)
    : colors.surfaceSunken;
  ctx.stroke();

  // Threshold colour zones
  const toneColor = (t: GaugeZone["tone"]) =>
    t === "success" ? colors.successBright
    : t === "warning" ? colors.reward
    : t === "danger" ? colors.danger
    : t === "info" ? colors.info
    : colors.primary;

  for (const z of zones ?? []) {
    const a0 = START_DEG + ((Math.max(min, z.from) - min) / (max - min || 1)) * SWEEP_DEG;
    const a1 = START_DEG + ((Math.min(max, z.to) - min) / (max - min || 1)) * SWEEP_DEG;
    if (a1 <= a0) continue;
    ctx.beginPath();
    ctx.arc(cx, cy, 184, deg2rad(a0), deg2rad(a1));
    ctx.lineWidth = 26;
    ctx.lineCap = "butt";
    ctx.strokeStyle = toneColor(z.tone);
    ctx.stroke();
  }

  // Major & minor ticks + bold oblique-readable scale numbers
  const major = 5;
  for (let i = 0; i <= (major - 1) * 2; i++) {
    const t = i / ((major - 1) * 2);
    const deg = START_DEG + t * SWEEP_DEG;
    const rad = deg2rad(deg);
    const isMajor = i % 2 === 0;
    const rOuter = 168;
    const rInner = isMajor ? 140 : 154;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.lineWidth = isMajor ? 7 : 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = glass ? colors.text : colors.outline;
    ctx.stroke();

    if (isMajor) {
      const val = Math.round((min + t * (max - min)) * 10) / 10;
      ctx.fillStyle = colors.text;
      ctx.font = "800 32px Nunito, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(val), cx + Math.cos(rad) * 110, cy + Math.sin(rad) * 110);
    }
  }

  // Large high-contrast numeric readout readable at oblique viewing angles
  const rounded = (Math.round(value * 10) / 10).toFixed(1);
  ctx.fillStyle = colors.text;
  ctx.font = "900 72px Nunito, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(rounded, cx, 354);

  ctx.fillStyle = colors.textMuted;
  ctx.font = "800 30px Nunito, system-ui, sans-serif";
  ctx.fillText(unit ? `${unit} · ${label}` : label, cx, 412, 340);

  return canvas;
}

/** 3D Cozy circular gauge supporting tactile plastic & Liquid Glass crystal bezel, oblique-readable dial and spring 3D needle. */
function SpatialGauge({
  id,
  label,
  value,
  min = 0,
  max = 10,
  unit = "bar",
  zones,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.24,
}: SpatialGaugeProps) {
  const autoId = React.useId();
  const gaugeId = id ?? `spatial-gauge-${autoId}`;
  const colors = useCozySpatialColors(material);
  const glass = colors.isGlass;
  const glassSwatch = React.useMemo(() => computeSpatialGlassSwatch(colors, "surface"), [colors]);
  const spatial = useOptionalSpatialContext();
  const registerMirror = spatial?.registerMirror;
  const unregisterMirror = spatial?.unregisterMirror;
  const needleRef = React.useRef<THREE.Group>(null);
  const currentAngle = React.useRef(0);

  const clamped = Math.min(max, Math.max(min, value));
  const roundedReadout = Math.round(clamped * 10) / 10;
  const ratio = max === min ? 0 : (clamped - min) / (max - min);
  // Three.js Z rotation is CCW; gauge sweeps CW from +135° to -135°.
  const targetRad = ((-START_DEG - ratio * SWEEP_DEG) * Math.PI) / 180;

  React.useEffect(() => {
    if (!registerMirror || !unregisterMirror) return;
    registerMirror({
      id: gaugeId,
      kind: "gauge",
      label,
      value: roundedReadout,
      min,
      max,
      unit,
    });
    return () => unregisterMirror(gaugeId);
  }, [gaugeId, label, roundedReadout, min, max, unit, registerMirror, unregisterMirror]);

  const texture = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(gaugeFaceCanvas(roundedReadout, min, max, unit, label, zones, colors));
  }, [roundedReadout, min, max, unit, label, zones, colors]);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame((_, delta) => {
    if (!needleRef.current) return;
    if (prefersReducedMotion()) {
      currentAngle.current = targetRad;
    } else {
      currentAngle.current += (targetRad - currentAngle.current) * Math.min(1, delta * 9);
    }
    needleRef.current.rotation.z = currentAngle.current;
  });

  return (
    <group position={position} rotation={rotation} name={gaugeId}>
      {/* Outer beveled Cozy housing (plastic drum or glossy Liquid Glass bezel) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={!glass} receiveShadow>
        <cylinderGeometry args={[radius * 1.08, radius * 1.12, 0.065, 40]} />
        {glass ? (
          <meshPhysicalMaterial
            color={glassSwatch.tintHex}
            transparent
            opacity={0.78}
            roughness={0.1}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.06}
            ior={1.45}
            reflectivity={0.92}
          />
        ) : (
          <meshStandardMaterial color={colors.outline} roughness={0.48} metalness={0.08} />
        )}
      </mesh>
      <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 1.02, radius * 1.02, 0.055, 40]} />
        {glass ? (
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={colors.scheme === "dark" ? 0.24 : 0.42}
            roughness={0.08}
            clearcoat={1}
          />
        ) : (
          <meshStandardMaterial color={colors.surfaceWall} roughness={0.42} />
        )}
      </mesh>

      {/* High-contrast dial face */}
      {texture && (
        <mesh position={[0, 0, 0.041]} renderOrder={1}>
          <circleGeometry args={[radius * 0.96, 48]} />
          <meshBasicMaterial map={texture} transparent={glass} depthWrite={!glass} toneMapped={false} />
        </mesh>
      )}

      {/* Real 3D tapered needle pivoting cleanly over the dial */}
      <group ref={needleRef} position={[0, 0, 0.052]}>
        <mesh position={[0, radius * 0.3, 0]}>
          <boxGeometry args={[radius * 0.075, radius * 0.66, 0.014]} />
          <meshStandardMaterial color={colors.danger} roughness={0.32} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.14, radius * 0.15, 0.022, 24]} />
          <meshStandardMaterial color={colors.outline} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.065, radius * 0.065, 0.012, 16]} />
          <meshStandardMaterial color={colors.surfaceTop} roughness={0.3} />
        </mesh>
      </group>

      {/* Subtle watch-crystal glass lens over the needle in Liquid Glass mode */}
      {glass && (
        <mesh position={[0, 0, 0.066]} renderOrder={3}>
          <circleGeometry args={[radius * 0.96, 48]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={colors.scheme === "dark" ? 0.12 : 0.16}
            roughness={0.05}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.04}
            ior={1.5}
            reflectivity={0.95}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export { SpatialGauge };
```

npm: `import { SpatialGauge } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
