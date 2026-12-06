var e=`import type { Perk } from "@/components/ui/perk-picker";
import { Grain, Fish, Sun, Sprout, Pumpkin } from "../art";
import { Lantern, Teapot, Hoe, StrawHat, WateringCan } from "../art/game";

const icon = (Art: typeof Grain) => <Art width="100%" height="100%" />;

/** A pool of village perks; \`draw\` picks three for a level-up. */
export const PERK_POOL: Perk[] = [
  { id: "paddy", name: "Wider paddy", icon: icon(Grain), rarity: "common", level: 1, maxLevel: 5, description: "Every paddy plot grows a little bigger.", stats: [{ label: "Plots", value: "+1 row" }], tags: ["Farming"] },
  { id: "riser", name: "Early riser", icon: icon(Sun), rarity: "uncommon", level: 0, maxLevel: 3, description: "Crops ripen before the roosters finish crowing.", stats: [{ label: "Grow time", value: "-10%" }], tags: ["Farming", "Time"] },
  { id: "net", name: "Lucky net", icon: icon(Fish), rarity: "rare", description: "Sometimes the river sends a golden carp your way.", stats: [{ label: "Rare fish", value: "+15%" }], tags: ["Fishing"] },
  { id: "tea", name: "Jade teapot", icon: icon(Teapot), rarity: "epic", description: "A warm cup keeps everyone working happily for longer.", stats: [{ label: "Energy", value: "+20" }], tags: ["Village"] },
  { id: "lantern", name: "Festival lantern", icon: icon(Lantern), rarity: "legendary", description: "Neighbours drop by with gifts on festival nights.", tags: ["Village", "Festival"] },
  { id: "hoe", name: "Sharp hoe", icon: icon(Hoe), rarity: "common", level: 2, maxLevel: 5, description: "Tilling takes one tap less.", tags: ["Tools"] },
  { id: "hat", name: "Straw hat", icon: icon(StrawHat), rarity: "uncommon", description: "Sun does not slow you down at noon.", tags: ["Tools"] },
  { id: "can", name: "Deep watering can", icon: icon(WateringCan), rarity: "rare", level: 1, maxLevel: 3, description: "Water reaches the plots next door too.", tags: ["Tools"] },
  { id: "pumpkin", name: "Pumpkin patch", icon: icon(Pumpkin), rarity: "uncommon", description: "Pumpkins fetch more at the market.", tags: ["Market"] },
  { id: "sprout", name: "Green thumb", icon: icon(Sprout), rarity: "common", description: "Seeds sprout a bit faster.", tags: ["Farming"] },
];

/** Picks \`n\` different perks, avoiding the ids in \`not\`. */
export function draw(n = 3, not: string[] = []): Perk[] {
  const pool = PERK_POOL.filter((p) => !not.includes(p.id));
  const out: Perk[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

export const FIRST_THREE: Perk[] = [PERK_POOL[0], PERK_POOL[1], PERK_POOL[2]];
`;export{e as default};