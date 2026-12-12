var e=`import * as React from "react";
import { SpatialScreenFlash } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** The flash peaks at these clock times, in seconds from mount: one every two seconds. */
const PEAKS = [0.4, 2.4, 4.4, 6.4];

export default function SpatialScreenFlashDemo() {
  const [reward, setReward] = React.useState(false);
  return (
    <SpatialDemoFrame
      status={\`The flash peaks at \${PEAKS.join(", ")} s, and fades either side of each: \${reward ? "reward" : "surface"} wash.\`}
      camera={{ position: [0.05, 0.3, 1.9], fov: 38 }}
      target={[0, 0.2, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
      toggles={[{ id: "reward", label: "Reward wash", checked: reward, onChange: setReward }]}
    >
      <CozyConsole />
      <SpatialScreenFlash at={PEAKS} tone={reward ? "reward" : "surface"} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};