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
