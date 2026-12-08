var e=`import * as React from "react";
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
  ctx.fillText(pending ? \`\${label}…\` : label, 256, 134, 430);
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
  ctx.fillText(pending ? \`\${label}…\` : label, 256, 134, 410);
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
  const controlId = id ?? \`spatial-btn-\${autoId}\`;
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
`;export{e as default};