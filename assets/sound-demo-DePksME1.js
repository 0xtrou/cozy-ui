var e=`import * as React from "react";
import { CozySoundProvider, useCozySound, type CozySoundCue } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Knob } from "@/components/ui/knob";
import { Badge } from "@/components/ui/badge";

const CUES: { cue: CozySoundCue; label: string }[] = [
  { cue: "press", label: "Press" },
  { cue: "release", label: "Release" },
  { cue: "panelOpen", label: "Panel open" },
  { cue: "panelClose", label: "Panel close" },
  { cue: "drag", label: "Drag" },
  { cue: "drop", label: "Drop" },
  { cue: "tick", label: "Tick" },
  { cue: "success", label: "Success" },
  { cue: "error", label: "Error" },
];

function SoundPlaygroundInner() {
  const { muted, setMuted, volume, setVolume, play } = useCozySound();
  const [testing, setTesting] = React.useState(false);
  const [dial, setDial] = React.useState(55);
  const [log, setLog] = React.useState("Press any cue or control to hear Cozy's procedural Web Audio feedback.");

  const fire = (cue: CozySoundCue) => {
    const played = play(cue);
    setLog(played ? \`Played "\${cue}" at \${Math.round(volume * 100)}% volume\` : \`Muted — skipped "\${cue}"\`);
  };

  const runAsyncAction = () => {
    setTesting(true);
    setLog("Pending… app waits for real result before playing success cue.");
    window.setTimeout(() => {
      setTesting(false);
      play("success");
      setLog('Result ready -> app called play("success")');
    }, 600);
  };

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[var(--cz-outline-soft)] bg-[var(--cz-surface-sunken)] p-4">
        <div className="flex items-center gap-3">
          <Switch checked={!muted} onCheckedChange={(on) => setMuted(!on)} aria-label="Sound enabled" />
          <span className="text-sm font-semibold">{muted ? "Muted" : "Sound on"}</span>
          <Badge variant="outline">{Math.round(volume * 100)}%</Badge>
        </div>
        <div className="min-w-[180px] flex-1 max-w-[260px]">
          <Slider
            value={[Math.round(volume * 100)]}
            min={0}
            max={100}
            step={5}
            onValueChange={([v]) => setVolume(v / 100)}
            aria-label="Master sound volume"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CUES.map(({ cue, label }) => (
          <Button key={cue} size="sm" variant="outline" sound={false} onClick={() => fire(cue)}>
            {label}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-[var(--cz-outline-soft)] bg-[var(--cz-surface)] p-4">
        <Knob value={dial} min={0} max={100} step={5} unit="%" label="Detent ticks" size="sm" onValueChange={setDial} />
        <Button variant="reward" pending={testing} onClick={runAsyncAction}>
          {testing ? "Running test…" : "Test async action → success cue"}
        </Button>
      </div>

      <p className="text-xs text-[var(--cz-text-muted)]" aria-live="polite">{log}</p>
    </div>
  );
}

export default function Demo() {
  return (
    <CozySoundProvider defaultVolume={0.7}>
      <SoundPlaygroundInner />
    </CozySoundProvider>
  );
}
`;export{e as default};