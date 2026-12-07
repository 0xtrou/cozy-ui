var e=`import * as React from "react";
import { Button } from "@/components/ui/button";
import { DailyReward } from "@/components/ui/daily-reward";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { WEEK } from "./daily-reward-data";

// Open the dialog when your game detects a new day's login. Here a button stands in for it.
export default function DailyRewardDialog() {
  const [open, setOpen] = React.useState(false);
  const [claimed, setClaimed] = React.useState([1, 2, 3]);
  const [streak, setStreak] = React.useState(3);
  const taken = claimed.includes(4);
  return (
    <div className="grid justify-items-center gap-3">
      <Button onClick={() => setOpen(true)}>Simulate login</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[520px]">
          <DialogHeader>
            <DialogTitle>Welcome back to the village!</DialogTitle>
            <DialogDescription>{taken ? "See you tomorrow." : "A little something for coming by today."}</DialogDescription>
          </DialogHeader>
          <DailyReward
            bare
            days={WEEK}
            claimedDays={claimed}
            currentDay={4}
            streak={streak}
            canClaim={!taken}
            nextClaimAt={taken ? Date.now() + 8 * 3_600_000 : undefined}
            onClaim={(d) => { setClaimed((c) => [...c, d.day]); setStreak((s) => s + 1); }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
`;export{e as default};