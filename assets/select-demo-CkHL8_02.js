var e=`import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SelectDemo() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Label>Crop to plant</Label>
      <Select>
        <SelectTrigger aria-label="Crop"><SelectValue placeholder="Pick a crop…" /></SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fields</SelectLabel>
            <SelectItem value="rice">Rice</SelectItem>
            <SelectItem value="corn">Corn</SelectItem>
            <SelectItem value="sweet-potato">Sweet potato</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Garden</SelectLabel>
            <SelectItem value="luffa">Luffa gourd</SelectItem>
            <SelectItem value="spinach">Water spinach</SelectItem>
            <SelectItem value="pumpkin" disabled>Pumpkin (level 9)</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
`;export{e as default};