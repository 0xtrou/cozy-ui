var e=`import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { CozySoundProvider } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  SpatialA11yMirror,
  SpatialButton,
  SpatialOrbitControls,
  SpatialPanel,
  SpatialProvider,
  useCozySpatialColors,
  type CozySpatialMaterial,
  type SpatialPanelMetric,
} from "@/spatial";

function PanelScene({
  open,
  facing,
  testing,
  metrics,
  onRunTest,
  onClose,
}: {
  open: boolean;
  facing: "fixed" | "camera";
  testing: boolean;
  metrics: SpatialPanelMetric[];
  onRunTest: () => void;
  onClose: () => void;
}) {
  const colors = useCozySpatialColors();
  return (
    <>
      <color attach="background" args={[colors.page]} />
      <ambientLight intensity={0.78} />
      <hemisphereLight args={[colors.surfaceTop, colors.surfaceSunken, 0.55]} />
      <directionalLight position={[2.6, 4.0, 3.4]} intensity={1.15} castShadow />

      {/* Machine pedestal behind the panel */}
      <mesh position={[-0.78, 0.42, -0.18]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.84, 28]} />
        <meshStandardMaterial color={colors.info} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.08, 1.3]} />
        <meshStandardMaterial color={colors.surfaceSunken} roughness={0.75} />
      </mesh>

      <SpatialPanel
        id="demo-valve-panel"
        title="Valve V-102"
        subtitle="Main manifold · Telemetry"
        metrics={metrics}
        position={[0.12, 0.54, 0.05]}
        size={[1.08, 0.86]}
        anchor="beside"
        facing={facing}
        open={open}
        onClose={onClose}
      >
        <SpatialButton
          id="demo-panel-cta"
          label={testing ? "Testing" : "Run test"}
          variant="reward"
          width={0.42}
          height={0.14}
          position={[0, -0.29, 0.01]}
          pending={testing}
          onPress={onRunTest}
        />
      </SpatialPanel>

      <SpatialOrbitControls target={[0, 0.48, 0]} minDistance={1.5} maxDistance={4.8} />
    </>
  );
}

export default function SpatialPanelDemo() {
  const [mounted, setMounted] = React.useState(false);
  const [material, setMaterial] = React.useState<CozySpatialMaterial | undefined>(undefined);
  const [open, setOpen] = React.useState(true);
  const [facing, setFacing] = React.useState<"fixed" | "camera">("fixed");
  const [testing, setTesting] = React.useState(false);
  const [pressure, setPressure] = React.useState(5.6);
  const theme = useCozySpatialColors(material);

  React.useEffect(() => setMounted(true), []);

  const runTest = () => {
    if (testing) return;
    setTesting(true);
    setTimeout(() => {
      setPressure((p) => Number((p >= 8 ? 5.4 : p + 1.4).toFixed(1)));
      setTesting(false);
    }, 650);
  };

  const metrics: SpatialPanelMetric[] = [
    { label: "Pressure", value: \`\${pressure.toFixed(1)} bar\`, tone: pressure >= 8 ? "danger" : pressure >= 6.8 ? "warning" : "success" },
    { label: "Flow rate", value: \`\${Math.round(pressure * 24)} L/m\`, tone: "normal" },
    { label: "Seal status", value: testing ? "Checking…" : "Nominal", tone: testing ? "warning" : "success" },
  ];

  return (
    <CozySoundProvider>
      <SpatialProvider material={material}>
        <div className="grid w-full gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-3">
              <Label className="cursor-pointer">
                <Switch
                  checked={theme.material === "glass"}
                  onCheckedChange={(on) => setMaterial(on ? "glass" : "plastic")}
                />{" "}
                Liquid Glass
              </Label>
              <ToggleGroup
                type="single"
                value={facing}
                onValueChange={(v) => v && setFacing(v as "fixed" | "camera")}
                aria-label="Panel facing"
              >
                <ToggleGroupItem value="fixed">Fixed</ToggleGroupItem>
                <ToggleGroupItem value="camera">Follow camera</ToggleGroupItem>
              </ToggleGroup>
            </div>
            <Button size="sm" variant={open ? "secondary" : "default"} onClick={() => setOpen((o) => !o)}>
              {open ? "Close panel" : "Reopen panel"}
            </Button>
          </div>

          <div
            data-slot="spatial-stage"
            className="relative h-[360px] w-full overflow-hidden rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface-sunken)]"
          >
            {mounted ? (
              <Canvas shadows dpr={[1, 2]} camera={{ position: [0.35, 0.72, 2.25], fov: 38 }}>
                <PanelScene
                  open={open}
                  facing={facing}
                  testing={testing}
                  metrics={metrics}
                  onRunTest={runTest}
                  onClose={() => setOpen(false)}
                />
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
`;export{e as default};