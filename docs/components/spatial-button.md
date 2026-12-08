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
| label | `string` | – | Text rendered on the high-DPI button face. |
| variant | `"primary" \| "reward" \| "success" \| "secondary" \| "destructive"` | `"reward"` | Face and wall colours read live from the active Cozy palette. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: tactile plastic (local -Z press) or Liquid Glass (translucent capsule with press swell). |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| width / height | `number` | `0.42 / 0.18` | Physical button dimensions in scene units. |
| travel | `number` | `0.036` | Press travel distance along the button's local -Z axis. |
| pending | `boolean` | `false` | Holds the cap half-depressed, shows a 3D spinning ring, sets aria-busy on the DOM mirror and blocks presses. |
| disabled | `boolean` | `false` | Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation. |
| sound | `boolean` | `true` | Plays CozySound press and release cues when wrapped in CozySoundProvider. |
| onPress | `() => void` | – | Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror). |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Imports from `@0xtrou/cozy-ui/spatial` share the exact system version with `@0xtrou/cozy-ui` while adding zero Three.js footprint to 2D apps.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) with a rounded keyboard-only focus halo — never a square border on hover or pointer click.

Supports Liquid Glass automatically via `data-material="glass"` or `material="glass"` (falling back to solid opaque surfaces under `prefers-reduced-transparency: reduce`).

Press travel, glass press swell and spinner rotation automatically respect `prefers-reduced-motion`.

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
  type CozySpatialMaterial,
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
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.8, 4.2, 3.6]} intensity={1.15} castShadow />
      <directionalLight position={[-2.4, 2.0, -2.0]} intensity={0.42} />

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
  const [material, setMaterial] = React.useState<CozySpatialMaterial | undefined>(undefined);
  const [pending, setPending] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [pressCount, setPressCount] = React.useState(0);
  const [lastLabel, setLastLabel] = React.useState("Press any 3D button or drag to orbit");
  const theme = useCozySpatialColors(material);

  React.useEffect(() => setMounted(true), []);

  const handlePress = (name: string) => {
    setPressCount((n) => n + 1);
    setLastLabel(`Pressed ${name}`);
  };

  return (
    <CozySoundProvider>
      <SpatialProvider material={material}>
        <div className="grid w-full gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4">
              <Label className="cursor-pointer">
                <Switch
                  checked={theme.material === "glass"}
                  onCheckedChange={(on) => setMaterial(on ? "glass" : "plastic")}
                />{" "}
                Liquid Glass
              </Label>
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

          <div
            data-slot="spatial-stage"
            className="relative h-[340px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]"
          >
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
  colorWithAlpha,
  computeSpatialGlassSwatch,
  createRoundedRectShape,
  drawRoundedRect,
  makeCanvasTexture,
  prefersReducedMotion,
  useCozySpatialColors,
  type CozySpatialColors,
  type CozySpatialMaterial,
} from "../theme";

export type SpatialButtonVariant = "primary" | "reward" | "success" | "secondary" | "destructive";

export type SpatialButtonProps = {
  /** Unique control id used for A11y DOM mirror & focus sync. */
  id?: string;
  label: string;
  variant?: SpatialButtonVariant;
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Physical width and height in scene units (meters). */
  width?: number;
  height?: number;
  /** Travel distance along the button's local -Z axis when pressed (plastic mode). */
  travel?: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
};

