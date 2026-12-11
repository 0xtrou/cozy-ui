import * as React from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SpatialAccordion } from "@/spatial";
import { CozyConsole, DemoField, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import type { AccordionRow } from "@/spatial/accordion-state";

/** The three rows of the 2D demo. */
const ROWS: AccordionRow[] = [
  { value: "grow", title: "How do crops grow while I'm away?", content: "They keep growing in real time. Ripe crops wait for you; nothing is lost." },
  { value: "visit", title: "Can friends visit my village?", content: "Yes. They can walk around, water a plot for you and leave a gift at the gate." },
  { value: "rain", title: "What happens when it rains?", content: "Bring drying rice inside. Fields love it: rain waters every plot at once." },
];

export default function SpatialAccordionDemo() {
  const [type, setType] = React.useState<"single" | "multiple">("single");
  return (
    <SpatialDemoFrame
      controls={
        <DemoField label="Type">
          <ToggleGroup type="single" value={type} onValueChange={(v) => v && setType(v as "single" | "multiple")} aria-label="Accordion type">
            <ToggleGroupItem value="single">Single</ToggleGroupItem>
            <ToggleGroupItem value="multiple">Multiple</ToggleGroupItem>
          </ToggleGroup>
        </DemoField>
      }
      status={type === "single" ? "Single: one row open, and it folds back." : "Multiple: every row on its own."}
      camera={{ position: [0.02, 0.16, 1.7], fov: 38 }}
      target={[0, 0.14, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The rows of the 2D demo, the first open, unfolding on the rule's own motion. */}
      <SpatialAccordion type={type} collapsible defaultValue={type === "single" ? "grow" : ["grow"]} items={ROWS} position={[0, 0.14, 0.01]} />
    </SpatialDemoFrame>
  );
}
