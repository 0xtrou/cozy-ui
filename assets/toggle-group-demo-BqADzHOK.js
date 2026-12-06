var e=`import { Toggle, ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { RainGlyph } from "@/components/ui/glyphs";

export default function ToggleGroupDemo() {
  return (
    <div className="grid justify-items-center gap-5">
      <ToggleGroup type="single" defaultValue="day" aria-label="Time of day">
        <ToggleGroupItem value="dawn">Dawn</ToggleGroupItem>
        <ToggleGroupItem value="day">Day</ToggleGroupItem>
        <ToggleGroupItem value="dusk">Dusk</ToggleGroupItem>
        <ToggleGroupItem value="night">Night</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup type="multiple" defaultValue={["chickens", "fish"]} aria-label="Show on map">
        <ToggleGroupItem value="chickens">Chickens</ToggleGroupItem>
        <ToggleGroupItem value="fish">Fish</ToggleGroupItem>
        <ToggleGroupItem value="friends">Friends</ToggleGroupItem>
      </ToggleGroup>
      <Toggle aria-label="Rain forecast"><RainGlyph /> Rain forecast</Toggle>
    </div>
  );
}
`;export{e as default};