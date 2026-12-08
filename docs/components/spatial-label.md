# Spatial Label

High-DPI 3D Cozy anchor pill pinned to objects in WebGL, VR and AR scenes. Supports camera billboarding or fixed orientation, deterministic occlusion rules (hide, fade or depth) when geometry blocks the view, status tones and click selection.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-label/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-label`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
import { SpatialLabel, SpatialOrbitControls } from "@0xtrou/cozy-ui/spatial"

<Canvas camera={{ position: [0.6, 0.9, 2.5], fov: 40 }}>
  {/* Mark solid scene meshes with userData.spatialOccluder for hide/fade occlusion */}
  <mesh position={[0, 0.45, 0]} userData={{ spatialOccluder: true }}>
    <boxGeometry args={[1, 0.9, 0.6]} />
    <meshStandardMaterial color="#c9a979" />
  </mesh>

  <SpatialLabel
    text="V-102"
    subtitle="5.8 bar · Open"
    position={[0, 0.8, 0.45]}
    facing="camera"
    occlusion="hide"
    tone="reward"
    selected={selectedId === "V-102"}
    onSelect={() => setSelectedId("V-102")}
  />
  <SpatialOrbitControls />
</Canvas>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| text | `string` | – | Primary label text rendered on the Cozy pill. |
| subtitle | `string` | – | Optional second line for status, value or unit telemetry. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: raised Cozy plastic pill or translucent frosted Liquid Glass capsule. |
| position / rotation | `[number, number, number]` | `[0, 0, 0]` | 3D anchor position and fixed-mode Euler rotation. |
| facing | `"camera" \| "fixed"` | `"camera"` | Billboard toward the active camera or stay locked to rotation. |
| occlusion | `"depth" \| "hide" \| "fade"` | `"hide"` | Depth-buffer occlusion, raycast hide behind spatialOccluder meshes, or fade to 22% opacity. |
| tone | `"surface" \| "primary" \| "reward" \| "success" \| "danger" \| "info"` | `"surface"` | Status dot and selected border accent tone from the active Cozy palette. |
| selected | `boolean` | `false` | Emphasises the pill outline with the tone accent colour. |
| width / height | `number` | `0.54 / auto` | Physical pill size in scene units (height auto-sizes for subtitle). |
| onSelect | `() => void` | – | Called when the user clicks or taps the 3D label. |

Set `userData={{ spatialOccluder: true }}` on machine housings or walls so `occlusion="hide"` and `occlusion="fade"` raycast cleanly against them.

Colors read from `--cz-*` CSS variables and update automatically across all five Cozy palettes including Lantern dark.

### Example

```tsx
import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  SpatialLabel,
  SpatialOrbitControls,
  SpatialProvider,
  useCozySpatialColors,
  type CozySpatialMaterial,
  type SpatialLabelFacing,
  type SpatialLabelOcclusion,
} from "@/spatial";

function LabelScene({
  facing,
  occlusion,
  selected,
  onSelect,
}: {
  facing: SpatialLabelFacing;
  occlusion: SpatialLabelOcclusion;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[3, 4, 3.2]} intensity={1.1} castShadow />

      {/* Central machine housing marked as a spatialOccluder for hide/fade occlusion */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow userData={{ spatialOccluder: true }}>
        <boxGeometry args={[0.96, 0.86, 0.62]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.3, 0.08, 1.5]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialLabel
        text="V-101 Intake"
        subtitle="3.4 bar · Open"
        position={[-0.78, 0.72, 0.24]}
        facing={facing}
        occlusion={occlusion}
        tone="info"
        selected={selected === "V-101"}
        onSelect={() => onSelect("V-101")}
      />
      <SpatialLabel
        text="Pump Core"
        subtitle="5.8 bar · Active"
        position={[0, 0.78, 0.46]}
        facing={facing}
        occlusion={occlusion}
        tone="reward"
        selected={selected === "PUMP"}
        onSelect={() => onSelect("PUMP")}
      />
      <SpatialLabel
        text="V-103 Bypass"
        subtitle="Rear manifold"
        position={[0.76, 0.54, -0.34]}
        rotation={[0, Math.PI, 0]}
        facing={facing}
        occlusion={occlusion}
        tone="success"
        selected={selected === "V-103"}
        onSelect={() => onSelect("V-103")}
      />

      <SpatialOrbitControls target={[0, 0.48, 0]} minDistance={1.6} maxDistance={5.2} />
    </>
  );
}

