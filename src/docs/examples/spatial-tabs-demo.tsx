import * as React from "react";
import { SpatialTabs, SpatialTabsContent, SpatialTabsTrigger, SpatialText, useSpatialMeasure } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** One line of a panel, set on the panel's first line: the measured line box centres the text at its own
 * height below the panel's top-left corner. */
function PanelLine({ text }: { text: string }) {
  const measure = useSpatialMeasure();
  const line = measure(text, "small");
  return (
    <SpatialText variant="small" tone="muted" box={{ x: 0, y: line.height / 2 }}>
      {text}
    </SpatialText>
  );
}

/** The tabs of the demo, inside the scene: the four rooms of the farm, one trigger carrying a glyph. */
function FarmTabs({ onPick }: { onPick: (where: string) => void }) {
  const [tab, setTab] = React.useState("fields");
  const pick = (next: string) => {
    setTab(next);
    onPick(next);
  };
  return (
    <SpatialTabs label="Farm" value={tab} onValueChange={pick} position={[0, 0.6, 0.02]}>
      <SpatialTabsTrigger value="fields" label="Fields" glyph="rice" />
      <SpatialTabsTrigger value="orchard" label="Orchard" />
      <SpatialTabsTrigger value="barn" label="Barn" />
      <SpatialTabsTrigger value="weather" label="Weather" />
      <SpatialTabsContent value="fields">
        <PanelLine text="Rice and vegetable plots: plant, wait, harvest." />
      </SpatialTabsContent>
      <SpatialTabsContent value="orchard">
        <PanelLine text="Banana grove and luffa trellis." />
      </SpatialTabsContent>
      <SpatialTabsContent value="barn">
        <PanelLine text="Chicken coop and fish pond." />
      </SpatialTabsContent>
      <SpatialTabsContent value="weather">
        <PanelLine text="Two days of rain, then sun for the rest of the week." />
      </SpatialTabsContent>
    </SpatialTabs>
  );
}

export default function SpatialTabsDemo() {
  const [tab, setTab] = React.useState("fields");
  return (
    <SpatialDemoFrame
      status={`On: ${tab} · Press a trigger; the indicator slides beneath it and the panel rises in.`}
      camera={{ position: [0.02, 0.56, 1.7], fov: 38 }}
      target={[0, 0.46, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <FarmTabs onPick={setTab} />
    </SpatialDemoFrame>
  );
}
