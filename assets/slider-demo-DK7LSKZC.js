var e=`import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export default function SliderDemo() {
  const [volume, setVolume] = useState([60]);
  return (
    <div className="grid w-full max-w-sm gap-1">
      <div className="flex justify-between">
        <Label>Volume</Label>
        <span className="text-sm text-text-muted tabular-nums">{volume[0]}%</span>
      </div>
      <Slider value={volume} onValueChange={setVolume} max={100} step={1} aria-label="Volume" />
    </div>
  );
}
`;export{e as default};