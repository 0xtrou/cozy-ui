var e=`import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function RadioGroupDemo() {
  return (
    <RadioGroup defaultValue="normal" aria-label="Difficulty">
      <Label className="cursor-pointer"><RadioGroupItem value="relaxed" /> Relaxed: crops never wilt</Label>
      <Label className="cursor-pointer"><RadioGroupItem value="normal" /> Normal</Label>
      <Label className="cursor-pointer"><RadioGroupItem value="busy" /> Busy farmer: more orders, more weather</Label>
    </RadioGroup>
  );
}
`;export{e as default};