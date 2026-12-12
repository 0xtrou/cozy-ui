import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { components } from "../../content";
import { palettes } from "../../site/PaletteButton";
import { Link } from "../../site/router";
import { MATERIALS, readyMaterials } from "./materials-data";
import { ToyBox } from "./ToyBox";

export function Hero() {
  const ready = readyMaterials().map((m) => m.name).join(" & ");
  return (
    <section className="home-hero">
      <div className="home-hero__copy">
        <Link to="/docs/materials" className="home-pill">
          <Badge variant="primary">New</Badge> Liquid Glass is here, Paper is coming →
        </Link>
        <h1 className="home-title">Cozy UI you can press — in 2D,{" "}3D, VR{" "}&amp;{" "}AR.</h1>
        <p className="home-lead">
          Chunky, toy-like React components for shadcn/ui, web apps, games and spatial worlds. Every button, card, gauge and 3D control has a face,
          a wall and a satisfying press, in {MATERIALS.length} materials.
        </p>
        <div className="home-cta">
          <Button asChild size="lg"><Link to="/docs/installation">Get started</Link></Button>
          <Button asChild size="lg" variant="outline"><a href="#install-with-ai">Install with AI</a></Button>
        </div>
        <p className="home-meta">Free &amp; MIT · {components.length} components · {ready} · {palettes.length} palettes · 3D / VR / AR</p>
        <a className="home-ph" href="https://www.producthunt.com/posts/cozy-ui?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-cozy-ui" target="_blank" rel="noopener noreferrer" aria-label="Cozy UI on Product Hunt">
          <img className="home-ph__light" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=light" alt="Cozy UI on Product Hunt" width={250} height={54} loading="lazy" />
          <img className="home-ph__dark" src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1345855&theme=dark" alt="" width={250} height={54} loading="lazy" />
        </a>
      </div>
      <ToyBox />
    </section>
  );
}
