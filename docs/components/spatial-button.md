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
| variant | `"primary" \| "reward" \| "success" \| "secondary" \| "destructive" \| "outline"` | `"reward"` | Face and wall colours read live from the active Cozy palette. `outline` is the kit's quiet button: the surface colour on its wall, as `.cz-button--outline`. |
| material | `"plastic" \| "glass"` | `inherits data-material` | Surface material: tactile plastic (local -Z press) or Liquid Glass (translucent capsule with press swell). |
| position / rotation / scale | `[number, number, number] / number` | `[0, 0, 0] / 1` | 3D transform in scene units (meters). |
| width / height | `number` | `0.42 / 0.18` | Physical button dimensions in scene units. |
| travel | `number` | `lift - press` | How far the pressed block sinks along the button's local -Z axis, in scene units. Default: --cz-depth-lift minus --cz-depth-press, so a pressed block keeps exactly the wall the kit leaves it. |
| pending | `boolean` | `false` | Holds the cap half-depressed, shows the kit's .cz-spinner ring before the label, sets aria-busy on the DOM mirror and blocks presses. |
| disabled | `boolean` | `false` | Flattens the face with a dashed outline and disables pointer, VR ray and keyboard activation. |
| sound | `boolean` | `true` | Plays CozySound press and release cues when wrapped in CozySoundProvider. |
| onPress | `() => void` | – | Called on release inside the hit area (mouse, touch, VR controller ray or keyboard Enter/Space on SpatialA11yMirror). |
| id | `string` | `auto` | Stable control id for SpatialA11yMirror focus sync. |

Imports from `@0xtrou/cozy-ui/spatial` share the exact system version with `@0xtrou/cozy-ui` while adding zero Three.js footprint to 2D apps.

Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so every `SpatialButton` is keyboard-focusable (`Tab`/`Enter`/`Space`) with a rounded keyboard-only focus halo — never a square border on hover or pointer click.

Supports Liquid Glass automatically via `data-material="glass"` or `material="glass"` (falling back to solid opaque surfaces under `prefers-reduced-transparency: reduce`).

Press travel, glass press swell and spinner rotation automatically respect `prefers-reduced-motion`.

The block is built from the same numbers as the 2D `.cz-button`: its outline band, the wall it stands on, the glint bar and the pressed squash all come from the tokens.

A pending button shows the kit's `.cz-spinner` before its label: 1.1em across, a `--cz-border-thick` line, three quarters of a turn in 0.8s, its head round and its tail running out.

A label is set in the kit's font at `.cz-button` size and never wraps or squeezes. One too wide for the room the padding and the ring leave shrinks in both directions alike, so it keeps its letterforms.

### Example

```tsx
import * as React from "react";
import { SpatialButton } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

function ButtonRows({
  pending,
  disabled,
  onPress,
}: {
  pending: boolean;
  disabled: boolean;
  onPress: (name: string) => void;
}) {
  return (
    <>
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

      {/* Bottom row: secondary, outline, destructive */}
      <SpatialButton
        id="demo-btn-secondary"
        label="Reset"
        variant="secondary"
        position={[-0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Reset (secondary)")}
      />
      <SpatialButton
        id="demo-btn-outline"
        label="Details"
        variant="outline"
        position={[0, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Details (outline)")}
      />
      <SpatialButton
        id="demo-btn-danger"
        label="Stop"
        variant="destructive"
        position={[0.62, 0.08, 0.02]}
        disabled={disabled}
        onPress={() => onPress("Stop (destructive)")}
      />
    </>
  );
}


export default function SpatialButtonDemo() {
  const [pending, setPending] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [pressCount, setPressCount] = React.useState(0);
  const [lastLabel, setLastLabel] = React.useState("");

  const handlePress = (name: string) => {
    setPressCount((n) => n + 1);
    setLastLabel(name);
  };

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Presses: ${pressCount}${lastLabel ? ` · last: ${lastLabel}` : ""}`}
      camera={{ position: [0.31, 0.35, 2.07], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 1.1, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <ButtonRows pending={pending} disabled={disabled} onPress={handlePress} />
    </SpatialDemoFrame>
  );
}
```

### Source (spatial/components/spatial-button.tsx)

```tsx
import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { prefersReducedMotion, type CozySpatialMaterial, type SpatialSurfaceState, type SpatialTone } from "../material";
import { useSpatialControl } from "../input";
import { useCozySpatialTheme } from "../theme";
import { fitText, type LayoutBox } from "../layout";
import { makeSpinnerTexture } from "../paint";
import { SpatialInkContext, SpatialOrderContext, SpatialSurface, useSpatialFrame } from "../surface";
import { SpatialText, useSpatialMeasure } from "../text";
import { SpatialUnlitMaterial } from "../materials";

export type SpatialButtonVariant = "primary" | "reward" | "success" | "secondary" | "destructive" | "outline";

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
  /**
   * How far the block sinks along its local -Z axis when pressed (plastic mode), in scene units. Default:
   * --cz-depth-lift minus --cz-depth-press, so a pressed block keeps exactly the wall the kit leaves it.
   */
  travel?: number;
  disabled?: boolean;
  pending?: boolean;
  sound?: boolean;
  onPress?: () => void;
};

