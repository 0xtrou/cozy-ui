import { SpatialSeparator, SpatialText } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The length of the groove of the 2D demo's block, the max-w-sm of the kit, in metres. */
const BLOCK = 1.44;
const LEFT = -BLOCK / 2;

export default function SpatialSeparatorDemo() {
  return (
    <SpatialDemoFrame
      status="A carved groove under a title, and a row parted by vertical grooves."
      camera={{ position: [0.02, 0.42, 1.62], fov: 38 }}
      target={[0, 0.26, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The head of the 2D demo's block, and the groove under it. */}
      <SpatialText position={[LEFT + 0.02, 0.52, 0.02]}>Cloudvale</SpatialText>
      <SpatialText variant="small" tone="muted" align="left" position={[LEFT + 0.02, 0.45, 0.02]}>
        A village in the clouds, population 12.
      </SpatialText>
      <SpatialSeparator position={[0, 0.36, 0.02]} />
      {/* The row of the 2D demo, its words parted by vertical grooves. */}
      <SpatialText position={[LEFT + 0.08, 0.24, 0.02]}>Fields</SpatialText>
      <SpatialSeparator orientation="vertical" length={0.1} position={[LEFT + 0.36, 0.24, 0.02]} />
      <SpatialText position={[LEFT + 0.52, 0.24, 0.02]}>Barn</SpatialText>
      <SpatialSeparator orientation="vertical" length={0.1} position={[LEFT + 0.78, 0.24, 0.02]} />
      <SpatialText position={[LEFT + 0.94, 0.24, 0.02]}>Market</SpatialText>
    </SpatialDemoFrame>
  );
}
