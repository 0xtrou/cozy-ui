import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "leaderboard", title: "Leaderboard", file: "leaderboard", extraFiles: ["game-core", "button", "skeleton"], dependencies: ["class-variance-authority", "radix-ui"],
  description: "A ranking with a podium for the top three, rows for the rest, rank changes, and the current player highlighted. When the player's row is out of view (or not in the list at all) it is pinned to the bottom. Period tabs, skeleton rows while loading and a load more button are built in.",
  examples: [
    { id: "leaderboard-demo", description: "Today / Week / All time. In Week the player is 12th and the list scrolls, so their row stays pinned until it comes into view. In All time they are rank 1,284, outside the list, passed as `currentPlayer`. Switching tabs shows skeleton rows; Load more adds six." },
    { id: "leaderboard-custom", title: "No podium, custom score, loading", description: "`podium={false}`, a `formatScore` with units, Vietnamese `labels`, and the `loading` state with only skeleton rows." },
  ],
  usage: `import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard"\n\nconst entries: LeaderboardEntry[] = [\n  { id: "mai", rank: 1, name: "Mai", avatar: <CatFace />, score: 52_400, delta: 2, subtitle: "Level 28" },\n  { id: "bao", rank: 2, name: "Uncle Bao", score: 48_900, delta: -1 },\n  // ...\n]\n\n<Leaderboard\n  entries={entries}\n  currentPlayerId="me"\n  periods={[{ id: "day", label: "Today" }, { id: "week", label: "Week" }, { id: "all", label: "All time" }]}\n  period={period}\n  onPeriodChange={setPeriod}\n  onSelect={(entry) => openProfile(entry.id)}\n/>`,
  props: [
    { name: "entries", type: "LeaderboardEntry<T>[]", default: "", description: "{ id, rank, name, avatar?, score, delta?, subtitle?, data? }. You sort and number them; the component orders by `rank`. `delta` is the rank change: 3 is up three, -2 is down two." },
    { name: "currentPlayerId", type: "string", default: "", description: "Id of the player. Their row is highlighted with a \"You\" tag." },
    { name: "currentPlayer", type: "LeaderboardEntry<T>", default: "", description: "The player's own entry when they are not in `entries` (e.g. rank 1,284). Always shown pinned." },
    { name: "periods / period / defaultPeriod / onPeriodChange", type: "{ id, label }[] / string / string / (id) => void", default: "", description: "Tabs for Today / Week / All time. Controlled or uncontrolled. Load the new data in `onPeriodChange`." },
    { name: "formatScore", type: "(score) => ReactNode", default: "12,450", description: "Turns a score into text, e.g. `(n) => `${n} kg``." },
    { name: "loading / skeletonRows", type: "boolean / number", default: "false / 5", description: "Skeleton rows after the entries (or alone when `entries` is empty)." },
    { name: "hasMore / onLoadMore", type: "boolean / () => void", default: "", description: "Shows a Load more button under the rows." },
    { name: "onSelect", type: "(entry) => void", default: "", description: "Makes rows and podium steps buttons." },
    { name: "podium", type: "boolean", default: "true", description: "Show the top three on a podium. Off: every entry is a row." },
    { name: "title", type: "ReactNode", default: "", description: "Header text." },
    { name: "maxHeight", type: "number | string", default: "", description: "Limits the height; the list scrolls inside and the player's row pins to that box. Without it the row pins to the page viewport." },
    { name: "labels", type: "Partial<LeaderboardLabels>", default: "English", description: "board, periods, you, loadMore, empty, row, up, down, same, loading." },
  ],
  notes: [
    "The pinned row appears only while the real row is out of view, and uses an IntersectionObserver (without it the real row is always shown).",
    "Rank changes use an arrow and a number, never colour alone, and have a text label for screen readers.",
    "Reduced motion removes the hover lift and the pin's entrance.",
  ],
};
