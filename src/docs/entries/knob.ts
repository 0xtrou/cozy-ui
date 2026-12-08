import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "knob",
  title: "Knob",
  file: "knob",
  extraFiles: ["selection-core"],
  dependencies: [],
  description:
    "Tactile 3D rotary dial for throttle, pump speed, frequency or mix controls. Supports vertical pointer/touch drag, mouse wheel, keyboard arrows and standardized pending, error and disabled states.",
  examples: [
    { id: "knob-demo", description: "Drag vertically (hold Shift for fine control), scroll or use arrow keys. Toggle pending, error and disabled states below." },
  ],
  usage: `import { Knob } from "@/components/ui/knob"

<Knob
  value={speed}
  min={0}
  max={100}
  step={5}
  unit="%"
  label="Pump speed"
  onValueChange={setSpeed}
  onValueCommit={(v) => sendCommand({ speed: v })}
/>`,
  props: [
    { name: "value / defaultValue", type: "number", default: "min", description: "Controlled or uncontrolled dial value." },
    { name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "Scale bounds and snap increment." },
    { name: "ticks", type: "number", default: "11", description: "Number of collar tick marks (0 hides ticks)." },
    { name: "unit / label", type: "string / ReactNode", default: "", description: "Unit appended to the numeric readout and label beneath the dial." },
    { name: "size / tone", type: '"sm" | "md" | "lg" / "primary" | "reward" | "success" | "info"', default: '"md" / "reward"', description: "Dial diameter and active arc/pointer accent." },
    { name: "pending / error / disabled", type: "boolean / boolean | string / boolean", default: "false", description: "Standardized control states shared with Button, Switch and Slider." },
    { name: "entityId", type: "string", default: "", description: "Syncs selection highlight with SelectionProvider." },
    { name: "onValueChange / onValueCommit", type: "(value: number) => void", default: "", description: "Live drag callback and final commit callback." },
  ],
};
