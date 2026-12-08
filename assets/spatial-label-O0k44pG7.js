var e=`import * as React from "react";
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
`;export{e as default};