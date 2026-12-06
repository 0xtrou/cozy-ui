var e=`import { SkillTree, type SkillNode } from "@/components/ui/skill-tree";
import { Barn, Grain, Sprout } from "@/docs/art";
import { WateringCan } from "@/docs/art/game";

const NODES: SkillNode[] = [
  { id: "sow", name: "Sowing", icon: <Sprout />, x: 1, y: 0, description: "Plant the first seeds." },
  { id: "water", name: "Watering", icon: <WateringCan />, x: 0, y: 1, requires: ["sow"], maxRank: 2 },
  { id: "weed", name: "Weeding", x: 2, y: 1, requires: ["sow"] },
  { id: "harvest", name: "Harvest", icon: <Grain />, x: 1, y: 2, requires: ["water", "weed"], kind: "notable" },
  { id: "barn", name: "Barn", icon: <Barn />, x: 1, y: 3, requires: ["harvest"] },
];

export default function SkillTreeSimple() {
  return <SkillTree nodes={NODES} height={380} pannable={false} />;
}
`;export{e as default};