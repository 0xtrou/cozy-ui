var e=`// Sample recipes for the Crafting examples.
import type { Recipe } from "@/components/ui/crafting";
import { Fish, Grain, Pumpkin, Sprout, Tools, Tree } from "@/docs/art";
import { Gem, Hoe, Lantern, StrawHat, Teapot, WateringCan } from "@/docs/art/game";

export const CRAFT_CATEGORIES = [
  { id: "cooking", label: "Cooking", icon: <Pumpkin /> },
  { id: "tools", label: "Tools", icon: <Tools /> },
  { id: "decor", label: "Decor", icon: <Lantern /> },
];

const rice = { id: "rice", name: "Rice", icon: <Grain /> };
const corn = { id: "corn", name: "Corn", icon: <Sprout /> };
const pumpkin = { id: "pumpkin", name: "Pumpkin", icon: <Pumpkin /> };
const fish = { id: "fish", name: "River carp", icon: <Fish /> };
const wood = { id: "wood", name: "Bamboo", icon: <Tree /> };
const scrap = { id: "scrap", name: "Iron scrap", icon: <Tools /> };
const gem = { id: "gem", name: "Moon gem", icon: <Gem /> };

export const RECIPES: Recipe[] = [
  { id: "dumpling", name: "Rice dumplings", category: "cooking", icon: <Grain />, ingredients: [{ ...rice, qty: 3 }], output: { name: "Rice dumplings", icon: <Grain />, qty: 2 }, time: 8_000 },
  { id: "soup", name: "Pumpkin soup", category: "cooking", icon: <Pumpkin />, ingredients: [{ ...pumpkin, qty: 1 }, { ...rice, qty: 2 }], output: { name: "Pumpkin soup", icon: <Pumpkin />, qty: 1 }, time: 15_000 },
  { id: "grill", name: "Grilled carp", category: "cooking", icon: <Fish />, ingredients: [{ ...fish, qty: 2 }, { ...wood, qty: 1 }], output: { name: "Grilled carp", icon: <Fish />, qty: 1 }, time: 12_000 },
  { id: "can", name: "Watering can", category: "tools", icon: <WateringCan />, ingredients: [{ ...wood, qty: 3 }, { ...scrap, qty: 2 }], output: { name: "Watering can", icon: <WateringCan />, qty: 1 }, time: 20_000 },
  { id: "hoe", name: "Iron hoe", category: "tools", icon: <Hoe />, ingredients: [{ ...wood, qty: 4 }, { ...scrap, qty: 3 }], output: { name: "Iron hoe", icon: <Hoe />, qty: 1 }, time: 30_000 },
  { id: "lantern", name: "Paper lantern", category: "decor", icon: <Lantern />, ingredients: [{ ...wood, qty: 2 }, { ...gem, qty: 1 }], output: { name: "Paper lantern", icon: <Lantern />, qty: 2 }, time: 10_000 },
  { id: "hat", name: "Straw hat", category: "decor", icon: <StrawHat />, ingredients: [{ ...corn, qty: 4 }], output: { name: "Straw hat", icon: <StrawHat />, qty: 1 }, time: 9_000 },
  { id: "teapot", name: "Jade teapot", category: "decor", icon: <Teapot />, ingredients: [{ ...gem, qty: 5 }, { ...scrap, qty: 2 }], output: { name: "Jade teapot", icon: <Teapot />, qty: 1 }, locked: { reason: "Reach level 10 to learn" } },
];

export const START_HAVE: Record<string, number> = { rice: 14, corn: 5, pumpkin: 2, fish: 3, wood: 9, scrap: 4, gem: 2 };
`;export{e as default};