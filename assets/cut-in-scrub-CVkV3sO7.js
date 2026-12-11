var e=`import { Badge } from "@/components/ui/badge";
import { CharacterPortrait } from "@/components/ui/character-portrait";
import { CutIn } from "@/components/ui/cut-in";
import { ScrubStage } from "./moment-stage";

export default function CutInScrub() {
  return (
    <ScrubStage duration={3.2}>
      <CutIn
        at={0.3}
        tone="primary"
        title="PETAL BURST!"
        badges={
          <>
            <Badge variant="secondary">COMBO ×1</Badge>
            <Badge variant="outline">Round 1</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="sprout" label="Hero with a sprout" />}
      />
      <CutIn
        at={1.8}
        side="right"
        tone="info"
        title="MOON DASH"
        badges={
          <>
            <Badge variant="secondary">COMBO ×2</Badge>
            <Badge variant="outline">Round 2</Badge>
          </>
        }
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
    </ScrubStage>
  );
}
`;export{e as default};