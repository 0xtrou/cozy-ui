import { SpatialAlert, useCozySpatialTheme, useSpatialMeasure } from "@/spatial";
import { CozyConsole, SpatialDemoFrame } from "@/docs/spatial/demo-stage";
import { ALERT, alertHeight } from "@/spatial/alert-state";

/** The four alerts of the 2D demo, each with its own glyph. */
const ALERTS: { variant: "default" | "success" | "info" | "destructive"; glyph: "info" | "rice" | "rain" | "close"; title: string; description?: string }[] = [
  { variant: "default", glyph: "info", title: "Market day tomorrow", description: "Prices for bananas go up by 10%." },
  { variant: "success", glyph: "rice", title: "Good harvest", description: "Your paddies produced 20% more grain this season." },
  { variant: "info", glyph: "rain", title: "Rain this afternoon", description: "Bring the drying rice inside before 3 pm." },
  { variant: "destructive", glyph: "close", title: "Couldn't save", description: "You're offline. We'll try again when you're back." },
];

/**
 * The stack, laid out the way the 2D demo's grid lays it out: each board as tall as its words and the rule's
 * padding (alertHeight, the state module's own arithmetic), space-3 apart plus the 4px every alert keeps below
 * itself, the whole column centred on the view.
 */
function AlertStack() {
  const { tokens, px } = useCozySpatialTheme();
  const measure = useSpatialMeasure();
  const rows = ALERTS.map((alert) => ({
    ...alert,
    height: alertHeight(measure(alert.title, "alert"), alert.description ? measure(alert.description, "small") : null, tokens.space["3"], tokens.border.thick),
  }));
  const gap = tokens.space["3"] + ALERT.marginBottom;
  const total = rows.reduce((sum, row) => sum + row.height, 0) + gap * (rows.length - 1);
  let top = total / 2;
  const at = rows.map((row) => {
    const y = top - row.height / 2;
    top -= row.height + gap;
    return y;
  });
  return rows.map((row, index) => (
    <SpatialAlert
      key={row.variant}
      variant={row.variant}
      glyph={row.glyph}
      title={row.title}
      description={row.description}
      position={[0, at[index] * px(1), 0.01]}
    />
  ));
}

export default function SpatialAlertDemo() {
  return (
    <SpatialDemoFrame
      status="The notice board of the kit: its four variants, each with its glyph."
      camera={{ position: [0.02, 0.12, 1.66], fov: 38 }}
      target={[0, 0.1, 0]}
      orbit={{ minDistance: 0.7, maxDistance: 4.8 }}
    >
      <CozyConsole />
      <AlertStack />
    </SpatialDemoFrame>
  );
}
