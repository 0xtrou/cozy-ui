import * as React from "react";
import { SpatialKnob } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

export default function SpatialKnobDemo() {
  const [speed, setSpeed] = React.useState(45);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
        { id: "disabled", label: "Disabled", checked: disabled, onChange: setDisabled },
      ]}
      status={`Pump speed: ${speed}%`}
      camera={{ position: [0.1, 0.35, 1.6], fov: 38 }}
      target={[0, 0.24, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The dial of the 2D demo: drag it up and down, hold Shift for a fine one, wheel it, or step it by key. */}
      <SpatialKnob
        id="demo-knob-speed"
        label="Pump speed"
        value={speed}
        onValueChange={setSpeed}
        onValueCommit={setSpeed}
        min={0}
        max={100}
        step={5}
        unit="%"
        size="lg"
        tone="reward"
        pending={pending}
        error={error}
        disabled={disabled}
        position={[0, 0.44, 0.02]}
      />
      {/* The tones of the kit, and the three sizes of the rule. */}
      <SpatialKnob id="demo-knob-primary" label="Frequency" defaultValue={30} size="sm" tone="primary" position={[-0.62, 0.04, 0.02]} />
      <SpatialKnob id="demo-knob-success" label="Flow" defaultValue={65} size="md" tone="success" position={[0, 0.02, 0.02]} />
      <SpatialKnob id="demo-knob-info" label="Mix" defaultValue={80} ticks={7} size="lg" tone="info" position={[0.66, 0, 0.02]} />
    </SpatialDemoFrame>
  );
}
