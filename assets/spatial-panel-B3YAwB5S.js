var e=`import * as React from "react";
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
  const panelId = id ?? \`spatial-panel-\${autoId}\`;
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
          id={\`\${panelId}-close\`}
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
`;export{e as default};