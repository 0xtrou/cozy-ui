var e=`import { BuffBar, type Buff } from "@/components/ui/buff-bar";
import { Grain, Sun, Fish } from "../art";
import { Lantern, Teapot, Hoe } from "../art/game";

const art = (A: typeof Grain) => <A width="100%" height="100%" />;
const T = Date.now() + 3_600_000 * 2;
const buffs: Buff[] = [
  { id: "a", name: "Well fed", icon: art(Grain), endsAt: T, duration: 3_600_000 * 3 },
  { id: "b", name: "Rainy day", icon: art(Sun), kind: "debuff", endsAt: T - 3_000_000, duration: 3_600_000 },
  { id: "c", name: "Festival spirit", icon: art(Lantern), stacks: 3 },
  { id: "d", name: "Tea break", icon: art(Teapot), endsAt: T - 7_100_000, duration: 3_600_000 },
  { id: "e", name: "Lucky net", icon: art(Fish), endsAt: T + 80_000_000 },
  { id: "f", name: "Sharp hoe", icon: art(Hoe), stacks: 2 },
];

export default function Demo() {
  return (
    <div className="flex flex-wrap items-start gap-8">
      <div className="grid gap-5">
        <BuffBar size="sm" buffs={buffs} max={4} />
        <BuffBar size="md" buffs={buffs} max={5} />
        <BuffBar size="lg" buffs={buffs} sort="none" />
      </div>
      <BuffBar orientation="vertical" buffs={buffs} max={3} />
    </div>
  );
}
`;export{e as default};