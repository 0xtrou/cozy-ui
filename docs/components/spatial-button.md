# Spatial Button

3D Cozy plastic button mesh mounted directly inside React Three Fiber and WebXR scenes. Depresses physically along its local -Z axis on press, with a generous invisible hit box, hover/focus collar, 3D pending spinner, disabled state, procedural CozySound click and keyboard/screen-reader DOM mirror.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/spatial-button/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/spatial-button`

### Usage

```tsx
import { Canvas } from "@react-three/fiber"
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
</CozySoundProvider>
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| label | `string` | – | Text rendered on the high-DPI sculpted plastic button face. |
| variant | `"primary" \| "reward" \| "success" \| "secondary" \| "destructive"` | `"reward"` | Face and wall colours read live from the active Cozy palette. |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| width / height | `number` | `0.42 / 0.18` | Physical button dimensions in scene units. |
| travel | `number` | `0.036` | Press travel distance along the button's local -Z axis. |
| pending | `boolean` | `false` | Holds the cap half-depressed, shows a 3D spinning ring, sets aria-busy on the DOM mirror and blocks presses. |
| disabled | `boolean` | `false` | Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation. |
| sound | `boolean` | `true` | Plays CozySound press and release cues when wrapped in CozySoundProvider. |
| onPress | `() => void` | – | Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror). |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Imports from `@0xtrou/cozy-ui/spatial` share the exact system version with `@0xtrou/cozy-ui` while adding zero Three.js footprint to 2D apps.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) and announced to screen readers.

Press travel and spinner rotation automatically respect `prefers-reduced-motion`.

### Example

