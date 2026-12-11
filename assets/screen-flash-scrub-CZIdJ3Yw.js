var e=`import { DisplayText } from "@/components/ui/display-text";
import { ScreenFlash } from "@/components/ui/screen-flash";
import { ScrubStage } from "./moment-stage";

export default function ScreenFlashScrub() {
  return (
    <ScrubStage duration={2}>
      <div className="absolute inset-0 grid place-items-center">
        <DisplayText size="xl" tone="reward">
          PERFECT!
        </DisplayText>
      </div>
      <ScreenFlash at={[0.4, 1.1]} />
    </ScrubStage>
  );
}
`;export{e as default};