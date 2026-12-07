var e=`// Sample rankings for the Leaderboard examples.
import type { LeaderboardEntry } from "@/components/ui/leaderboard";
import { BuffaloFace, CatFace, DuckFace, RabbitFace } from "@/docs/art/game";

const NAMES = ["Mai", "Granny Lan", "Uncle Bao", "Little Mei", "Farmer Tuan", "Cook Hoa", "Tea Duc", "Kim", "Old Lotus", "Rice Queen", "River Sam", "Moon", "Pho", "Bamboo", "Sunny", "Tu", "Dew", "Nhi"];
const FACES = [<CatFace />, <BuffaloFace />, <DuckFace />, <RabbitFace />];

/** \`n\` entries from rank \`from\` on. The player ("me") sits at rank \`meRank\`. */
export function makeEntries(from: number, n: number, seed: number, meRank = 0): LeaderboardEntry[] {
  return Array.from({ length: n }, (_, i) => {
    const rank = from + i;
    const me = rank === meRank;
    return {
      id: me ? "me" : \`p\${seed}-\${rank}\`,
      rank,
      name: me ? "Sam" : \`\${NAMES[(rank * 7 + seed) % NAMES.length]}\${rank > NAMES.length ? \` \${rank}\` : ""}\`,
      avatar: me || rank % 3 === 0 ? FACES[rank % 4] : undefined,
      score: Math.round(52_000 / (1 + rank * 0.35) + ((rank * 37 + seed) % 50)),
      delta: rank % 5 === 0 ? 0 : ((rank * 3 + seed) % 7) - 3,
      subtitle: rank <= 3 || me ? \`Level \${30 - rank + (seed % 3)}\` : undefined,
    };
  });
}
`;export{e as default};