var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useOptionalSpatialContext } from "../input";
import {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  createRoundedRectShape,
  drawRoundedRect,
  makeCanvasTexture,
  SpatialMaterialContext,
  useCozySpatialColors,
  type CozySpatialColors,
  type CozySpatialMaterial,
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
  /** Override surface material ("plastic" | "glass"). Inherits data-material / SpatialProvider by default. */
  material?: CozySpatialMaterial;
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
  colors: CozySpatialColors,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const glass = colors.isGlass;
  const swatch = computeSpatialGlassSwatch(colors, "surface");
  const radius = glass ? 54 : 40;

  ctx.clearRect(0, 0, 640, 512);
  drawRoundedRect(ctx, 10, 10, 620, 492, radius);
  ctx.fillStyle = glass ? swatch.fillRgba : colors.surface;
  ctx.fill();

  const grad = ctx.createLinearGradient(0, 10, 0, 502);
  if (glass) {
    grad.addColorStop(0, colors.scheme === "dark" ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.52)");
    grad.addColorStop(0.42, "rgba(255,255,255,0.04)");
    grad.addColorStop(1, "rgba(255,255,255,0.12)");
  } else {
    grad.addColorStop(0, "rgba(255,255,255,0.45)");
    grad.addColorStop(0.45, "rgba(255,255,255,0)");
    grad.addColorStop(1, "rgba(0,0,0,0.06)");
  }
  drawRoundedRect(ctx, 10, 10, 620, 492, radius);
  ctx.fillStyle = grad;
  ctx.fill();

  if (glass) {
    // Specular inner glass rim + subtle outer hairline
    drawRoundedRect(ctx, 14, 14, 612, 484, radius - 4);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = swatch.rimRgba;
    ctx.stroke();

    drawRoundedRect(ctx, 10, 10, 620, 492, radius);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = swatch.hairlineRgba;
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, 10, 10, 620, 492, radius);
    ctx.lineWidth = 10;
    ctx.strokeStyle = colors.outline;
    ctx.stroke();
  }

  // Header divider
  ctx.beginPath();
  ctx.moveTo(36, 134);
  ctx.lineTo(604, 134);
  ctx.lineWidth = glass ? 2.5 : 4;
  ctx.strokeStyle = glass
    ? (colors.scheme === "dark" ? "rgba(255,255,255,0.18)" : colorWithAlpha(colors.outline, 0.16))
    : colors.surfaceWall;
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
    drawRoundedRect(ctx, 36, y, 568, 52, glass ? 22 : 18);
    ctx.fillStyle = glass
      ? colorWithAlpha(colors.surfaceSunken, colors.scheme === "dark" ? 0.48 : 0.56)
      : colors.surfaceSunken;
    ctx.fill();
    ctx.lineWidth = glass ? 2 : 3;
    ctx.strokeStyle = glass
      ? (colors.scheme === "dark" ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.7)")
      : colors.surfaceWall;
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

/** 3D Cozy rounded panel supporting plastic & Liquid Glass, real depth occlusion, metrics and embedded SpatialButton CTAs. */
function SpatialPanel({
  id,
  title,
  subtitle,
  metrics,
  material,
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
  const panelId = id ?? \`spatial-panel-\${autoId}\`;
  const parentMaterial = React.useContext(SpatialMaterialContext);
  const colors = useCozySpatialColors(material);
  const glass = colors.isGlass;
  const glassSwatch = React.useMemo(() => computeSpatialGlassSwatch(colors, "surface"), [colors]);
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
    const shape = createRoundedRectShape(w, h, glass ? 0.085 : 0.06);
    return new THREE.ExtrudeGeometry(shape, {
      depth: glass ? 0.024 : 0.032,
      bevelEnabled: true,
      bevelThickness: glass ? 0.009 : 0.008,
      bevelSize: glass ? 0.009 : 0.008,
      bevelSegments: glass ? 5 : 3,
    });
  }, [w, h, glass]);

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

  const inheritedMaterial = material ?? parentMaterial;

  return (
    <SpatialMaterialContext.Provider value={inheritedMaterial}>
      <group
        ref={groupRef}
        position={position}
        rotation={facing === "fixed" ? rotation : [0, 0, 0]}
        name={panelId}
        userData={{ spatialAnchor: anchor }}
      >
        {/* Solid 3D Cozy housing (plastic) or frosted glossy Liquid Glass slab with real depth occlusion */}
        <mesh geometry={boardGeo} castShadow={!glass} receiveShadow>
          {glass ? (
            <meshPhysicalMaterial
              color={glassSwatch.tintHex}
              transparent
              opacity={glassSwatch.meshOpacity}
              roughness={0.12}
              metalness={0}
              clearcoat={1}
              clearcoatRoughness={0.08}
              ior={1.45}
              reflectivity={0.9}
              depthWrite
            />
          ) : (
            <meshStandardMaterial color={colors.outline} roughness={0.55} metalness={0.05} />
          )}
        </mesh>
        {texture && (
          <mesh position={[0, 0, glass ? 0.036 : 0.042]} renderOrder={1}>
            <planeGeometry args={[w * 0.96, h * 0.96]} />
            <meshBasicMaterial map={texture} transparent depthWrite={!glass} toneMapped={false} />
          </mesh>
        )}
        {onClose && (
          <SpatialButton
            id={\`\${panelId}-close\`}
            label="×"
            variant="secondary"
            material={inheritedMaterial}
            width={0.13}
            height={0.11}
            position={[w / 2 - 0.11, h / 2 - 0.1, glass ? 0.028 : 0.032]}
            onPress={onClose}
          />
        )}
        {/* Child 3D controls mount flush on the panel face */}
        <group position={[0, 0, glass ? 0.03 : 0.036]}>{children}</group>
      </group>
    </SpatialMaterialContext.Provider>
  );
}

export { SpatialPanel };
`;export{e as default};