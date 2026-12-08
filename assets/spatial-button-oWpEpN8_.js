var e=`import * as React from "react";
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
  ctx.fillText(pending ? \`\${label}…\` : label, 256, 134, 430);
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
  const controlId = id ?? \`spatial-btn-\${autoId}\`;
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
`;export{e as default};