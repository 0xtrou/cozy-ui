var e=`import * as React from "react";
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
export function ScrubStage({
  duration,
  initial,
  className,
  playable = false,
  children,
}: {
  duration: number;
  initial?: number;
  className?: string;
  playable?: boolean;
  children: React.ReactNode;
}) {
  const [time, setTime] = React.useState(initial ?? duration * 0.6);
  const [playing, setPlaying] = React.useState(false);

  // Play advances the clock at real speed from the current value, one animation frame at a time.
  React.useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTime((v) => Math.min(duration, v + dt));
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, duration]);

  // Stop at the end of the timeline.
  React.useEffect(() => {
    if (playing && time >= duration) setPlaying(false);
  }, [playing, time, duration]);

  const readout = <Badge variant="outline">t = {time.toFixed(2)} s</Badge>;
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <CozyFrame time={time} className={cn(STAGE, className)}>
        {children}
      </CozyFrame>
      <Slider aria-label="Time" min={0} max={duration} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
      {playable ? (
        <div className="flex items-center gap-2">
          {readout}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              if (time >= duration) setTime(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "Pause" : "Play"}
          </Button>
        </div>
      ) : (
        readout
      )}
    </div>
  );
}
`;export{e as default};