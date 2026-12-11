var e=`import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { VictoryBanner } from "@/components/ui/victory-banner";
import { ScrubStage } from "./moment-stage";

export default function VictoryBannerScrub() {
  return (
    <ScrubStage duration={3} initial={1.4} className="aspect-[4/3]">
      <VictoryBanner at={0.2} text="LEVEL UP!" scale={0.55}>
        <Card className="px-4 py-2">
          <CardContent className="flex flex-col items-center gap-2 p-0">
            <CardTitle>Round clear!</CardTitle>
            <CardDescription>Petal Burst → Moon Dash → Sun Blaze</CardDescription>
            <div className="flex gap-2">
              <Badge variant="secondary">COMBO ×3</Badge>
              <Badge variant="success">+300</Badge>
            </div>
          </CardContent>
        </Card>
      </VictoryBanner>
    </ScrubStage>
  );
}
`;export{e as default};