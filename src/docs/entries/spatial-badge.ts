import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-badge",
  title: "Spatial Badge",
  file: "spatial-badge",
  section: "Data display",
  order: 10,
  short: "3D Cozy badge: a small raised chip on its variant's face, dropping 3px of outline in plastic or lying flat under Liquid Glass, bobbing when it bounces.",
  card: {
    what: "The kit's chip with real depth: nine variants on their faces (reward and default share one), a drop of outline under each, and a bob that draws the eye.",
    props: "label, variant, bounce",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy badge, the .cz-badge of the kit with real depth: a chip sized by its label in --cz-border-thin and --cz-radius-sm, its face the rule's own --face under the satin dome with the two inset lines of its box-shadow, and 3px of outline thrown under it. Under Liquid Glass it lies flat, cut --cz-radius-full: the tint of --face (deepened for the prominent set, --cz-glass-tint-info for info), the kit's sheen and rim, and the rule's soft drop behind it. A bouncing chip plays cz-bob, the rule's own shorthand.",
  examples: [
    {
      id: "spatial-badge-demo",
      description: "The eight faces of the chip, and one that bounces. Orbit with the pointer; switch Liquid Glass on to see the chips lie flat.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialBadge, SpatialProvider } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialBadge label="Ripe" variant="success" position={[-0.2, 0.3, 0]} />
    <SpatialBadge label="+120" variant="outline" bounce position={[0.2, 0.3, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "label", type: "string", default: "", description: "The one line the chip shows, in --fg, sized as .cz-badge sets its text (sm on a 1.4 line)." },
    { name: "variant", type: '"default" | "reward" | "primary" | "secondary" | "success" | "info" | "accent" | "destructive" | "outline"', default: '"default"', description: "The face and label colour of the chip, the rule's own --face and --fg. Default is the reward colour, and reward names it on its own (.cz-badge--reward); outline is the plain surface face with no shadow in plastic." },
    { name: "bounce", type: "boolean", default: "false", description: ".cz-badge--bounce: the chip bobs gently on cz-bob to draw the eye. Use one at a time, as the 2D docs say." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: a flat capsule cut --cz-radius-full, tinted like the glass rule tints it, with the kit's sheen and rim." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the chip stands in the frame around it (useSpatialFrame), in design px: as big as the box. `position` is then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the chip stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.cz-badge`: 2px of vertical padding and --cz-space-3 of side padding round the label, a --cz-border-thin outline stands round all of it (none under Liquid Glass, where the rule takes it away and the chip rounds off to --cz-radius-full), the face is `var(--cz-shadow-plastic), var(--face)` — or the plain face of `.cz-badge--outline` — and the rule's two inset lines lie over it.",
    "Every colour is the rule's own: the nine variants are the --face and --fg their rules set (reward and default are one face), read through the theme, and the chip is cut from the tone each face names — `.cz-badge--info` and `.cz-badge--accent` are tones of their own. Under Liquid Glass the prominent set (primary, success, info, destructive) keeps `--cz-glass-tint` of a face deepened toward the text, the soft set (default, reward, secondary, accent) keeps `--cz-glass-tint-soft`, and info keeps `--cz-glass-tint-info`, as glass.css:189 says.",
    "`bounce` plays cz-bob, the rule's own shorthand (`cz-bob 1.6s ease-in-out infinite`), read by `kitAnimation` and looped with `useSpatialLoop`. Under `prefers-reduced-motion` nothing moves.",
    "An icon inside a chip (`.cz-badge img`, `.cz-badge svg` at 1.1em) is not carried yet: the chip shows one line of text.",
    "The blurred contact shadow of the rule (`0 7px 8px -4px var(--cz-contact)`) is not painted: it is the shadow the scene's directional light really casts on the block, as on every raised piece.",
    "It takes no place on the SpatialA11yMirror, as the 2D chip takes no role: a badge is read with the text around it.",
  ],
};