export default function SpatialLabelDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [material, setMaterial] = React.useState<CozySpatialMaterial | undefined>(undefined);
  const [facing, setFacing] = React.useState<SpatialLabelFacing>("camera");
  const [occlusion, setOcclusion] = React.useState<SpatialLabelOcclusion>("hide");
  const [selected, setSelected] = React.useState("PUMP");
  const theme = useCozySpatialColors(material);

  React.useEffect(() => setMounted(true), []);

  return (
    <SpatialProvider material={material}>
      <div className="grid w-full gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <Label className="cursor-pointer">
              <Switch
                checked={theme.material === "glass"}
                onCheckedChange={(on) => setMaterial(on ? "glass" : "plastic")}
              />{" "}
              Liquid Glass
            </Label>
            <ToggleGroup
              type="single"
              value={facing}
              onValueChange={(v) => v && setFacing(v as SpatialLabelFacing)}
              aria-label="Label facing"
            >
              <ToggleGroupItem value="camera">Camera</ToggleGroupItem>
              <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup
              type="single"
              value={occlusion}
              onValueChange={(v) => v && setOcclusion(v as SpatialLabelOcclusion)}
              aria-label="Occlusion mode"
            >
              <ToggleGroupItem value="hide">Hide</ToggleGroupItem>
              <ToggleGroupItem value="fade">Fade</ToggleGroupItem>
              <ToggleGroupItem value="depth">Depth</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <Badge variant="outline">Selected: {selected} · Drag to orbit behind block</Badge>
        </div>

        <div
          data-slot="spatial-stage"
          className="relative h-[340px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]"
        >
          {mounted ? (
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0.65, 0.92, 2.55], fov: 40 }}>
              <LabelScene
                facing={facing}
                occlusion={occlusion}
                selected={selected}
                onSelect={setSelected}
              />
            </Canvas>
          ) : (
            <div className="grid h-full place-items-center text-sm text-[var(--cz-text-muted)]">
              Loading 3D Cozy Spatial scene…
            </div>
          )}
        </div>
      </div>
    </SpatialProvider>
  );
}
```

### Source (spatial/components/spatial-label.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  drawRoundedRect,
  makeCanvasTexture,
  useCozySpatialColors,
  type CozySpatialColors,
  type CozySpatialMaterial,
} from "../theme";

export type SpatialLabelFacing = "camera" | "fixed";
export type SpatialLabelOcclusion = "depth" | "hide" | "fade";

export type SpatialLabelProps = {
  text: string;
  subtitle?: string;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  facing?: SpatialLabelFacing;
  /** How the label behaves when scene geometry lies between it and the camera. */
  occlusion?: SpatialLabelOcclusion;
  selected?: boolean;
  tone?: "surface" | "primary" | "reward" | "success" | "danger" | "info";
  width?: number;
  height?: number;
  onSelect?: () => void;
};

function labelCanvas(
  text: string,
  subtitle: string | undefined,
  colors: CozySpatialColors,
  accent: string,
  selected: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = subtitle ? 192 : 140;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const h = canvas.height;
  const glass = colors.isGlass;
  ctx.clearRect(0, 0, 512, h);

  if (glass) {
    const swatch = computeSpatialGlassSwatch(colors, "surface");
    const r = (h - 32) / 2;

    // Soft floating glass shadow (replaces heavy solid wall shadow)
    drawRoundedRect(ctx, 18, 20, 476, h - 32, r);
    ctx.fillStyle = colors.scheme === "dark" ? "rgba(0, 0, 0, 0.34)" : "rgba(0, 0, 0, 0.14)";
    ctx.fill();

    // Translucent frosted glass pill fill
    drawRoundedRect(ctx, 16, 10, 480, h - 32, r);
    ctx.fillStyle = swatch.fillRgba;
    ctx.fill();

    // Luminous top liquid sheen
    const sheen = ctx.createLinearGradient(0, 10, 0, h - 22);
    sheen.addColorStop(0, colors.scheme === "dark" ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.52)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.04)");
    sheen.addColorStop(1, "rgba(255,255,255,0.12)");
    drawRoundedRect(ctx, 16, 10, 480, h - 32, r);
    ctx.fillStyle = sheen;
    ctx.fill();

    // Crisp specular inner glass rim
    drawRoundedRect(ctx, 19, 13, 474, h - 38, Math.max(8, r - 3));
    ctx.lineWidth = selected ? 8 : 4;
    ctx.strokeStyle = selected ? accent : swatch.rimRgba;
    ctx.stroke();

    // Subtle hairline outer ring
    drawRoundedRect(ctx, 16, 10, 480, h - 32, r);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = selected ? colorWithAlpha(accent, 0.75) : swatch.hairlineRgba;
    ctx.stroke();
  } else {
    // Cozy drop wall shadow
    drawRoundedRect(ctx, 16, 22, 480, h - 32, 34);
    ctx.fillStyle = colors.outline;
    ctx.fill();

    // Raised Cozy pill face
    drawRoundedRect(ctx, 16, 10, 480, h - 32, 34);
    ctx.fillStyle = colors.surface;
    ctx.fill();

    const sheen = ctx.createLinearGradient(0, 10, 0, h - 22);
    sheen.addColorStop(0, "rgba(255,255,255,0.45)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0)");
    sheen.addColorStop(1, "rgba(0,0,0,0.08)");
    drawRoundedRect(ctx, 16, 10, 480, h - 32, 34);
    ctx.fillStyle = sheen;
    ctx.fill();

    drawRoundedRect(ctx, 16, 10, 480, h - 32, 34);
    ctx.lineWidth = selected ? 12 : 8;
    ctx.strokeStyle = selected ? accent : colors.outline;
    ctx.stroke();
  }

  // Status dot on left
  ctx.beginPath();
  ctx.arc(58, (h - 12) / 2, 14, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = glass ? 3 : 4;
  ctx.strokeStyle = glass ? "rgba(255,255,255,0.75)" : colors.outline;
  ctx.stroke();

  ctx.fillStyle = colors.text;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  if (subtitle) {
    ctx.font = "800 50px Nunito, system-ui, sans-serif";
    ctx.fillText(text, 92, 68, 386);
    ctx.font = "600 34px Nunito, system-ui, sans-serif";
    ctx.globalAlpha = 0.82;
    ctx.fillText(subtitle, 92, 126, 386);
    ctx.globalAlpha = 1;
  } else {
    ctx.font = "800 54px Nunito, system-ui, sans-serif";
    ctx.fillText(text, 92, (h - 12) / 2, 386);
  }
  return canvas;
}

/** 3D Cozy anchor label supporting plastic & Liquid Glass, camera billboard or fixed angle, and deterministic occlusion. */
function SpatialLabel({
  text,
  subtitle,
  material,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  facing = "camera",
  occlusion = "hide",
  selected = false,
  tone = "surface",
  width = 0.54,
  height,
  onSelect,
}: SpatialLabelProps) {
  const colors = useCozySpatialColors(material);
  const { camera, scene } = useThree();
  const groupRef = React.useRef<THREE.Group>(null);
  const matRef = React.useRef<THREE.MeshBasicMaterial>(null);
  const raycaster = React.useMemo(() => new THREE.Raycaster(), []);
  const worldPos = React.useMemo(() => new THREE.Vector3(), []);
  const dir = React.useMemo(() => new THREE.Vector3(), []);
  const frameCounter = React.useRef(0);

  const resolvedHeight = height ?? (subtitle ? 0.2 : 0.15);
  const accent =
    tone === "primary" ? colors.primary
    : tone === "reward" ? colors.reward
    : tone === "success" ? colors.successBright
    : tone === "danger" ? colors.danger
    : tone === "info" ? colors.info
    : colors.ring;

  const texture = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(labelCanvas(text, subtitle, colors, accent, selected));
  }, [text, subtitle, colors, accent, selected]);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame(() => {
    const grp = groupRef.current;
    if (!grp) return;
    if (facing === "camera") {
      grp.quaternion.copy(camera.quaternion);
    }

    if (occlusion === "depth" || !matRef.current) return;
    // Raycast against scene occluders every 4 frames to determine visibility cleanly.
    frameCounter.current++;
    if (frameCounter.current % 4 !== 0) return;

    grp.getWorldPosition(worldPos);
    dir.copy(worldPos).sub(camera.position);
    const dist = dir.length();
    if (dist < 0.05) return;
    dir.normalize();
    raycaster.set(camera.position, dir);
    raycaster.near = 0.05;
    raycaster.far = dist - 0.08;

    const occluders: THREE.Object3D[] = [];
    scene.traverse((obj) => {
      if (obj.userData?.spatialOccluder) occluders.push(obj);
    });
    const hits = occluders.length ? raycaster.intersectObjects(occluders, false) : [];
    const occluded = hits.length > 0;
    if (occlusion === "hide") {
      grp.visible = !occluded;
    } else if (occlusion === "fade") {
      grp.visible = true;
      matRef.current.opacity = occluded ? 0.22 : 1;
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={facing === "fixed" ? rotation : [0, 0, 0]}>
      {texture && (
        <mesh
          onClick={(e) => {
            if (!onSelect) return;
            e.stopPropagation();
            onSelect();
          }}
        >
          <planeGeometry args={[width, resolvedHeight]} />
          <meshBasicMaterial
            ref={matRef}
            map={texture}
            transparent
            depthTest={occlusion === "depth" || occlusion === "hide"}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

export { SpatialLabel };
```

npm: `import { SpatialLabel } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).

Types: `import type { SpatialLabelFacing, SpatialLabelOcclusion } from "@0xtrou/cozy-ui/spatial"`
