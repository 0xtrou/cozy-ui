# Cozy Frame

Draws the kit one frame at a time, for video and capture (Remotion, a canvas recorder, a server render). It gives every piece inside one clock in seconds and switches off the kit's wall-clock transitions and animations, so the same frame always draws the same picture.

Docs: https://framework.solo.engineer/cozy-ui/docs/components/cozy-frame/

Install: `npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-frame`

### Usage

```tsx
import { CozyFrame, useCozyTime } from "@/components/ui/cozy-frame"
import { pop, progress, ease } from "@/lib/timeline"

// In a Remotion composition
const time = useCurrentFrame() / fps

<CozyFrame time={time} palette="village">
  <Scene />
</CozyFrame>

function Scene() {
  const t = useCozyTime()
  return <DisplayText style={{ scale: pop(t, 1.2) }}>LEVEL UP!</DisplayText>
}
```

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| time | `number` | – | The moment to draw, in seconds. |
| palette | `"village" \| "meadow" \| "lotus" \| "river" \| "lantern"` | – | Sets data-palette on the frame. |
| useCozyTime({ paused? }) | `() => number` | – | The frame's time inside a CozyFrame, else seconds since mount on a live clock. |
| useIsCozyFrame() | `() => boolean` | – | Whether the caller is drawn one frame at a time. |
| @/lib/timeline | `progress, pop, pulse, keyframes, ease, lerp, within` | – | Pure helpers that turn a time into a number: eased progress between two times, a springy pop, a pulse, keyframed numbers and tuples. |
| @/lib/palette | `cozyColors(palette), cozyColor(role, palette)` | – | Palette colours as plain strings, from tokens.json, for canvas, three.js and SVG code. |

Inside a CozyFrame, every transition and keyframe animation of the kit is off (`data-cz-motion="frame"`). Hover, press and open states still apply; only their motion is gone.

Wait for the fonts before the first frame (in Remotion: delayRender until `document.fonts.ready`), or the first frames draw in the fallback font.

### Example

```tsx
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { CozyFrame, useCozyTime } from "@/components/ui/cozy-frame";
import { DisplayText } from "@/components/ui/display-text";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ease, pop, progress } from "@/lib/timeline";

/** Everything here is a function of the frame's time: the same time always draws the same picture. */
function Moment() {
  const t = useCozyTime();
  const power = progress(t, 0.2, 1.6, ease.inOut);
  return (
    <div className="flex flex-col items-center gap-3">
      <div style={{ scale: String(pop(t, 1.7, 0.45)) }}>
        <DisplayText size="lg" tone="reward">
          LEVEL UP!
        </DisplayText>
      </div>
      <div className="flex w-full max-w-xs items-center gap-2">
        <Badge variant="reward">Power</Badge>
        <Progress value={Math.round(power * 100)} tone="reward" />
      </div>
      <Badge variant={t >= 1.7 ? "success" : "outline"}>t = {t.toFixed(2)} s</Badge>
    </div>
  );
}

export default function CozyFrameDemo() {
  const [time, setTime] = React.useState(1.9);
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-5 py-2">
      <CozyFrame time={time} className="flex h-44 w-full items-center justify-center">
        <Moment />
      </CozyFrame>
      <Slider aria-label="Time" min={0} max={2.5} step={0.01} value={[time]} onValueChange={([v]) => setTime(v)} />
    </div>
  );
}
```

### Source (components/ui/cozy-frame.tsx)

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The clock that frame-driven pieces read, in seconds. Inside a CozyFrame it is the frame's time, so a video
 * renderer (Remotion, a canvas capture, a server render) gets the same picture for the same frame. Outside one it
 * is a live clock that starts when the component mounts.
 */
const CozyTimeContext = React.createContext<number | null>(null);

type CozyFrameProps = React.ComponentProps<"div"> & {
  /** The time to draw, in seconds: in Remotion, `useCurrentFrame() / fps`. */
  time: number;
  /** Cozy palette to paint with (data-palette). */
  palette?: "village" | "meadow" | "lotus" | "river" | "lantern";
};

/**
 * Draws its children at one moment. Sets the clock for useCozyTime and turns off the kit's own CSS transitions and
 * keyframe animations below it (data-cz-motion="frame"), which run on the wall clock and would differ from frame to
 * frame of a render. Everything that moves inside it moves from `time`.
 */
function CozyFrame({ time, palette, className, children, ...props }: CozyFrameProps) {
  return (
    <CozyTimeContext.Provider value={time}>
      <div data-slot="cozy-frame" data-cz-motion="frame" data-palette={palette} className={cn("cz-frame", className)} {...props}>
        {children}
      </div>
    </CozyTimeContext.Provider>
  );
}

/** Seconds since the first render with a live clock, every animation frame while `running`. */
function useLiveSeconds(running: boolean): number {
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let id = 0;
    const tick = () => {
      setNow((performance.now() - start) / 1000);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running]);
  return now;
}

/**
 * The current time in seconds: the CozyFrame's time inside one, else a live clock from mount. Pass `paused` to stop
 * the live clock (it then reads 0), for example under reduced motion.
 */
function useCozyTime({ paused = false }: { paused?: boolean } = {}): number {
  const frame = React.useContext(CozyTimeContext);
  const live = useLiveSeconds(frame === null && !paused);
  return frame ?? live;
}

/** Whether the caller is inside a CozyFrame, i.e. drawn one frame at a time. */
function useIsCozyFrame(): boolean {
  return React.useContext(CozyTimeContext) !== null;
}

export { CozyFrame, useCozyTime, useIsCozyFrame };
export type { CozyFrameProps };
```

npm: `import { CozyFrame, useCozyTime, useIsCozyFrame } from "@0xtrou/cozy-ui"` (after `npm install @0xtrou/cozy-ui`, `import "@0xtrou/cozy-ui/fonts.css"` and `import "@0xtrou/cozy-ui/styles.css"`, or `"@0xtrou/cozy-ui/cozy.css"` on Tailwind CSS v4).
