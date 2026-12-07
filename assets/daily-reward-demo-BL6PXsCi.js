var e=`import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DailyReward } from "@/components/ui/daily-reward";
import { rewardLabel, isRewardValue } from "@/components/ui/reward-core";
import { WEEK } from "./daily-reward-data";

// The game owns the clock. Here "tomorrow" is 8 seconds away so you can watch the countdown.
export default function DailyRewardDemo() {
  const [claimed, setClaimed] = React.useState([1, 2, 3]);
  const [day, setDay] = React.useState(4);
  const [streak, setStreak] = React.useState(3);
  const [nextAt, setNextAt] = React.useState<number | undefined>();
  const canClaim = nextAt == null;
  const reset = () => { setClaimed([1, 2, 3]); setDay(4); setStreak(3); setNextAt(undefined); };

  return (
    <div className="grid w-full gap-3">
      <DailyReward
        days={WEEK}
        claimedDays={claimed}
        currentDay={day}
        streak={streak}
        canClaim={canClaim}
        nextClaimAt={nextAt}
        onClaim={(d) => {
          setClaimed((c) => [...c, d.day]);
          setStreak((s) => s + 1);
          setNextAt(Date.now() + 8000);
          if (isRewardValue(d.reward)) toast.success(\`Day \${d.day} claimed\`, { description: (Array.isArray(d.reward) ? d.reward : [d.reward]).map((r) => rewardLabel(r)).join(", ") });
        }}
        onCountdownEnd={() => { setNextAt(undefined); setDay((n) => Math.min(WEEK.length, n + 1)); }}
      />
      <div><Button size="sm" variant="outline" onClick={reset}>Reset</Button></div>
    </div>
  );
}
`;export{e as default};