function plasticFaceCanvas(
  label: string,
  bg: string,
  fg: string,
  outline: string,
  pending: boolean,
  disabled: boolean,
) {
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
  ctx.strokeStyle = outline;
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

function glassFaceCanvas(
  label: string,
  colors: CozySpatialColors,
  variant: SpatialButtonVariant,
  pending: boolean,
  disabled: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const swatch = computeSpatialGlassSwatch(colors, variant);
  const r = 114;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Capsule translucent tinted glass fill
  drawRoundedRect(ctx, 12, 12, 488, 232, r);
  ctx.fillStyle = disabled ? colorWithAlpha(colors.surfaceSunken, 0.52) : swatch.fillRgba;
  ctx.fill();

  // Liquid Glass luminous top dome sheen
  const sheen = ctx.createLinearGradient(0, 12, 0, 244);
  sheen.addColorStop(0, colors.scheme === "dark" ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.52)");
  sheen.addColorStop(0.45, "rgba(255,255,255,0.06)");
  sheen.addColorStop(0.7, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(255,255,255,0.16)");
  drawRoundedRect(ctx, 12, 12, 488, 232, r);
  ctx.fillStyle = sheen;
  ctx.fill();

  // Top specular highlight bar
  if (!disabled) {
    const spec = ctx.createLinearGradient(88, 0, 320, 0);
    spec.addColorStop(0, "rgba(255,255,255,0.82)");
    spec.addColorStop(0.65, "rgba(255,255,255,0.28)");
    spec.addColorStop(1, "rgba(255,255,255,0)");
    drawRoundedRect(ctx, 88, 26, 232, 14, 7);
    ctx.fillStyle = spec;
    ctx.fill();
  }

  // Luminous inner glass rim + subtle outer hairline
  drawRoundedRect(ctx, 16, 16, 480, 224, r - 4);
  ctx.lineWidth = 5;
  ctx.strokeStyle = disabled ? colorWithAlpha(colors.outline, 0.25) : swatch.rimRgba;
  if (disabled) ctx.setLineDash([16, 12]);
  ctx.stroke();
  ctx.setLineDash([]);

  drawRoundedRect(ctx, 12, 12, 488, 232, r);
  ctx.lineWidth = 3;
  ctx.strokeStyle = swatch.hairlineRgba;
  ctx.stroke();

  // Crisp WCAG-AA label typography
  ctx.fillStyle = disabled ? colors.textMuted : swatch.fg;
  ctx.font = "800 72px Nunito, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pending ? `${label}…` : label, 256, 134, 410);
  return canvas;
}

/** 3D Cozy button supporting tactile plastic (local -Z press) and Liquid Glass (translucent capsule with press swell). */
function SpatialButton({
  id,
  label,
  variant = "reward",
  material,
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
  const colors = useCozySpatialColors(material);
  const glass = colors.isGlass;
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
  const scaleOffset = React.useRef(1);

  const glassSwatch = React.useMemo(
    () => computeSpatialGlassSwatch(colors, variant),
    [colors, variant],
  );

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

  const { baseGeo, capGeo, focusGeo } = React.useMemo(() => {
    const r = glass ? height * 0.48 : Math.min(height * 0.28, 0.045);
    const baseShape = createRoundedRectShape(width + 0.022, height + 0.022, r + 0.008);
    const capShape = createRoundedRectShape(width, height, r);
    const focusShape = createRoundedRectShape(width + 0.042, height + 0.042, r + 0.016);
    return {
      baseGeo: new THREE.ExtrudeGeometry(baseShape, {
        depth: glass ? 0.01 : 0.028,
        bevelEnabled: true,
        bevelThickness: glass ? 0.004 : 0.006,
        bevelSize: glass ? 0.004 : 0.006,
        bevelSegments: 3,
      }),
      capGeo: new THREE.ExtrudeGeometry(capShape, {
        depth: glass ? 0.032 : 0.042,
        bevelEnabled: true,
        bevelThickness: glass ? 0.012 : 0.01,
        bevelSize: glass ? 0.009 : 0.008,
        bevelSegments: 5,
      }),
      focusGeo: new THREE.ExtrudeGeometry(focusShape, {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.003,
        bevelSize: 0.003,
        bevelSegments: 3,
      }),
    };
  }, [width, height, glass]);

  React.useEffect(() => () => {
    baseGeo.dispose();
    capGeo.dispose();
    focusGeo.dispose();
  }, [baseGeo, capGeo, focusGeo]);

  const texture = React.useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = glass
      ? glassFaceCanvas(label, colors, variant, pending, disabled)
      : plasticFaceCanvas(label, palette.face, palette.fg, colors.outline, pending, disabled);
    return makeCanvasTexture(canvas);
  }, [label, glass, colors, variant, palette.face, palette.fg, pending, disabled]);

  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame((_, delta) => {
    const reduced = prefersReducedMotion();
    const targetZ = glass
      ? state.phase === "hovered" || state.focused
        ? 0.008
        : 0
      : state.phase === "pressed"
        ? -travel
        : pending
          ? -travel * 0.45
          : state.phase === "hovered" || state.focused
            ? 0.009
            : 0;

    // Liquid Glass swells softly on press (matching src/styles/glass.css); plastic stays at 1.0.
    const targetScale = glass
      ? state.phase === "pressed"
        ? 1.06
        : state.phase === "hovered" || state.focused
          ? 1.025
          : 1
      : 1;

    if (reduced) {
      zOffset.current = targetZ;
      scaleOffset.current = targetScale;
    } else {
      const k = state.phase === "pressed" ? 26 : 16;
      const alpha = Math.min(1, delta * k);
      zOffset.current += (targetZ - zOffset.current) * alpha;
      scaleOffset.current += (targetScale - scaleOffset.current) * alpha;
    }

    if (capRef.current) {
      capRef.current.position.z = (glass ? 0.016 : 0.022) + zOffset.current;
      capRef.current.scale.setScalar(scaleOffset.current);
    }
    if (spinnerRef.current && pending) {
      spinnerRef.current.rotation.z -= reduced ? 0 : delta * 5.2;
    }
  });

  // Only show an outer focus halo for keyboard focus (SpatialA11yMirror :focus-visible), never on hover/pointer click.
  const showKeyboardFocus = state.focused && !disabled;
  const faceZ = glass ? 0.046 : 0.053;

  return (
    <group position={position} rotation={rotation} scale={scale} name={controlId}>
      {/* Solid Cozy base wall (plastic) or luminous specular collar (Liquid Glass) */}
      <mesh geometry={baseGeo} castShadow={!glass} receiveShadow>
        {glass ? (
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={colors.scheme === "dark" ? 0.2 : 0.34}
            roughness={0.08}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.06}
            depthWrite={false}
          />
        ) : (
          <meshStandardMaterial color={colors.outline} roughness={0.62} metalness={0.05} />
        )}
      </mesh>

      {/* Rounded keyboard-only focus halo matching the button's exact corner radius (never a sharp square box) */}
      {showKeyboardFocus && (
        <mesh geometry={focusGeo} position={[0, 0, 0.004]}>
          <meshBasicMaterial color={colors.ring} transparent opacity={0.62} depthWrite={false} />
        </mesh>
      )}

      {/* Pressable Cozy plastic cap (sinks along -Z) or Liquid Glass capsule (swells like a drop) */}
      <group ref={capRef} position={[0, 0, glass ? 0.016 : 0.022]}>
        <mesh geometry={capGeo} castShadow={!glass} receiveShadow>
          {glass ? (
            <meshPhysicalMaterial
              color={disabled ? colors.surfaceSunken : glassSwatch.tintHex}
              transparent
              opacity={disabled ? 0.45 : glassSwatch.meshOpacity}
              roughness={0.08}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.06}
              ior={1.45}
              reflectivity={0.92}
              emissive={state.phase === "pressed" || state.phase === "hovered" ? glassSwatch.tintHex : "#000000"}
              emissiveIntensity={state.phase === "pressed" ? 0.24 : state.phase === "hovered" ? 0.14 : 0}
            />
          ) : (
            <meshStandardMaterial
              color={palette.wall}
              roughness={0.38}
              metalness={0.04}
              emissive={state.phase === "hovered" ? palette.face : "#000000"}
              emissiveIntensity={state.phase === "hovered" ? 0.14 : 0}
            />
          )}
        </mesh>
        {texture && (
          <mesh position={[0, 0, faceZ]} renderOrder={2}>
            <planeGeometry args={[width * 0.96, height * 0.94]} />
            <meshBasicMaterial map={texture} transparent depthWrite={!glass} toneMapped={false} />
          </mesh>
        )}
        {pending && (
          <mesh ref={spinnerRef} position={[width * 0.36, 0, faceZ + 0.005]} renderOrder={3}>
            <torusGeometry args={[height * 0.2, 0.007, 8, 24, Math.PI * 1.4]} />
            <meshBasicMaterial color={glass ? glassSwatch.fg : palette.fg} />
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
