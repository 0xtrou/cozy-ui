var e=`import { DailyReward, type DailyRewardDay } from "@/components/ui/daily-reward";
import { Coin, Fish, Grain, Pumpkin, Sprout } from "@/docs/art";

// Rewards can be any node, here an icon. Day 2 was skipped, so it shows as missed.
const DAYS: DailyRewardDay[] = [
  { day: 1, reward: <Sprout />, label: "Seeds" },
  { day: 2, reward: <Grain />, label: "Rice" },
  { day: 3, reward: <Fish />, label: "Carp" },
  { day: 4, reward: <Pumpkin />, label: "Pumpkin" },
  { day: 5, reward: <Coin />, label: "Jackpot", big: false },
];

export default function DailyRewardMissed() {
  return <DailyReward days={DAYS} claimedDays={[1, 3]} currentDay={4} canClaim={false} nextClaimAt={Date.now() + 5 * 3_600_000 + 20 * 60_000} columns={5} labels={{ title: "Market week" }} />;
}
`;export{e as default};