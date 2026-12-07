var e=`// Sample calendar for the Daily Reward examples.
import type { DailyRewardDay } from "@/components/ui/daily-reward";
import { ITEMS } from "./game-data";

export const WEEK: DailyRewardDay[] = [
  { day: 1, reward: { currency: "coin", amount: 50 } },
  { day: 2, reward: { item: { ...ITEMS.rice, quantity: 5 } } },
  { day: 3, reward: { currency: "coin", amount: 100 } },
  { day: 4, reward: { currency: "gem", amount: 1 } },
  { day: 5, reward: { item: { ...ITEMS.lantern, quantity: 2 } } },
  { day: 6, reward: { currency: "coin", amount: 200 } },
  { day: 7, label: "Festival chest", reward: [{ currency: "gem", amount: 5 }, { item: ITEMS.teapot }] },
];
`;export{e as default};