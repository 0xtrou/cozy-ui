var e=`import { Leaderboard } from "@/components/ui/leaderboard";
import { makeEntries } from "./leaderboard-data";

// No podium, a custom score format and localized labels (French), next to a loading state.
export default function Demo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <Leaderboard
        title="Biggest pumpkins"
        entries={makeEntries(1, 6, 4, 4).map((e) => ({ ...e, score: Math.round(e.score / 600) }))}
        currentPlayerId="me"
        podium={false}
        formatScore={(n) => \`\${n} kg\`}
        labels={{ you: "Vous", board: "Classement", row: "Rang {rank}, {name}, {score}", up: "+{count}", down: "-{count}", same: "stable" }}
        onSelect={() => {}}
      />
      <Leaderboard title="Loading" entries={makeEntries(1, 3, 5)} loading skeletonRows={4} />
    </div>
  );
}
`;export{e as default};