const TONE = {
  primary: "primary",
  reward: "reward",
  success: "success",
  secondary: "secondary",
  destructive: "danger",
  // .cz-button--outline: the face is --cz-surface on its --cz-surface-wall
  outline: "surface",
} as const satisfies Record<SpatialButtonVariant, SpatialTone>;

/** .cz-spinner: a 1.1em ring, border-thick wide, three quarters drawn, one turn in 0.8 s. */
const SPINNER = { diameterEm: 1.1, arc: Math.PI * 1.5, turnSeconds: 0.8 } as const;

/**
 * The pending ring of a button (.cz-spinner): a line border-thick wide with a round, solid head whose tail
 * runs out into nothing. It is painted once, in the ink of the face, and turned as a whole, so it spins in
 * VR and AR as it does on a screen.
 */
function PendingSpinner({ box, colour }: { box: LayoutBox; colour: string }) {
  const frame = useSpatialFrame();
  const { tokens, px, scale } = useCozySpatialTheme();
  const order = React.useContext(SpatialOrderContext);
  const ring = React.useRef<THREE.Mesh>(null);
  const texture = React.useMemo(
    () => makeSpinnerTexture(SPINNER.diameterEm * tokens.font.sizeMd, tokens.border.thick, SPINNER.arc, colour, scale),
    [tokens.font.sizeMd, tokens.border.thick, colour, scale],
  );
  React.useEffect(() => () => texture?.dispose(), [texture]);

  useFrame((_, delta) => {
    // The way 2D spins, clockwise, and not at all for someone who asked for less motion.
    if (ring.current && !prefersReducedMotion()) ring.current.rotation.z -= (delta * Math.PI * 2) / SPINNER.turnSeconds;
  });

  if (!frame) return null;
  return (
    <mesh ref={ring} position={frame.place(box)} renderOrder={order + 3}>
      <planeGeometry args={[box.width * px(1), box.height * px(1)]} />
      <SpatialUnlitMaterial map={texture} depthWrite={false} />
    </mesh>
  );
}

/**
 * The button's content on its face, as the 2D .cz-button lays it out: a pending ring before the label with
 * the button gap between, the two centred. A label never wraps. It has the width the padding and the ring
 * leave, and never less than half the face; one too wide, or too tall for the face, shrinks in both
 * directions alike, with its ring and gap, so it keeps the letterforms of the kit's font.
 */
function ButtonFace({ label, pending }: { label: string; pending: boolean }) {
  const frame = useSpatialFrame();
  const { tokens, colors } = useCozySpatialTheme();
  const ink = React.useContext(SpatialInkContext);
  const measure = useSpatialMeasure();
  if (!frame) return null;
  const ring = pending ? SPINNER.diameterEm * tokens.font.sizeMd : 0;
  const gap = ring ? tokens.space["2"] : 0;
  const text = measure(label, "label");
  const room = Math.max(frame.width / 2, frame.width - 2 * tokens.space["5"] - ring - gap);
  const scale = fitText(text, { width: room, height: frame.height });
  const x = (frame.width - (ring + gap + text.width) * scale) / 2;
  return (
    <>
      {pending && (
        <PendingSpinner
          box={{ x, y: (frame.height - ring * scale) / 2, width: ring * scale, height: ring * scale }}
          colour={ink ?? colors.text}
        />
      )}
      <SpatialText variant="label" scale={scale} box={{ x: x + (ring + gap) * scale, y: 0, width: text.width * scale, height: frame.height }}>
        {label}
      </SpatialText>
    </>
  );
}

/**
 * 3D Cozy button, assembled from SpatialSurface: tactile plastic that sinks along -Z when pressed, or a
 * Liquid Glass capsule that swells like a drop. Same anatomy as the 2D .cz-button, read from the tokens.
 */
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
  travel,
  disabled = false,
  pending = false,
  sound = true,
  onPress,
}: SpatialButtonProps) {
  const controlId = id ?? `spatial-btn-${React.useId()}`;
  const { tokens, px } = useCozySpatialTheme(material);
  const { state, pointerHandlers } = useSpatialControl({ id: controlId, label, disabled, pending, sound, onPress });

  const surfaceState: SpatialSurfaceState = disabled
    ? "disabled"
    : pending
      ? "pending"
      : state.phase === "pressed"
        ? "pressed"
        : state.phase === "hovered"
          ? "hover"
          : "rest";

  // An explicit travel keeps its meaning: the pressed block sits `travel` below where it rests.
  const pressedDepth = travel === undefined ? undefined : Math.max(tokens.depth.press, tokens.depth.lift - travel / px(1));

  return (
    <SpatialSurface
      size={[width, height]}
      tone={TONE[variant]}
      state={surfaceState}
      material={material}
      animate
      // Only a keyboard earns the halo (SpatialA11yMirror :focus-visible), never a hover or a pointer press.
      focus={state.focused && !disabled}
      depth={surfaceState === "pressed" ? pressedDepth : undefined}
      handlers={pointerHandlers}
      hitPadding={tokens.space["2"]}
      position={position}
      rotation={rotation}
      scale={scale}
      name={controlId}
    >
      <ButtonFace label={label} pending={pending} />
    </SpatialSurface>
  );
}

export { SpatialButton };
```

npm: `import { SpatialButton } from "@0xtrou/cozy-ui/spatial"` (after `npm install @0xtrou/cozy-ui three @react-three/fiber @react-three/xr`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).

Types: `import type { SpatialButtonVariant } from "@0xtrou/cozy-ui/spatial"`
