import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CozyFrame } from "@/components/ui/cozy-frame";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

/* Stages for the moment demos: a 16:9 box with a border, a replay button or a time slider under it. */

const STAGE =
  "relative aspect-video w-full overflow-hidden rounded-[var(--cz-radius-lg)] border-2 border-[var(--cz-outline)] bg-[var(--cz-page-sky,var(--cz-surface-sunken))]";

/** A live moment. Replay remounts its children, so the clock starts again from zero. */
export function ReplayStage({ children, className }: { children: React.ReactNode; className?: string }) {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <div className={cn(STAGE, className)}>
        <React.Fragment key={run}>{children}</React.Fragment>
      </div>
      <Button size="sm" variant="secondary" onClick={() => setRun((r) => r + 1)}>
        Replay
      </Button>
    </div>
  );
}

/** A moment drawn one frame at a time: the slider sets the CozyFrame's time, so any point can be inspected. */
export function ScrubStage({ duration, initial, className, children }: { duration: number; initial?: number; className?: string; children: React.ReactNode }) {
  const [time, setTime] = React.useState(initial ?? duration * 0.6);
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <CozyFrame time={time} className={cn(STAGE, className)}>
        {children}
      </CozyFrame>
      <Slider aria-label="Time" min={0} max={duration} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
      <Badge variant="outline">t = {time.toFixed(2)} s</Badge>
    </div>
  );
}
