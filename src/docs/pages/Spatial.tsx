import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";

const SPATIAL_COMPONENTS = [
  {
    slug: "spatial-button",
    name: "SpatialButton",
    what: "3D Cozy plastic button mesh + dedicated hit area that depresses physically along its local -Z axis on press, with hover/focus rim, pending 3D spinner, disabled state and optional CozySound click.",
    props: "label, variant, position, rotation, travel, pending, disabled, onPress",
  },
  {
    slug: "spatial-label",
    name: "SpatialLabel",
    what: "High-DPI 3D anchor pill that either faces the camera (billboard) or keeps a fixed angle, with occlusion rules (depth, hide or fade) when scene geometry blocks the view.",
    props: "text, subtitle, position, facing, occlusion, selected, tone",
  },
  {
    slug: "spatial-panel",
    name: "SpatialPanel",
    what: "Sculpted 3D Cozy board with title, metrics, embedded SpatialButton CTAs and close button — mounted flush on a machine or floating beside the selected object, with real depth occlusion.",
    props: "title, subtitle, metrics, size, anchor, facing, open, onClose",
  },
  {
    slug: "spatial-gauge",
    name: "SpatialGauge",
    what: "3D beveled circular dial with high-contrast scale ticks, threshold colour zones, oblique-readable numeric readout and a spring-driven 3D needle.",
    props: "label, value, min, max, unit, zones, position, radius",
  },
  {
    slug: "spatial-checkbox",
    name: "SpatialCheckbox",
    what: "The kit's checkbox with real depth: a well that turns into a raised success block carrying the check mark, with the kit's jelly and stamp animations.",
    props: "label, checked, defaultChecked, onCheckedChange, disabled, size",
  },
  {
    slug: "spatial-switch",
    name: "SpatialSwitch",
    what: "The kit's switch with real depth: a jewel thumb sliding across its well, with pending, error and disabled states.",
    props: "label, checked, onCheckedChange, pending, error, disabled, size",
  },
  {
    slug: "spatial-radio-group",
    name: "SpatialRadioGroup",
    what: "Round wells in a row or a column, the chosen one holding the success jewel. One keyboard tab stop with arrow keys.",
    props: "label, value, onValueChange, orientation, gap, disabled",
  },
  {
    slug: "spatial-toggle-group",
    name: "SpatialToggleGroup",
    what: "A sunken tray of keys that stay pressed in while chosen: one choice or several, laid out from their labels.",
    props: "label, type, value, onValueChange, gap, disabled",
  },
  {
    slug: "spatial-slider",
    name: "SpatialSlider",
    what: "A sunken track with a reward-coloured run and a jewel thumb to drag, click or step with the keyboard.",
    props: "label, value, min, max, step, onValueChange, pending, error, disabled, width",
  },
];

