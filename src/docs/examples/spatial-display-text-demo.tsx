import { SpatialDisplayText } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The three fixed sizes, a column on the left (positions are the centres of the words). The hero follows a board, so the demo leaves it out. */
const SIZES = [
  { size: "xl", y: 0.42 },
  { size: "lg", y: 0.22 },
  { size: "md", y: 0.04 },
] as const;

/** The five tones, a column on the right at the medium size. */
const TONES = [
  { tone: "surface", y: 0.42 },
  { tone: "reward", y: 0.28 },
  { tone: "primary", y: 0.14 },
  { tone: "success", y: 0 },
  { tone: "info", y: -0.14 },
] as const;

export default function SpatialDisplayTextDemo() {
  return (
    <SpatialDemoFrame
      status="The display text of the kit: three sizes, and five tones at the medium size."
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {SIZES.map(({ size, y }) => (
        <SpatialDisplayText key={size} size={size} position={[-0.38, y, 0.02]}>
          {size === "xl" ? "PERFECT!" : size === "lg" ? "LEVEL UP!" : "Combo x3"}
        </SpatialDisplayText>
      ))}
      {TONES.map(({ tone, y }) => (
        <SpatialDisplayText key={tone} tone={tone} size="md" position={[0.56, y, 0.02]}>
          {tone}
        </SpatialDisplayText>
      ))}
    </SpatialDemoFrame>
  );
}
