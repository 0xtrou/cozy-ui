var e=`import * as React from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { GaugeZone } from "@/components/ui/gauge";
import { useOptionalSpatialContext } from "../input";
import { makeCanvasTexture, prefersReducedMotion, useCozySpatialColors } from "../theme";

export type SpatialGaugeProps = {
  id?: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  zones?: GaugeZone[];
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
  colors: ReturnType<typeof useCozySpatialColors>,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const cx = 256;
  const cy = 256;
  const r = 236;

  // Dial background with subtle dome highlight
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = colors.surface;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = colors.outline;
  ctx.stroke();

  const deg2rad = (d: number) => ((d - 90) * Math.PI) / 180;

  // Base scale track
  ctx.beginPath();
  ctx.arc(cx, cy, 184, deg2rad(START_DEG), deg2rad(START_DEG + SWEEP_DEG));
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.strokeStyle = colors.surfaceSunken;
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
    ctx.strokeStyle = colors.outline;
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
  ctx.fillText(unit ? \`\${unit} · \${label}\` : label, cx, 412, 340);

  return canvas;
}

/** 3D Cozy circular gauge with beveled bezel, high-contrast oblique-readable dial, threshold zones and spring 3D needle. */
function SpatialGauge({
  id,
  label,
  value,
  min = 0,
  max = 10,
  unit = "bar",
  zones,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  radius = 0.24,
}: SpatialGaugeProps) {
  const autoId = React.useId();
  const gaugeId = id ?? \`spatial-gauge-\${autoId}\`;
  const colors = useCozySpatialColors();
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
      {/* Solid beveled Cozy outer housing (cylindrical drum facing +Z) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius * 1.08, radius * 1.12, 0.065, 40]} />
        <meshStandardMaterial color={colors.outline} roughness={0.48} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 1.02, radius * 1.02, 0.055, 40]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.42} />
      </mesh>

      {/* High-contrast dial face */}
      {texture && (
        <mesh position={[0, 0, 0.041]}>
          <circleGeometry args={[radius * 0.96, 48]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      )}

      {/* Real 3D tapered needle pivoting cleanly over the dial */}
      <group ref={needleRef} position={[0, 0, 0.052]}>
        <mesh position={[0, radius * 0.3, 0]}>
          <boxGeometry args={[radius * 0.075, radius * 0.66, 0.014]} />
          <meshStandardMaterial color={colors.danger} roughness={0.35} />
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
    </group>
  );
}

export { SpatialGauge };
`;export{e as default};