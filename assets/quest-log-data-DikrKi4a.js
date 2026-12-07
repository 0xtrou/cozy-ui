var e=`// Sample quests for the Quest Log examples.
import type { Quest } from "@/components/ui/quest-log";
import { BuffaloFace, CatFace, DuckFace, RabbitFace } from "@/docs/art/game";
import { ITEMS } from "./game-data";

const H = 3_600_000;

export const makeQuests = (): Quest[] => {
  const now = Date.now();
  return [
    {
      id: "paddy", title: "Planting season", category: "Farm", tracked: true, status: "active", endsAt: now + 3 * H,
      giver: { name: "Auntie Mei", icon: <RabbitFace /> },
      description: "The rains are coming. Get the rice into the paddy before the first storm and the harvest will sing.",
      objectives: [
        { id: "sow", label: "Sow rice seeds", current: 6, target: 10 },
        { id: "water", label: "Water the paddy", current: 1, target: 3 },
      ],
      rewards: [{ currency: "coin", amount: 120 }, { item: { ...ITEMS.rice, quantity: 5 } }],
    },
    {
      id: "carp", title: "Carp for the festival", category: "Fishing", status: "complete",
      giver: { name: "Old Bao", icon: <BuffaloFace /> },
      description: "Three plump river carp will make the lantern night supper.",
      objectives: [{ id: "catch", label: "Catch river carp", current: 3, target: 3 }],
      rewards: [{ currency: "coin", amount: 200 }, { currency: "gem", amount: 2 }],
    },
    {
      id: "lanterns", title: "Lantern night", category: "Festival", tracked: true, status: "active", endsAt: now + 26 * H,
      giver: { name: "Duckling Po", icon: <DuckFace /> },
      description: "Light up the village lane so no one gets lost on the way to the square.",
      objectives: [
        { id: "hang", label: "Hang paper lanterns", current: 1, target: 4 },
        { id: "talk", label: "Invite the neighbours", current: 0, target: 2 },
      ],
      rewards: [{ item: { ...ITEMS.lantern, quantity: 2 } }, { currency: "gem", amount: 5 }],
    },
    {
      id: "pumpkin", title: "A ribbon-worthy pumpkin", category: "Farm", status: "active",
      giver: { name: "Granny Lan", icon: <CatFace /> },
      description: "Grow one giant pumpkin for the harvest fair. Patience, love and a lot of water.",
      objectives: [{ id: "grow", label: "Grow a giant pumpkin", current: 0, target: 1 }],
      rewards: [{ currency: "coin", amount: 350 }, { item: ITEMS.hat }],
    },
    {
      id: "tea", title: "Tea for the guests", category: "Home", status: "claimed",
      giver: { name: "Auntie Mei", icon: <RabbitFace /> },
      objectives: [{ id: "brew", label: "Brew a pot of tea", current: 1, target: 1 }],
      rewards: [{ currency: "coin", amount: 40 }],
    },
    {
      id: "flood", title: "Save the seedlings", category: "Farm", status: "failed",
      giver: { name: "Old Bao", icon: <BuffaloFace /> },
      description: "The river rose too fast this time. There is always next season.",
      objectives: [{ id: "move", label: "Move seedlings to high ground", current: 4, target: 12 }],
    },
  ];
};
`;export{e as default};