var e=`import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function SliderRange() {
  const [range, setRange] = useState([20, 70]);
  return (
    <div className="grid w-full max-w-sm gap-1">
      <div className="flex justify-between">
        <Label>Price range</Label>
        <span className="text-sm text-text-muted tabular-nums">{range[0]}–{range[1]} coins</span>
      </div>
      <Slider value={range} onValueChange={setRange} max={100} step={5} aria-label="Price range" />
      <Label className="mt-3">Disabled</Label>
      <Slider defaultValue={[40]} disabled aria-label="Disabled" />
    </div>
  );
}
`;export{e as default};