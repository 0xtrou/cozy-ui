var e=`import { GrowthTimer } from "@/components/ui/growth-timer";
import { Grain, Pumpkin } from "@/docs/art";

const now = Date.now();
const H = 3_600_000;
const days = (ms: number) => \`\${Math.floor(ms / 86_400_000)}d \${Math.floor((ms % 86_400_000) / H)}h\`;

export default function Variants() {
  return (
    <div className="grid w-full gap-6">
      <div className="flex flex-wrap items-end gap-6">
        <GrowthTimer size="sm" label="Small" startedAt={now - H} endsAt={now + 2 * H} />
        <GrowthTimer size="md" label="Medium" icon={<Grain />} startedAt={now - H} endsAt={now + H} />
        <GrowthTimer size="lg" label="Large" icon={<Pumpkin />} startedAt={now - 3 * H} endsAt={now + H / 2} />
        <GrowthTimer label="Paused" paused startedAt={now - H} endsAt={now + H} />
        <GrowthTimer label="Done" startedAt={now - 2 * H} endsAt={now - H} />
      </div>
      <div className="grid max-w-[420px] gap-3">
        <GrowthTimer variant="bar" size="sm" label="Small bar" startedAt={now - H} endsAt={now + 3 * H} />
        <GrowthTimer variant="bar" label="Custom format: days" format={(ms) => days(ms)} startedAt={now - 86_400_000} endsAt={now + 2.5 * 86_400_000} />
        <GrowthTimer variant="bar" label="Paused bar" paused startedAt={now - H} endsAt={now + H} />
        <GrowthTimer variant="bar" label="Done bar" startedAt={now - 2 * H} endsAt={now - H} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <GrowthTimer variant="chip" size="sm" label="Tea" startedAt={now - 60_000} endsAt={now + 300_000} />
        <GrowthTimer variant="chip" label="Paddy" icon={<Grain />} startedAt={now - H} endsAt={now + H} />
        <GrowthTimer variant="chip" size="lg" label="Pumpkin" startedAt={now - H} endsAt={now + 5 * H} />
        <GrowthTimer variant="chip" label="Done" startedAt={now - 2 * H} endsAt={now - H} />
      </div>
    </div>
  );
}
`;export{e as default};