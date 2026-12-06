var e=`import type { SkillBranch, SkillNode } from "@/components/ui/skill-tree";
import { Grain, Fish, Sprout, Tools, Pumpkin, Sun } from "@/docs/art";
import { Hoe, Lantern, Teapot, WateringCan, Gem } from "@/docs/art/game";

/** Sample data for the skill tree demo: a village farmer with three branches. */
export const FARMER_BRANCHES: Record<string, SkillBranch> = {
  fields: { label: "Fields", color: "#8DB84A", icon: <Sprout /> },
  fishing: { label: "Fishing", color: "#7FC4E0", icon: <Fish /> },
  crafts: { label: "Crafts", color: "#E9A15B", icon: <Tools /> },
};

const pct = (per: number, what: string) => (rank: number) => \`+\${per * rank}% \${what}\`;

export const TOTAL_POINTS_START = 5;

export const FARMER_NODES: SkillNode[] = [
  // Fields
  { id: "till", name: "Tilling", icon: <Hoe />, x: 1, y: 0, branch: "fields", maxRank: 3, rankText: pct(10, "field speed"), description: "A strong back and a good hoe. Fields are ready sooner." },
  { id: "seeds", name: "Good seed", icon: <Grain />, x: 0, y: 1, branch: "fields", maxRank: 3, cost: [1, 1, 2], requires: ["till"], rankText: pct(8, "rice yield"), description: "Keep the best grains from last season for sowing." },
  { id: "water", name: "Irrigation", icon: <WateringCan />, x: 2, y: 1, branch: "fields", kind: "notable", maxRank: 2, requires: ["till"], requiresLevel: 2, rankText: (r) => \`Crops wait \${r} h longer before drying\`, description: "Bamboo channels bring water from the stream to the paddies." },
  { id: "bumper", name: "Bumper harvest", icon: <Pumpkin />, x: 1, y: 2, branch: "fields", kind: "notable", cost: 2, requires: ["seeds", "water"], rankText: () => "Harvests have a 15% chance to double", description: "When seed and water meet, the whole village helps carry the crop." },
  // Fishing
  { id: "net", name: "Cast net", icon: <Fish />, x: 3, y: 0, branch: "fishing", maxRank: 3, rankText: pct(10, "fish caught"), description: "A round chài net, thrown with a twist of the wrist." },
  { id: "bait", name: "Fresh bait", icon: <Grain />, x: 3, y: 1, branch: "fishing", maxRank: 2, requires: ["net"], rankText: pct(15, "rare fish"), description: "Worms from the compost heap. The fish approve." },
  { id: "pond", name: "Fish pond", icon: <Fish />, x: 3, y: 2, branch: "fishing", kind: "notable", cost: 2, requires: ["bait"], rankText: () => "A pond that fills itself with a fish every hour", description: "Dig a pond behind the house and let it fill with rain." },
  { id: "smoker", name: "Smokehouse", icon: <Teapot />, x: 3, y: 3, branch: "fishing", requires: ["pond"], rankText: () => "Fish sell for 20% more", description: "Smoked over rice husks, fish keep for weeks." },
  // Crafts
  { id: "loom", name: "Weaving", icon: <Tools />, x: 5, y: 0, branch: "crafts", maxRank: 3, rankText: pct(10, "craft speed"), description: "Conical hats, baskets and mats from palm and bamboo." },
  { id: "tea", name: "Tea drying", icon: <Teapot />, x: 4, y: 1, branch: "crafts", maxRank: 2, requires: ["loom"], rankText: pct(12, "tea value"), description: "Green tea dried on trays in the morning sun." },
  { id: "dye", name: "Natural dye", icon: <Gem />, x: 6, y: 1, branch: "crafts", maxRank: 2, requires: ["loom"], rankText: pct(12, "cloth value"), description: "Indigo leaves and turmeric for bright village cloth." },
  { id: "sauce", name: "Fish sauce", icon: <Pumpkin />, x: 4, y: 2, branch: "crafts", requires: ["tea"], rankText: () => "Unlocks the fish sauce recipe", description: "Slow barrels in the shade. Patience is the secret." },
  { id: "lantern", name: "Lanterns", icon: <Lantern />, x: 5, y: 2, branch: "crafts", kind: "notable", requires: ["dye"], rankText: () => "Evening sales +20%", description: "Paper lanterns glow along the lane at dusk." },
  // End
  {
    id: "festival", name: "Cloud Festival", icon: <Sun />, x: 3, y: 4, kind: "keystone", cost: 3, requiresLevel: 4,
    requires: ["bumper"], requiresAny: ["smoker", "lantern"],
    rankText: () => "Once a day, the whole village works twice as fast for an hour",
    description: "Fields, river and workshop come together under the lanterns.",
  },
];
`;export{e as default};