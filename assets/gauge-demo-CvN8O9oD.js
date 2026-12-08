var e=`import * as React from "react";
import { Gauge, type GaugeZone } from "@/components/ui/gauge";
import { Knob } from "@/components/ui/knob";
import { Button } from "@/components/ui/button";

const ZONES: GaugeZone[] = [
  { from: 0, to: 6, tone: "success" },
  { from: 6, to: 8.2, tone: "warning" },
  { from: 8.2, to: 10, tone: "danger" },
];

export default function Demo() {
  const [pressure, setPressure] = React.useState(5.4);
  const [testing, setTesting] = React.useState(false);

  const runTest = () => {
    setTesting(true);
    window.setTimeout(() => {
      setPressure(7.6);
      setTesting(false);
    }, 650);
  };

  return (
    <div className="grid w-full gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Gauge value={pressure} min={0} max={10} unit="bar" label="Discharge pressure" zones={ZONES} pending={testing} />
        <Gauge value={pressure * 14} min={0} max={140} unit="L/m" label="Flow rate" variant="semi" zones={[
          { from: 0, to: 90, tone: "info" },
          { from: 90, to: 120, tone: "warning" },
          { from: 120, to: 140, tone: "danger" },
        ]} />
      </div>
      <Gauge value={pressure} min={0} max={10} unit="bar" label="Manifold load (linear)" variant="linear" zones={ZONES} />
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Knob value={pressure} min={0} max={10} step={0.2} unit="bar" label="Simulated pressure" size="sm" onValueChange={setPressure} />
        <Button variant="reward" pending={testing} onClick={runTest}>
          {testing ? "Testing…" : "Run pressure test"}
        </Button>
      </div>
    </div>
  );
}
`;export{e as default};