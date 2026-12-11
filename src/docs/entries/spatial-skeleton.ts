import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "spatial-skeleton",
  title: "Spatial Skeleton",
  file: "spatial-skeleton",
  section: "Feedback",
  order: 40,
  short: "3D Cozy skeleton: a sunken placeholder in --cz-radius-md whose sheen slides across it, round after round, on the rule's own cz-sheen.",
  card: {
    what: "The kit's placeholder with real depth: a sunken well and the sheen of its rule sliding across it.",
    props: "width, height, radius",
  },
  dependencies: ["three", "@react-three/fiber"],
  description:
    "3D Cozy skeleton, the .cz-skeleton of the kit with real depth: a sunken well in --cz-radius-md with the well's shadows, and over it the sheen layer of its rule — one image 300% of the placeholder's width, slid from 100% to -50% by cz-sheen, round after round. Under Liquid Glass it is the clear fill with the rim, the white sheen sliding over it. Size it like the content it stands for, so nothing jumps.",
  examples: [
    {
      id: "spatial-skeleton-demo",
      description: "A round placeholder and two lines, as the 2D demo lays them out. Switch Liquid Glass on to see the clear fill with the white sheen.",
    },
  ],
  usage: `import { Canvas } from "@react-three/fiber"
import { SpatialSkeleton, SpatialProvider } from "@0xtrou/cozy-ui/spatial"

<SpatialProvider>
  <Canvas camera={{ position: [0, 0.4, 1.7], fov: 38 }}>
    <SpatialSkeleton width={0.21} height={0.21} radius={999} position={[-0.5, 0.3, 0]} />
    <SpatialSkeleton width={0.72} height={0.075} position={[0.1, 0.36, 0]} />
  </Canvas>
</SpatialProvider>`,
  props: [
    { name: "width / height", type: "number", default: "", description: "How wide and how tall the placeholder is, in scene units (meters). Size it like the content it stands for, as the 2D docs say." },
    { name: "radius", type: "number", default: "--cz-radius-md (12)", description: "The corners, in design px. The 2D demos round a whole placeholder with a class: give --cz-radius-full (999) for a disc." },
    { name: "material", type: '"plastic" | "glass"', default: "inherits data-material", description: "Tactile plastic, or Liquid Glass: the clear fill with the rim, the white sheen sliding over it." },
    { name: "position / rotation / scale", type: "[number, number, number] / number", default: "[0, 0, 0] / 1", description: "3D transform in scene units (meters)." },
    { name: "box", type: "SpatialBox", default: "", description: "Where the placeholder stands in the frame around it (useSpatialFrame), in design px: as big as the box. `width`, `height` and `position` are then not read." },
    { name: "lift", type: "number", default: "0", description: "How far the placeholder stands off the face it is on, in design px, when `box` places it." },
  ],
  notes: [
    "Built from the same numbers as the 2D `.cz-skeleton`: --cz-radius-md corners, the well's shadows (`var(--cz-shadow-well)`) cut into a sunken face of --cz-surface-sunken, and the sheen layer read from the rule — `linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--cz-surface-top) 70%, transparent) 50%, transparent 70%)` on one image 300% of the placeholder's width and its whole height (`background-size: 300% 100%`).",
    "The sheen slides on cz-sheen, the rule's own shorthand (`cz-sheen 1.6s ease-in-out infinite`) read by `kitAnimation` and carried by a SpatialFlow, as `background-position` slides the layer of a 2D background: from 100% (the image's right edge on the box's right edge) to -50%. Under `prefers-reduced-motion` the sheen stands still.",
    "Under Liquid Glass the face is the clear fill (`var(--cz-glass-fill)`, the veil of the glass surface) with the rim, and the rule's white sheen (`rgb(255 255 255 / 0.45)` at 50%) slides over it. The surface lays none of its own sheen: the glass rule names none.",
    "It takes no place on the SpatialA11yMirror, as the 2D one is aria-hidden: a skeleton holds the place of content that is not there yet.",
    "A placeholder of any shape the 2D classes make of one is not carried yet: this one is a rounded rectangle, or a whole disc with --cz-radius-full.",
    "The 2D one is sized by classes (`h-5 w-3/4`, `size-14 rounded-full`); this one takes `width` and `height` in scene units, or a `box` on a board, so what it stands for decides its size, as the 2D docs tell.",
  ],
};