export function Spatial() {
  return (
    <article>
      <h1 className="doc-h1">Cozy Spatial (3D / VR / AR)</h1>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="default">@0xtrou/cozy-ui/spatial</Badge>
        <Badge variant="outline">React Three Fiber + WebXR · Shared system version</Badge>
        <Badge variant="outline">Plastic &amp; Liquid Glass</Badge>
      </div>
      <p className="doc-lead">
        3D Cozy UI controls mounted directly on objects inside your WebGL, VR and AR scenes — shipped inside{" "}
        <code className="doc-inline">@0xtrou/cozy-ui/spatial</code> with shared system versioning, automatic{" "}
        <Link to="/docs/materials#spatial-glass">Liquid Glass</Link> support (<code className="doc-inline">data-material="glass"</code>), and zero Three.js footprint
        for 2D apps. Mouse, touch, VR controller rays and AR taps share one press/release/cancel rule set and a
        synchronized keyboard/screen-reader DOM mirror.
      </p>

      <div className="my-5 flex flex-wrap items-center gap-3 rounded-2xl border-3 border-[var(--cz-outline)] bg-[var(--cz-surface)] p-5 shadow-md">
        <div className="min-w-[220px] flex-1">
          <div className="text-base font-bold text-[var(--cz-text)]">Interactive Pump Station Playground</div>
          <p className="m-0 mt-1 text-sm text-[var(--cz-text-muted)]">
            Try the 3D Test button mounted on the pump body, watch the 3D gauge needle and 2D time-series chart update
            together, orbit behind the pump for real occlusion, and switch between Desktop 3D, VR and AR placement.
          </p>
        </div>
        <Button asChild variant="reward">
          <Link to="/demos/pump-station" style={{ textDecoration: "none" }}>
            Open Pump Station →
          </Link>
        </Button>
      </div>

      <h2 className="doc-h2" id="components">Spatial controls</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {SPATIAL_COMPONENTS.map((item) => (
          <Link
            key={item.name}
            to={`/docs/components/${item.slug}`}
            className="cz-card cz-card--interactive"
            style={{ gap: "var(--cz-space-2)", padding: "var(--cz-space-4)", textDecoration: "none" }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-[var(--cz-text)]">{item.name}</strong>
              <Badge variant="outline">3D / XR</Badge>
            </div>
            <p className="m-0 text-xs leading-relaxed text-[var(--cz-text-muted)]">{item.what}</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {item.props.split(", ").map((p) => (
                <code key={p} className="doc-inline text-[11px]">{p}</code>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <h2 className="doc-h2" id="modes">Three modes, one callback</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead>
            <tr>
              <th>Mode</th>
              <th>Input &amp; Spatial behavior</th>
              <th>Accessibility</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Desktop 3D</strong></td>
              <td>Mouse &amp; touch pointer events + Three.js <code>OrbitControls</code> (automatically pauses orbit while pressing a 3D control).</td>
              <td><code>SpatialA11yMirror</code> mirrors every 3D button, gauge and panel into keyboard-focusable DOM controls.</td>
            </tr>
            <tr>
              <td><strong>VR</strong></td>
              <td>WebXR immersive-vr session via <code>@react-three/xr</code> controller rays driving the exact same <code>useSpatialControl</code> state machine.</td>
              <td>Generous hit colliders, oblique-readable high-DPI textures and shared callbacks.</td>
            </tr>
            <tr>
              <td><strong>AR</strong></td>
              <td><code>SpatialArPlacementRig</code> preview reticle → tap to place UI cluster in space → reposition anytime, with desktop tabletop preview fallback.</td>
              <td>Live region announces placement and telemetry updates.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="usage">Usage</h2>
      <p className="doc-p">
        For npm and shadcn GitHub Registry setup steps, see the unified{" "}
        <Link to="/docs/installation#spatial">Installation guide</Link>. Once installed, mount spatial controls directly inside your React Three Fiber{" "}
        <code className="doc-inline">&lt;Canvas&gt;</code>:
      </p>
      <CodeBlock
        title="PumpControls.tsx"
        code={`import { Canvas } from "@react-three/fiber"
import { CozySoundProvider } from "@0xtrou/cozy-ui"
import {
  SpatialProvider,
  SpatialA11yMirror,
  SpatialButton,
  SpatialGauge,
  SpatialLabel,
  SpatialPanel,
  SpatialOrbitControls,
} from "@0xtrou/cozy-ui/spatial"

export function PumpControls({ pressure, testing, onTest }: Props) {
  return (
    <CozySoundProvider>
      <SpatialProvider>
        <Canvas shadows camera={{ position: [0, 1.3, 3], fov: 42 }}>
          <SpatialGauge label="PRESSURE" value={pressure} min={0} max={10} unit="bar" position={[-0.22, 0.75, 0.48]} />
          <SpatialButton label="Test" variant="reward" pending={testing} position={[0.22, 0.78, 0.47]} onPress={onTest} />
          <SpatialLabel text="V-102" position={[0.95, 0.96, 0.04]} facing="camera" occlusion="hide" />
          <SpatialOrbitControls />
        </Canvas>
        <SpatialA11yMirror />
      </SpatialProvider>
    </CozySoundProvider>
  )
}`}
      />
    </article>
  );
}
