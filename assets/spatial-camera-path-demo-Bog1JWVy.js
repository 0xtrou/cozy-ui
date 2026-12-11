var e=`import * as React from "react";
import { SpatialCameraPath, SpatialClock, SpatialLabel, SpatialTree, type CameraKey, type CameraShake } from "@/spatial";
import { DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { PropStage } from "@/docs/spatial/prop-stage";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

/** The grove: [x, z] of each tree, in metres. */
const GROVE: [number, number][] = [[-2.2, -0.6], [-1.2, -1.8], [0.2, -1.5], [1.5, -1.9], [2.4, -0.4], [2.2, 1.9], [-2.5, 0.9], [-0.9, 0.4], [0.6, -0.2], [1.0, 2.0]];
/** A quiet walk: in from the left, through the aisle, out on the right, round and back to where it began. */
const KEYS: CameraKey[] = [
  { at: 0, position: [-3.4, 1.3, 3.2], target: [0, 0.6, -0.5], fov: 42 },
  { at: 2, position: [-1.6, 0.9, 2.6], target: [0, 0.6, -0.4], fov: 46 },
  { at: 4, position: [-0.2, 0.55, 0.9], target: [0.8, 0.7, -1.2], fov: 52 },
  { at: 6, position: [3.0, 0.9, 0.9], target: [0, 0.7, -0.5], fov: 46 },
  { at: 7, position: [3.4, 1.2, 2.6], target: [0, 0.6, -0.5], fov: 44 },
  { at: 8, position: [-3.4, 1.3, 3.2], target: [0, 0.6, -0.5], fov: 42 },
];
const SHAKES: CameraShake[] = [{ at: 4, amount: 0.015, width: 0.3 }];

export default function GroveDemo() {
  const [time, setTime] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [ride, setRide] = React.useState(true);
  const [portrait, setPortrait] = React.useState(false);
  const [breeze, setBreeze] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      setTime((t) => (t + delta) % 8);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "ride", label: "Ride the path", checked: ride, onChange: setRide },
        { id: "portrait", label: "Portrait", checked: portrait, onChange: setPortrait },
        { id: "breeze", label: "Breeze", checked: breeze, onChange: setBreeze },
      ]}
      controls={
        <DemoField label="Time">
          <div className="w-44">
            <Slider value={[time]} min={0} max={8} step={0.01} aria-label="Time in seconds" onValueChange={([v]) => setTime(v)} />
          </div>
          <Button size="sm" variant="outline" onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Play"}
          </Button>
        </DemoField>
      }
      status={\`t = \${time.toFixed(2)} s\`}
      camera={{ position: [-3.4, 1.3, 3.2], fov: 42 }}
      target={[0, 0.6, -0.5]}
      orbit={{ minDistance: 0.8, maxDistance: 10, enabled: !ride }}
    >
      <PropStage radius={6} />
      <SpatialClock time={time}>
        {GROVE.map(([x, z], i) => (
          <SpatialTree key={i} position={[x, 0, z]} scale={0.3} tone={i} sway={breeze ? 0.04 : 0} />
        ))}
        <SpatialLabel text="Grove" subtitle={\`t = \${time.toFixed(1)} s\`} position={[0, 1.15, -0.5]} />
        <SpatialCameraPath keys={KEYS} shakes={SHAKES} portrait={portrait ? true : "auto"} enabled={ride} />
      </SpatialClock>
    </SpatialDemoFrame>
  );
}
`;export{e as default};