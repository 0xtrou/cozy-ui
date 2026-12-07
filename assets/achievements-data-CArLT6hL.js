var e=`// Sample achievements for the Achievements examples.
import type { Achievement } from "@/components/ui/achievements";
import { Barn, Coin, Fish, Grain, Pumpkin, Sprout, Sun, Tools, Tree } from "@/docs/art";
import { Gem, Hoe, Lantern, Teapot, WateringCan } from "@/docs/art/game";

const D = 86_400_000;

export const makeAchievements = (): Achievement[] => {
  const now = Date.now();
  return [
    { id: "first-seed", name: "First seed", description: "Plant your first seed.", icon: <Sprout />, rarity: "common", points: 5, unlockedAt: now - 9 * D },
    { id: "green-thumb", name: "Green thumb", description: "Harvest 100 crops.", icon: <Grain />, rarity: "uncommon", points: 15, progress: { current: 64, target: 100 } },
    { id: "angler", name: "Early angler", description: "Catch a river carp before sunrise.", icon: <Fish />, rarity: "uncommon", points: 10, unlockedAt: now - 4 * D },
    { id: "pumpkin", name: "Blue ribbon", description: "Win the harvest fair with a giant pumpkin.", icon: <Pumpkin />, rarity: "rare", points: 25, progress: { current: 0, target: 1 } },
    { id: "tea", name: "Tea master", description: "Brew 25 pots of tea for your guests.", icon: <Teapot />, rarity: "rare", points: 25, progress: { current: 11, target: 25 } },
    { id: "lantern", name: "Lantern keeper", description: "Light every lantern on lantern night.", icon: <Lantern />, rarity: "epic", points: 40, unlockedAt: now - 2 * D },
    { id: "rich", name: "Pocketful of luck", description: "Hold 10,000 coins at once.", icon: <Coin />, rarity: "epic", points: 40, progress: { current: 3200, target: 10000 } },
    { id: "moon", name: "Moon gem", description: "Find the gem that glows on festival nights.", icon: <Gem />, rarity: "legendary", points: 100, hidden: true },
    { id: "rain", name: "Rain dancer", description: "Water the paddy while it is raining.", icon: <WateringCan />, rarity: "common", points: 5, unlockedAt: now - 6 * D },
    { id: "barn", name: "Roof over our heads", description: "Build the big barn.", icon: <Barn />, rarity: "uncommon", points: 20, progress: { current: 2, target: 5 } },
    { id: "tools", name: "Handy neighbour", description: "Repair 20 tools.", icon: <Tools />, rarity: "common", points: 10, progress: { current: 20, target: 20 }, unlockedAt: now - D },
    { id: "hoe", name: "Iron will", description: "Upgrade your hoe to iron.", icon: <Hoe />, rarity: "uncommon", points: 15, unlockedAt: now - 3 * D },
    { id: "orchard", name: "Orchard dreams", description: "Grow ten banana trees.", icon: <Tree />, rarity: "rare", points: 30, progress: { current: 4, target: 10 } },
    { id: "sunrise", name: "Sunrise club", description: "Be up before the rooster three days in a row.", icon: <Sun />, rarity: "rare", points: 30, hidden: true },
  ];
};
`;export{e as default};