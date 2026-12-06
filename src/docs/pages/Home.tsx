import { useMemo } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, DataTableColumnHeader, facetFilter } from "@/components/ui/data-table";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { components, demos, example, REGISTRY_NAMESPACE, SITE } from "../content";
import { AgentPrompt } from "../site/AgentPrompt";
import { CodeBlock } from "../site/CodeBlock";
import { BrandCta } from "../site/BrandCta";
import { Link } from "../site/router";
import { plots, statusTone, type Plot } from "../examples/data-table-plots";

export const faq: { q: string; a: string }[] = [
  { q: "What is Cozy UI?", a: "Cozy UI is a free, MIT-licensed set of React components for shadcn/ui with a chunky, toy-like 3D look: each control has a plastic face, a solid side wall and a soft contact shadow, and it sinks when pressed. It ships 30 components, five palettes and a motion system." },
  { q: "How do I install Cozy UI?", a: `Either npm install @0xtrou/cozy-ui and import "@0xtrou/cozy-ui/styles.css", or add the registry to components.json ("${REGISTRY_NAMESPACE}": "${SITE.url}/r/{name}.json"), then run npx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button. The CLI copies the source into your project; nothing is installed from npm except the usual Radix and Tailwind dependencies.` },
  { q: "Does it work with Next.js, Vite and Remix?", a: "Yes. Any React 18 or 19 project set up for shadcn/ui with Tailwind CSS v4 works. The styles are plain CSS classes in one file (cozy.css), so they also work without Tailwind." },
  { q: "Is there a dark mode?", a: "Yes. The Lantern palette is dark and is used automatically when the system is in dark mode, unless you pin a palette with data-palette." },
  { q: "Is it accessible?", a: "Components are built on Radix UI primitives with keyboard support and ARIA. Every palette's text pairs pass WCAG AA (4.5:1), touch targets are at least 44 px, and all motion stops under prefers-reduced-motion." },
  { q: "Can I use the design in a game engine?", a: "The tokens and class names are designed to map to Unity UI Toolkit (USS). The docs list what carries over and what needs sprites or code." },
];

function MiniTable() {
  const columns = useMemo<ColumnDef<Plot, any>[]>(() => [
    { accessorKey: "id", size: 88, meta: { title: "ID" }, header: ({ column }) => <DataTableColumnHeader column={column} title="ID" /> },
    { accessorKey: "crop", meta: { title: "Crop" }, filterFn: facetFilter as never, header: ({ column }) => <DataTableColumnHeader column={column} title="Crop" /> },
    { accessorKey: "status", meta: { title: "Status" }, filterFn: facetFilter as never, header: ({ column }) => <DataTableColumnHeader column={column} title="Status" />, cell: ({ row }) => <Badge variant={statusTone[row.original.status]}>{row.original.status}</Badge> },
    { accessorKey: "yield", meta: { title: "Yield", align: "end" }, header: ({ column }) => <DataTableColumnHeader column={column} title="Yield" /> },
  ], []);
  return (
    <DataTable label="Plots preview" columns={columns} data={plots} pin={{ left: ["id"] }} facets={[{ column: "status", title: "Status" }]} pageSizes={[5, 10]} initialSort={[{ id: "yield", desc: true }]} maxHeight={360} />
  );
}

