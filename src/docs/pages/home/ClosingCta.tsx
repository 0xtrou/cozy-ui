import { Button } from "@/components/ui/button";
import { SITE } from "../../content";
import { Reveal } from "../../site/Reveal";
import { Link } from "../../site/router";

/** The last thing on the page: one big button that really presses. */
export function ClosingCta() {
  return (
    <Reveal as="section" className="home-closing" aria-labelledby="closing-title">
      <h2 id="closing-title" className="home-closing__title">Ready to press something?</h2>
      <p className="home-p">Free, MIT, and in your project in a minute.</p>
      <div className="home-closing__row">
        <Button asChild size="lg" className="home-closing__btn"><Link to="/docs/installation">Start building</Link></Button>
        <Button asChild size="lg" variant="outline"><a href={SITE.repo} rel="noopener">Star on GitHub</a></Button>
      </div>
    </Reveal>
  );
}
