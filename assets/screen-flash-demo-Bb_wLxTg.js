var e=`import { DisplayText } from "@/components/ui/display-text";
import { ScreenFlash } from "@/components/ui/screen-flash";
import { ReplayStage } from "./moment-stage";

export default function ScreenFlashDemo() {
  return (
    <ReplayStage>
      <div className="absolute inset-0 grid place-items-center">
        <DisplayText size="xl" tone="reward">
          PERFECT!
        </DisplayText>
      </div>
      <ScreenFlash at={[0.4, 1.1]} />
    </ReplayStage>
  );
}
`;export{e as default};