var e=`import * as React from "react";
import { SpatialTree } from "@/spatial";
import { SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { PropStage } from "@/docs/spatial/prop-stage";

/** The grove: seven trees along the back, each with its own tone and scale, so the three greens show side by side. */
const GROVE = [
  { x: -6, tone: 0, scale: 1 },
  { x: -4, tone: 1, scale: 1.2 },
  { x: -2, tone: 2, scale: 0.9 },
  { x: 0, tone: 0, scale: 1.35 },
  { x: 2, tone: 1, scale: 1 },
  { x: 4, tone: 2, scale: 1.1 },
  { x: 6, tone: 0, scale: 0.95 },
] as const;

export default function SpatialTreeDemo() {
  const [breeze, setBreeze] = React.useState(false);
  return (
    <SpatialDemoFrame
      toggles={[{ id: "breeze", label: "Breeze", checked: breeze, onChange: setBreeze }]}
      status={\`Breeze: \${breeze ? "on" : "off"}\`}
      camera={{ position: [0, 3, 11], fov: 38 }}
      target={[0, 1.4, 0]}
      orbit={{ minDistance: 3, maxDistance: 20 }}
    >
      <PropStage />
      {GROVE.map(({ x, tone, scale }) => (
        <SpatialTree key={x} position={[x, 0, -2]} tone={tone} scale={scale} sway={breeze ? 0.03 : 0} />
      ))}
      <SpatialTree position={[-1, 0, 2]} tone={1} scale={0.6} />
      <SpatialTree position={[1.4, 0, 2.4]} tone={2} scale={0.5} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};