var e=`import * as React from "react";
import { SpatialProgress, SpatialText } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";

/** Length of the bar the demo fills, in metres. */
const BAR = 1.12;
/** Length of each bar of the row of tones, in metres, and where the row has its centres: wide enough for a name over each. */
const SHORT = 0.34;
const COLUMNS = [-0.6, -0.2, 0.2, 0.6];
/** Length of the bars of the last row, in metres. */
const HALF = 0.5;

export default function SpatialProgressDemo() {
  const [value, setValue] = React.useState(18);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState(false);

  // The bar fills a step at a time, as the 2D demo does, and begins again from the bottom once it is full.
  React.useEffect(() => {
    const id = window.setInterval(() => setValue((v) => (v >= 100 ? 12 : Math.min(100, v + 22))), 1200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <SpatialDemoFrame
      toggles={[
        { id: "pending", label: "Pending", checked: pending, onChange: setPending },
        { id: "error", label: "Error", checked: error, onChange: setError },
      ]}
      status={\`Experience: \${pending ? "in progress" : value + "%"}\`}
      camera={{ position: [0.1, 0.52, 1.5], fov: 38 }}
      target={[0, 0.3, 0]}
      orbit={{ minDistance: 0.6, maxDistance: 4.8 }}
    >
      <CozyConsole />
      {/* The bar of the 2D demo: its name above it on the left, how far it has got on the right. */}
      <SpatialText variant="small" tone="muted" position={[-BAR / 2 + 0.1, 0.56, 0.02]}>
        Experience
      </SpatialText>
      <SpatialText variant="small" position={[BAR / 2 - 0.07, 0.56, 0.02]}>
        {pending ? "…" : \`\${value}%\`}
      </SpatialText>
      <SpatialProgress id="demo-progress-experience" label="Experience" value={value} pending={pending} error={error} width={BAR} position={[0, 0.47, 0.02]} />
      {/* The tones of the kit, and small; a full bar glints. */}
      <SpatialText variant="small" tone="muted" align="center" position={[COLUMNS[0], 0.33, 0.02]}>
        Reward
      </SpatialText>
      <SpatialProgress id="demo-progress-reward" label="Reward" value={35} width={SHORT} position={[COLUMNS[0], 0.24, 0.02]} />
      <SpatialText variant="small" tone="muted" align="center" position={[COLUMNS[1], 0.33, 0.02]}>
        Success
      </SpatialText>
      <SpatialProgress id="demo-progress-success" label="Success" value={80} tone="success" width={SHORT} position={[COLUMNS[1], 0.24, 0.02]} />
      <SpatialText variant="small" tone="muted" align="center" position={[COLUMNS[2], 0.33, 0.02]}>
        Primary · sm
      </SpatialText>
      <SpatialProgress id="demo-progress-primary" label="Primary" value={12} tone="primary" size="sm" width={SHORT} position={[COLUMNS[2], 0.24, 0.02]} />
      <SpatialText variant="small" tone="muted" align="center" position={[COLUMNS[3], 0.33, 0.02]}>
        Complete
      </SpatialText>
      <SpatialProgress id="demo-progress-complete" label="Complete" value={100} tone="success" width={SHORT} position={[COLUMNS[3], 0.24, 0.02]} />
      {/* Something in flight, and something that went wrong. */}
      <SpatialProgress id="demo-progress-syncing" label="Syncing" value={72} pending width={HALF} position={[-HALF / 2 - 0.05, 0.04, 0.02]} />
      <SpatialProgress id="demo-progress-failed" label="Upload failed" value={46} error width={HALF} position={[HALF / 2 + 0.05, 0.04, 0.02]} />
    </SpatialDemoFrame>
  );
}
`;export{e as default};