```tsx
import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { CozySoundProvider } from "@/components/ui/sound";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
  SpatialProvider,
  useCozySpatialColors,
} from "@/spatial";

function ButtonScene({
  pending,
  disabled,
  onPress,
}: {
  pending: boolean;
  disabled: boolean;
  onPress: (name: string) => void;
}) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[2.8, 4.2, 3.6]} intensity={1.15} castShadow />
      <directionalLight position={[-2.4, 2.0, -2.0]} intensity={0.35} />

      {/* Cozy mounting console */}
      <mesh position={[0, 0.25, -0.06]} receiveShadow castShadow>
        <boxGeometry args={[2.15, 0.92, 0.14]} />
        <meshStandardMaterial color={colors.surface} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.26, 0.04]} receiveShadow>
        <boxGeometry args={[2.4, 0.1, 0.72]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      {/* Top row: primary, reward, success */}
      <SpatialButton
        id="demo-btn-primary"
        label="Start"
        variant="primary"
        position={[-0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Start (primary)")}
      />
      <SpatialButton
        id="demo-btn-reward"
        label="Test"
        variant="reward"
        position={[0, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Test (reward)")}
      />
      <SpatialButton
        id="demo-btn-success"
        label="Ready"
        variant="success"
        position={[0.62, 0.44, 0.02]}
        pending={pending}
        disabled={disabled}
        onPress={() => onPress("Ready (success)")}
      />

      {/* Bottom row: secondary, destructive */}
      <SpatialButton
        id="demo-btn-secondary"
        label="Reset"
        variant="secondary"
        position={[-0.32, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Reset (secondary)")}
      />
      <SpatialButton
        id="demo-btn-danger"
        label="Stop"
        variant="destructive"
        position={[0.32, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Stop (destructive)")}
      />

      <SpatialOrbitControls target={[0, 0.24, 0]} minDistance={1.4} maxDistance={4.8} />
    </>
  );
}

export default function SpatialButtonDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [pressCount, setPressCount] = React.useState(0);
  const [lastLabel, setLastLabel] = React.useState("Press any 3D button or drag to orbit");

  React.useEffect(() => setMounted(true), []);

  const handlePress = (name: string) => {
    setPressCount((n) => n + 1);
    setLastLabel(`Pressed ${name}`);
  };

  return (
    <CozySoundProvider>
      <SpatialProvider>
        <div className="grid w-full gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <Label className="cursor-pointer">
                <Switch checked={pending} onCheckedChange={setPending} /> Pending
              </Label>
              <Label className="cursor-pointer">
                <Switch checked={disabled} onCheckedChange={setDisabled} /> Disabled
              </Label>
            </div>
            <div className="flex items-center gap-2 text-xs text-[var(--cz-text-muted)]">
              <Badge variant="outline">Presses: {pressCount}</Badge>
              <span aria-live="polite">{lastLabel}</span>
            </div>
          </div>

          <div className="relative h-[340px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]">
            {mounted ? (
              <Canvas shadows dpr={[1, 2]} camera={{ position: [0.35, 0.52, 2.35], fov: 38 }}>
                <ButtonScene pending={pending} disabled={disabled} onPress={handlePress} />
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

### Source (spatial/components/spatial-button.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSpatialControl } from "../input";
import {
  createRoundedRectShape,
  drawRoundedRect,
  makeCanvasTexture,
  prefersReducedMotion,
  useCozySpatialColors,
} from "../theme";

export type SpatialButtonVariant = "primary" | "reward" | "success" | "secondary" | "destructive";

export type SpatialButtonProps = {
  /** Unique control id used for A11y DOM mirror & focus sync. */
  id?: string;
  label: string;
  variant?: SpatialButtonVariant;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width and height in scene units (meters). */
  width?: number;
  height?: number;
  /** Travel distance along the button's local -Z axis when pressed. */
  travel?: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
};

function faceCanvas(label: string, bg: string, fg: string, wall: string, pending: boolean, disabled: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoundedRect(ctx, 12, 12, 488, 232, 44);
  ctx.fillStyle = bg;
  ctx.fill();

  // Soft Cozy plastic dome sheen
  const grad = ctx.createLinearGradient(0, 12, 0, 244);
  grad.addColorStop(0, "rgba(255,255,255,0.38)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.08)");
  grad.addColorStop(0.65, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.14)");
  drawRoundedRect(ctx, 12, 12, 488, 232, 44);
  ctx.fillStyle = grad;
  ctx.fill();

  // Tapered Cozy top-left specular glint
  if (!disabled) {
    const spec = ctx.createLinearGradient(44, 0, 210, 0);
    spec.addColorStop(0, "rgba(255,255,255,0.72)");
    spec.addColorStop(0.7, "rgba(255,255,255,0.32)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    drawRoundedRect(ctx, 44, 30, 166, 16, 8);
    ctx.fillStyle = spec;
    ctx.fill();
  }

  // Crisp Cozy border
  drawRoundedRect(ctx, 12, 12, 488, 232, 44);
  ctx.lineWidth = 10;
  ctx.strokeStyle = wall;
  if (disabled) ctx.setLineDash([18, 12]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Label typography
  ctx.fillStyle = fg;
  ctx.font = "800 72px Nunito, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pending ? `${label}…` : label, 256, 134, 430);
  return canvas;
}

/** 3D Cozy button with solid base wall, sculpted plastic cap, generous hit box and local-axis press travel. */
function SpatialButton({
  id,
  label,
  variant = "reward",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  width = 0.42,
  height = 0.18,
  travel = 0.036,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
}: SpatialButtonProps) {
  const autoId = React.useId();
  const controlId = id ?? `spatial-btn-${autoId}`;
  const colors = useCozySpatialColors();
  const { state, pointerHandlers } = useSpatialControl({
    id: controlId,
    label,
    disabled,
    pending,
    sound,
    onPress,
  });

  const capRef = React.useRef<THREE.Group>(null);
  const spinnerRef = React.useRef<THREE.Mesh>(null);
  const zOffset = React.useRef(0);

  const palette = React.useMemo(() => {
    if (disabled) {
      return { face: colors.surfaceSunken, wall: colors.surfaceWall, fg: colors.textMuted };
    }
    switch (variant) {
      case "primary": return { face: colors.primary, wall: colors.primaryWall, fg: colors.primaryText };
      case "success": return { face: colors.success, wall: colors.successWall, fg: colors.successText };
      case "secondary": return { face: colors.secondary, wall: colors.secondaryWall, fg: colors.secondaryText };
      case "destructive": return { face: colors.danger, wall: colors.dangerWall, fg: colors.dangerText };
      default: return { face: colors.reward, wall: colors.rewardWall, fg: colors.rewardText };
    }
  }, [colors, disabled, variant]);

  const { baseGeo, capGeo } = React.useMemo(() => {
    const r = Math.min(height * 0.28, 0.045);
    const baseShape = createRoundedRectShape(width + 0.022, height + 0.022, r + 0.008);
    const capShape = createRoundedRectShape(width, height, r);
    return {
      baseGeo: new THREE.ExtrudeGeometry(baseShape, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3 }),
      capGeo: new THREE.ExtrudeGeometry(capShape, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 4 }),
    };
  }, [width, height]);

  React.useEffect(() => () => {
    baseGeo.dispose();
    capGeo.dispose();
  }, [baseGeo, capGeo]);

  const texture = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(faceCanvas(label, palette.face, palette.fg, colors.outline, pending, disabled));
  }, [label, palette.face, palette.fg, colors.outline, pending, disabled]);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame((_, delta) => {
    const reduced = prefersReducedMotion();
    const targetZ = state.phase === "pressed"
      ? -travel
      : pending
        ? -travel * 0.45
        : state.phase === "hovered" || state.focused
          ? 0.009
          : 0;

    if (reduced) {
      zOffset.current = targetZ;
    } else {
      const k = state.phase === "pressed" ? 26 : 16;
      zOffset.current += (targetZ - zOffset.current) * Math.min(1, delta * k);
    }

    if (capRef.current) {
      capRef.current.position.z = 0.022 + zOffset.current;
    }
    if (spinnerRef.current && pending) {
      spinnerRef.current.rotation.z -= reduced ? 0 : delta * 5.2;
    }
  });

  const showFocusRim = state.focused || state.phase === "hovered";

  return (
    <group position={position} rotation={rotation} scale={scale} name={controlId}>
      {/* Solid Cozy base wall mounted on the surface */}
      <mesh geometry={baseGeo} castShadow receiveShadow>
        <meshStandardMaterial color={colors.outline} roughness={0.62} metalness={0.05} />
      </mesh>

      {/* Subtle hover/focus highlight collar */}
      {showFocusRim && !disabled && (
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[width + 0.048, height + 0.048, 0.012]} />
          <meshBasicMaterial color={colors.ring} transparent opacity={0.55} />
        </mesh>
      )}

      {/* Pressable Cozy plastic cap that moves strictly along local Z */}
      <group ref={capRef} position={[0, 0, 0.022]}>
        <mesh geometry={capGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color={palette.wall}
            roughness={0.38}
            metalness={0.04}
            emissive={state.phase === "hovered" ? palette.face : "#000000"}
            emissiveIntensity={state.phase === "hovered" ? 0.14 : 0}
          />
        </mesh>
        {texture && (
          <mesh position={[0, 0, 0.053]}>
            <planeGeometry args={[width * 0.96, height * 0.94]} />
            <meshBasicMaterial map={texture} transparent toneMapped={false} />
          </mesh>
        )}
        {pending && (
          <mesh ref={spinnerRef} position={[width * 0.36, 0, 0.058]}>
            <torusGeometry args={[height * 0.2, 0.007, 8, 24, Math.PI * 1.4]} />
            <meshBasicMaterial color={palette.fg} />
          </mesh>
        )}
      </group>

      {/* Generous invisible hit area for mouse, touch and VR controller rays */}
      <mesh position={[0, 0, 0.045]} {...pointerHandlers}>
        <boxGeometry args={[width + 0.06, height + 0.06, 0.09]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export { SpatialButton };
```

npm: `import { SpatialButton } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).

Types: `import type { SpatialButtonVariant } from "@0xtrou/cozy-ui/spatial"`
