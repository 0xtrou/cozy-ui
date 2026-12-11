import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-status-indicator",
  title: "Spatial Status Indicator",
  file: "spatial-status-indicator",
  section: "Simulation & controls",
  order: 20,
  short: "3D Cozy status: the jewel lamp of the kit — circle, diamond, square, spinner — beside its label, in the framed pill or bare, its ring pulsing on the active states.",
  card: {
    what: "The kit's status lamp with real depth: a glowing jewel in the shape its kind draws, on the pill of the kit.",
    props: "status, label, variant, pulse, selected",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy status indicator, the .cz-status of the kit with real depth: a jewel lamp — the circle of an online or idle kind, the diamond of a warning, the square of an error, the spinner of a pending one and the flat disc of an offline one — beside its label, in the framed pill or as a bare row or dot. The lamp is painted from its rule (the glow, the jewel gradient, the outline ring) and the pill is the kit's raised block: rim light, 3px wall, 1.5px outline band. Active statuses pulse their ring out of the lamp and away (cz-status-ring); a pending one spins (cz-spin). It reads to screen readers as role=\"status\" on its SpatialA11yMirror. Under Liquid Glass the pill is a strip of tinted glass.",
  examples: [
    {
      id: "spatial-status-indicator-demo",
      description: "The six kinds in pills, as a bare inline row and as dots, with the pulse and the selection ring. Switch Pulse and Selected below.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialProvider, SpatialA11yMirror, SpatialStatusIndicator } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas shadows camera={{ position: [0, 0.4, 1.4], fov: 38 }}>
    <SpatialStatusIndicator status="online" label="Pump A running" position={[-0.35, 0.3, 0]} />
    <SpatialStatusIndicator status="warning" position={[0.35, 0.3, 0]} />
  </Canvas>
  <SpatialA11yMirror />
</SpatialProvider>`,
  props: [
    { name: "status", type: '"online" | "idle" | "pending" | "warning" | "error" | "offline"', default: "required", description: "The kind: it draws the lamp's shape — circle, diamond, square, spinner — and its --lamp colour (--cz-success-bright, --cz-info, --cz-reward, --cz-danger), and reads its own name when no label is given." },
    { name: "label", type: "string", default: "the status's name", description: "The words beside the lamp. Left out, \"Online\", \"Idle\", \"Pending\", \"Warning\", \"Error\" or \"Offline\", as the 2D component reads them." },
    { name: "variant", type: '"pill" | "inline" | "dot"', default: '"pill"', description: "The framed pill of the kit, a bare row, or the lamp alone (.cz-status--pill, --inline, --dot). A dot carries no text; its name goes to aria-label on the mirror." },
    { name: "pulse", type: "boolean", default: "auto", description: "The ambient ring pulse round the lamp (cz-status-ring). Left out, the active statuses pulse: online, pending, warning and error." },
    { name: "selected", type: "boolean", default: "false", description: "The flush ring of .cz-status[data-selected=\"true\"], 3px of --cz-ring round the indicator." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the pill a strip of tinted glass with no border, its rim and sheen on the face." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the indicator stands in the frame around it (useSpatialFrame: a board, a window that scrolls), in design px, centred on the box: an indicator is as wide as its own label makes it, so the box places it and does not stretch it." },
    { name: "lift", type: "number", default: "0", description: "How far the indicator stands off the face it is on, in design px, when `box` places it." },
    { name: "id", type: "string", default: "auto", description: "Stable id for SpatialA11yMirror." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.cz-status`: a 12px lamp in a 2px outline ring, its jewel `radial-gradient(circle at 35% 30%, #fff 0 18%, var(--lamp) 55%)` read from the rule and its glow the rule's own `0 0 8px` of the lamp at 65%; the pill `4px var(--cz-space-3)` tall in its padding, `--cz-space-2` between lamp and label, on a 3px wall inside a 1.5px outline band.",
    "Every animation is the rule's own shorthand read by `kitAnimation`: `cz-status-ring` runs the pulse ring out of the lamp and away (a `SpatialLoop` carries it: scale 0.85 to 1.9, opacity 0.75 to 0), and `cz-spin` turns a pending lamp's spinner. Under `prefers-reduced-motion` nothing pulses or spins.",
    "The lamp is a painted plane of its own, one glow wider each way, so the glow and the pulse ring reach past the row as the 2D box-shadow and `::after` do — the pill's face alone would clip them.",
    "In Liquid Glass the pill keeps the treatment glass.css gives it: no border, `--cz-surface` at `--cz-glass-board`, the sheen and the rim on the face. Its outer float shadow is not carried: a painted face throws no blurred drop.",
    "Mount `<SpatialA11yMirror />` inside `<SpatialProvider>` so it is a real `role=\"status\"` for screen readers — the lamp alone (the dot variant) carries its name as an aria-label. Nothing can focus it or change it by key.",
    "Not carried from the 2D component: a `label` of any ReactNode (a string here), and the SelectionProvider sync — `entityId` has no counterpart, so `selected` is a prop of its own.",
  ],
};
