var e=`import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export default function CheckboxDemo() {
  return (
    <div className="grid gap-3">
      <Label className="cursor-pointer"><Checkbox defaultChecked /> Water the seedlings</Label>
      <Label className="cursor-pointer"><Checkbox /> Let neighbours help with watering</Label>
      <Label><Checkbox disabled /> Unlocks at level 5</Label>
    </div>
  );
}
`;export{e as default};