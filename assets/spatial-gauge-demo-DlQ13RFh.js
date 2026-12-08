var e=`import * as React from "react";
import { Canvas } from "@react-three/fiber";
import type { GaugeZone } from "@/components/ui/gauge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  SpatialA11yMirror,
  SpatialGauge,
  SpatialOrbitControls,
  SpatialProvider,
  useCozySpatialColors,
  type CozySpatialMaterial,
} from "@/spatial";

const ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.5, tone: "warning" },
  { from: 8.5, to: 10, tone: "danger" },
];

function GaugeScene({ value }: { value: number }) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine faceplate holding the 3D gauge */}
      <mesh position={[0, 0.45, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 1.05, 0.16]} />
        <meshStandardMaterial color={colors.surfaceWall} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[1.8, 0.08, 0.9]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialGauge
        id="demo-pressure-gauge"
        label="PRESSURE"
        value={value}
        min={0}
        max={10}
        unit="bar"
        zones={ZONES}
        position={[0, 0.46, 0.02]}
        radius={0.34}
      />

      <SpatialOrbitControls target={[0, 0.45, 0]} minDistance={1.35} maxDistance={4.4} />
    </>
  );
}

export default function SpatialGaugeDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [material, setMaterial] = React.useState<CozySpatialMaterial | undefined>(undefined);
  const [pressure, setPressure] = React.useState(5.4);
  const theme = useCozySpatialColors(material);

  React.useEffect(() => setMounted(true), []);

  return (
    <SpatialProvider material={material}>
      <div className="grid w-full gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Label className="cursor-pointer">
            <Switch
              checked={theme.material === "glass"}
              onCheckedChange={(on) => setMaterial(on ? "glass" : "plastic")}
            />{" "}
            Liquid Glass
          </Label>
          <div className="min-w-[160px] flex-1">
            <Slider
              value={[pressure]}
              min={0}
              max={10}
              step={0.1}
              aria-label="Pressure in bar"
              onValueChange={([v]) => setPressure(v)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setPressure(2.4)}>2.4 bar</Button>
            <Button size="sm" variant="reward" onClick={() => setPressure(7.2)}>7.2 bar</Button>
            <Button size="sm" variant="destructive" onClick={() => setPressure(9.3)}>9.3 bar</Button>
          </div>
        </div>

        <div
          data-slot="spatial-stage"
          className="relative h-[340px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]"
        >
          {mounted ? (
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0.42, 0.62, 1.85], fov: 38 }}>
              <GaugeScene value={pressure} />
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
  );
}
`;export{e as default};