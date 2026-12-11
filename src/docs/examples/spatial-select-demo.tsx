import * as React from "react";
import { SpatialMenuLabel, SpatialMenuSeparator, SpatialSelect, SpatialSelectOption } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Where the two triggers stand, in metres: the single select at the left, the multiple one at the right. */
const CROP: [number, number, number] = [-0.58, 0.74, 0.02];
const TOPPINGS: [number, number, number] = [0.42, 0.74, 0.02];

export default function SpatialSelectDemo() {
  const [crop, setCrop] = React.useState("rice");
  const [toppings, setToppings] = React.useState<readonly string[]>(["eggs"]);
  const [log, setLog] = React.useState("");
  const say = (what: string) => setLog(what);
  const pickCrop = (value: string | readonly string[]) => {
    setCrop(value as string);
    say(`Crop: ${value}.`);
  };
  const pickToppings = (value: string | readonly string[]) => {
    const set = value as readonly string[];
    setToppings(set);
    say(set.length ? `Toppings: ${set.join(", ")}.` : "Toppings: none.");
  };

  return (
    <SpatialDemoFrame
      status={log || `Crop: ${crop}. Toppings: ${toppings.join(", ")}. Press a trigger, step with the arrows, or type to reach a row.`}
      camera={{ position: [0, -0.05, 3.2], fov: 38 }}
      target={[0, 0.28, 0]}
      orbit={{ minDistance: 1.2, maxDistance: 6.5 }}
    >
      <CozyConsole />
      {/* The crop select is open from the start, so the page shows the board before anyone presses the trigger:
          the groups of the 2D demo as the menu's label and separator rows, and the check stamped into the chosen one. */}
      <SpatialSelect id="demo-select-crop" label="Crop" placeholder="Pick a crop…" defaultValue="rice" onValueChange={pickCrop} defaultOpen position={CROP} width={0.46}>
        <SpatialMenuLabel label="Fields" />
        <SpatialSelectOption value="rice" label="Rice" />
        <SpatialSelectOption value="corn" label="Corn" />
        <SpatialSelectOption value="sweet-potato" label="Sweet potato" />
        <SpatialMenuSeparator />
        <SpatialMenuLabel label="Garden" />
        <SpatialSelectOption value="luffa" label="Luffa gourd" />
        <SpatialSelectOption value="spinach" label="Water spinach" />
        <SpatialSelectOption value="pumpkin" label="Pumpkin (level 9)" disabled />
      </SpatialSelect>
      {/* The multiple one stays open while rows are marked and unmarked; the trigger says the set joined with ", ". */}
      <SpatialSelect id="demo-select-toppings" label="Toppings" multiple placeholder="Pick toppings…" defaultValue={["eggs"]} onValueChange={pickToppings} position={TOPPINGS} width={0.46}>
        <SpatialSelectOption value="eggs" label="Eggs" />
        <SpatialSelectOption value="mushrooms" label="Mushrooms" />
        <SpatialSelectOption value="cheese" label="Cheese" />
        <SpatialSelectOption value="chili" label="Chili" />
      </SpatialSelect>
    </SpatialDemoFrame>
  );
}
