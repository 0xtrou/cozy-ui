var e=`import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function SwitchDemo() {
  const [music, setMusic] = useState(true);
  return (
    <div className="grid gap-4">
      <Label className="cursor-pointer"><Switch checked={music} onCheckedChange={setMusic} /> Music {music ? "on" : "off"}</Label>
      <Label className="cursor-pointer"><Switch /> Vibration</Label>
      <Label><Switch disabled defaultChecked /> Cloud save (offline)</Label>
    </div>
  );
}
`;export{e as default};