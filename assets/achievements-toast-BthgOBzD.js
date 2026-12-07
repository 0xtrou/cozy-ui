var e=`import { achievementToast } from "@/components/ui/achievements";
import { Button } from "@/components/ui/button";
import { makeAchievements } from "./achievements-data";

// Render <Toaster /> once near the root of your app.
export default function AchievementsToast() {
  const by = Object.fromEntries(makeAchievements().map((a) => [a.id, a]));
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={() => achievementToast(by["first-seed"])}>Common</Button>
      <Button variant="secondary" onClick={() => achievementToast(by["lantern"])}>Epic</Button>
      <Button variant="reward" onClick={() => achievementToast(by["moon"], { unlocked: "Secret found", points: "+{points} pts" })}>Legendary, custom labels</Button>
    </div>
  );
}
`;export{e as default};