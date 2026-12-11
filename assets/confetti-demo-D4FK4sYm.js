var e=`import { Confetti } from "@/components/ui/victory-banner";
import { ReplayStage } from "./moment-stage";

export default function ConfettiDemo() {
  return (
    <ReplayStage>
      <Confetti at={0.1} />
      <Confetti at={0.6} origin="bottom" count={60} />
    </ReplayStage>
  );
}
`;export{e as default};