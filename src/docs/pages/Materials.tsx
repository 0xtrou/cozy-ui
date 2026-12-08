import { BrandCta } from "../site/BrandCta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Grain } from "@/docs/art";
import { CodeBlock } from "../site/CodeBlock";
import { Link } from "../site/router";

function Scene({ id }: { id: string }) {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Grain className="size-8" />Rice field</CardTitle>
        <CardDescription>Ready in 2 minutes</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Progress value={70} tone="success" aria-label={`Growth, ${id}`} />
        <div className="flex flex-wrap gap-2"><Badge variant="primary">Lv 4</Badge><Badge>+14</Badge><Badge variant="info">Rain</Badge></div>
        <div className="flex items-center gap-2"><Switch id={`auto-${id}`} defaultChecked /><Label htmlFor={`auto-${id}`}>Auto-harvest</Label></div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button variant="reward">Harvest</Button>
        <Button>Sell</Button>
      </CardFooter>
    </Card>
  );
}

const changes = [
  ["Controls", "Raised blocks with a wall", "Clear glass capsules: a light blur, a thin bright rim and a soft floating shadow (buttons, select, tabs, toggles, checkbox, radio, calendar days)"],
  ["Prominent actions", "Coloured plastic", "Tinted glass (primary, success, destructive, reward, secondary), and tinted glass badges"],
  ["Panels and boards", "Plastic boards", "Regular glass: stronger blur and luminosity so text reads (cards, alerts, accordions, tables, calendar, dialogs, sheets, menus, popovers, toasts)"],
  ["Fields", "Sunken wells", "Clear wells with a soft inner shadow (inputs, search, facets)"],
  ["Press", "Sinks into its wall", "Swells and brightens, like a drop"],
  ["3D / VR / AR Spatial", "Extruded plastic meshes & solid bezels", "Glossy MeshPhysicalMaterial capsules, frosted panels with depth occlusion, glass pill labels and watch-crystal gauge lenses (WebXR-safe, no double-pass transmission)"],
];

export function Materials() {
  return (
    <article>
      <h1 className="doc-h1">Materials</h1>
      <p className="doc-lead">Two materials: soft plastic (default) and Liquid Glass. Every component has a glass version: controls become clear capsules, panels and boards become regular glass, after Apple's Liquid Glass guidance. Glass looks best over colour or a picture. It works with every palette.</p>

      <div className="grid gap-4 sm:grid-cols-2">
        <figure className="m-0 grid gap-2">
          <div className="doc-stage" data-material="plastic">
            <Scene id="plastic" />
          </div>
          <figcaption className="text-sm text-text-muted">Plastic (default)</figcaption>
        </figure>
        <figure className="m-0 grid gap-2">
          <div className="doc-stage cz-glass-backdrop" data-material="glass">
            <Scene id="glass" />
          </div>
          <figcaption className="text-sm text-text-muted"><code className="doc-inline">data-material="glass"</code></figcaption>
        </figure>
      </div>

      <h2 className="doc-h2" id="use">Turn it on</h2>
      <p className="doc-p">For the whole app, or one section such as a game HUD or a hero:</p>
      <CodeBlock code={`<html data-material="glass" data-palette="lotus">\n\n<!-- or one section, with a warm backdrop so the glass has something to show -->\n<section data-material="glass" class="cz-glass-backdrop">…</section>`} />
      <p className="doc-p mt-4">Inside a glass page, <code className="doc-inline">data-material="plastic"</code> turns one area back to plastic.</p>
      <p className="doc-p">Glass reads best over colour or a picture. <code className="doc-inline">cz-glass-backdrop</code> paints soft palette-coloured light; any image or scene behind works too.</p>

      <h2 className="doc-h2" id="what-changes">What changes</h2>
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead><tr><th>Part</th><th>Plastic</th><th>Glass</th></tr></thead>
          <tbody>{changes.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="doc-h2" id="spatial-glass">3D, VR &amp; AR (Cozy Spatial)</h2>
      <p className="doc-p">
        <Link to="/docs/spatial">Cozy Spatial</Link> reads <code className="doc-inline">data-material="glass"</code> automatically (or accepts a{" "}
        <code className="doc-inline">material="glass"</code> prop on <code className="doc-inline">SpatialProvider</code> or any individual{" "}
        <code className="doc-inline">SpatialButton</code>, <code className="doc-inline">SpatialLabel</code>, <code className="doc-inline">SpatialPanel</code> or{" "}
        <code className="doc-inline">SpatialGauge</code>). 3D buttons shift into translucent capsules that swell on press, panels become frosted slabs with real depth occlusion,
        and gauges gain a glossy watch-crystal lens — tuned for stereo VR/AR frame rates and automatically falling back to solid surfaces under{" "}
        <code className="doc-inline">prefers-reduced-transparency: reduce</code>. Try it live in the <Link to="/demos/pump-station">Pump Station (3D / VR / AR)</Link> playground.
      </p>

      <h2 className="doc-h2" id="accessible">Readable by default</h2>
      <ul className="doc-p list-disc pl-5">
        <li>Tinted glass with light text is deepened first, dark palettes dim the glass instead of lightening it, and boards keep 72% of their colour, so every text pair passes WCAG AA in all five palettes, over the page and over the backdrop's colour pools (checked by <code className="doc-inline">pnpm contrast</code>).</li>
        <li>With <code className="doc-inline">prefers-reduced-transparency</code> or <code className="doc-inline">prefers-contrast: more</code>, glass turns solid and the blur is off.</li>
              </ul>

      <h2 className="doc-h2" id="tune">Tune it</h2>
      <CodeBlock title="CSS" code={`[data-material="glass"] {\n  --cz-glass-fill: light-dark(rgb(255 255 255 / 0.2), rgb(12 10 20 / 0.28));\n  --cz-glass-tint: 82%;   /* colour kept on tinted (prominent) glass */\n  --cz-glass-board: 72%;  /* surface colour kept on dialogs, menus, sheets */\n  --cz-glass-control-filter: blur(3px) saturate(1.8) brightness(1.06);\n  --cz-glass-board-filter: blur(22px) saturate(1.8) brightness(1.04);\n}`} />
      <p className="doc-p mt-4">Lower values make the glass clearer but can drop text contrast; run your colours through a contrast check if you change them.</p>
      <BrandCta />
    </article>
  );
}