export function Home() {
  const hud = example("block-village-hud");
  const Hud = hud.Component;
  return (
    <TooltipProvider>
    <div className="home">
      <section className="home-hero">
        <Link to="/docs/materials" className="home-pill">
          <Badge variant="primary">New</Badge> Liquid glass, Calendar and menu search →
        </Link>
        <h1 className="home-title">Cozy components you can press.</h1>
        <p className="home-lead">
          {components.length} chunky, toy-like components for shadcn/ui. A plastic face, a solid wall and a soft shadow, springy
          motion and five palettes. Open source, MIT, copied into your project with the shadcn CLI.
        </p>
        <AgentPrompt className="home-install" maxHeight={200} />
        <div className="home-cta">
          <Button asChild size="lg"><Link to="/docs/installation">Get started</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/docs/components/button">Browse components</Link></Button>
        </div>
        <CodeBlock className="home-install" code={`npm install @0xtrou/cozy-ui\n# or copy the source with the shadcn CLI\nnpx shadcn@latest add ${REGISTRY_NAMESPACE}/cozy-theme ${REGISTRY_NAMESPACE}/button`} />
      </section>

      <section className="home-grid" aria-label="Examples">
        <div className="home-cell home-cell--wide"><Hud /></div>
        <Card className="home-cell">
          <CardHeader><CardTitle>Settings</CardTitle><CardDescription>Switches, slider and select.</CardDescription></CardHeader>
          <Label className="cursor-pointer"><Switch defaultChecked /> Music</Label>
          <Label className="cursor-pointer"><Switch /> Vibration</Label>
          <div className="grid gap-1"><Label>Volume</Label><Slider defaultValue={[60]} aria-label="Volume" /></div>
          <Select defaultValue="normal">
            <SelectTrigger aria-label="Game speed"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="slow">Slow</SelectItem><SelectItem value="normal">Normal speed</SelectItem><SelectItem value="fast">Fast</SelectItem></SelectContent>
          </Select>
        </Card>
        <Card className="home-cell">
          <CardHeader><CardTitle>Press, toggle, reward</CardTitle><CardDescription>Every control has depth.</CardDescription></CardHeader>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => toast.success("Harvested!", { description: "+120 coins, +8 XP" })}>Harvest</Button>
            <Button variant="secondary">Later</Button>
            <Button variant="reward" size="icon" aria-label="Claim">★</Button>
          </div>
          <ToggleGroup type="single" defaultValue="day" aria-label="Time of day">
            <ToggleGroupItem value="dawn">Dawn</ToggleGroupItem><ToggleGroupItem value="day">Day</ToggleGroupItem><ToggleGroupItem value="dusk">Dusk</ToggleGroupItem>
          </ToggleGroup>
          <div className="grid gap-1"><span className="text-sm">Experience · 72%</span><Progress value={72} aria-label="Experience" /></div>
        </Card>
        <div className="home-cell home-cell--wide"><MiniTable /></div>
        <Card className="home-cell home-cell--wide">
          <Tabs defaultValue="village">
            <TabsList>
              {["village", "meadow", "lotus", "river", "lantern"].map((p) => <TabsTrigger key={p} value={p} className="capitalize">{p}</TabsTrigger>)}
            </TabsList>
            {["village", "meadow", "lotus", "river", "lantern"].map((p) => (
              <TabsContent key={p} value={p}>
                <div data-palette={p} className="home-palette">
                  <Button>Plant</Button><Button variant="secondary">Water</Button><Button variant="success">Done</Button>
                  <Switch defaultChecked aria-label={`${p} switch`} /><Badge variant="info">Rain</Badge>
                  <Progress value={58} tone="success" className="max-w-48" aria-label={`${p} progress`} />
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
      </section>

      <section className="home-demos" aria-labelledby="demos">
        <h2 id="demos" className="doc-h2">Play the demos</h2>
        <p className="doc-p">Three small games built only from Cozy UI components. Each one shows its full source.</p>
        <div className="doc-features">
          {demos.map((d) => (
            <Link key={d.slug} to={`/demos/${d.slug}`} className="cz-card cz-card--interactive no-underline" style={{ color: "inherit" }}>
              <CardTitle>{d.title}</CardTitle>
              <CardDescription>{d.description}</CardDescription>
              <span className="text-sm">Play →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-faq" aria-labelledby="faq">
        <h2 id="faq" className="doc-h2">Questions</h2>
        <Accordion type="multiple" defaultValue={["q0"]}>
          {faq.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
      <BrandCta />
    </div>
    </TooltipProvider>
  );
}
