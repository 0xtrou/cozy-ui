// The docs home: hero toy box, anatomy of a press, materials (switched live), uses bento, tour, install, proof, FAQ, closing CTA.
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrandCta } from "../site/BrandCta";
import { CommunityQuest } from "../site/CommunityQuest";
import { faq } from "./home/faq";
import { Anatomy } from "./home/Anatomy";
import { ClosingCta } from "./home/ClosingCta";
import { Hero } from "./home/Hero";
import { InstallPanel } from "./home/InstallPanel";
import { MaterialsSection } from "./home/MaterialsSection";
import { TourSection } from "./home/Tour";
import { UsesSection } from "./home/UseSections";

export { faq };

export function Home() {
  return (
    <TooltipProvider>
      <div className="home">
        <Hero />
        <Anatomy />
        <MaterialsSection />
        <UsesSection />

        <TourSection />
        <InstallPanel />

        <CommunityQuest />

        <section className="home-faq" aria-labelledby="faq">
          <h2 id="faq" className="home-h2">Questions</h2>
          <Accordion type="multiple" defaultValue={["q0"]}>
            {faq.map((f, i) => (
              <AccordionItem key={f.q} value={`q${i}`}>
                <AccordionTrigger>{f.q}</AccordionTrigger>
                <AccordionContent>{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <ClosingCta />
        <BrandCta />
      </div>
    </TooltipProvider>
  );
}
