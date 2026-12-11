var e=`import { CharacterPortrait } from "@/components/ui/character-portrait";
import { SkillCharge } from "@/components/ui/skill-charge";
import { ScrubStage } from "./moment-stage";

export default function SkillChargeScrub() {
  return (
    <ScrubStage duration={3.8} initial={1.5}>
      <SkillCharge
        at={0.1}
        from={0.5}
        to={2.3}
        until={3.4}
        name={["SUN", "BLAZE!!"]}
        portrait={<CharacterPortrait framed size="100%" mood="focus" topper="ears" label="Hero with ears" />}
      />
    </ScrubStage>
  );
}
`;export{e as default};