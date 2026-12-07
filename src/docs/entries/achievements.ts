import type { ComponentDoc } from "../content";

export const doc: ComponentDoc = {
  slug: "achievements", title: "Achievements", file: "achievements", extraFiles: ["game-core", "toggle-group"], dependencies: ["radix-ui", "sonner"],
  description: "A grid of achievement badges. Unlocked badges are bright with a rarity ring; locked ones are dimmed with a progress bar; hidden ones show \"???\" until unlocked. The header counts unlocked badges and points and has an All / Unlocked / Locked filter. Selecting a badge shows its details. `achievementToast` celebrates an unlock with a toast and a popping badge.",
  examples: [
    { id: "achievements-demo", description: "Filter, select a badge for details, and unlock the next one: the game sets `unlockedAt` and calls `achievementToast`." },
    { id: "achievements-toast", title: "Unlock toast", description: "`achievementToast(achievement, labels?, options?)` for a common, an epic and a legendary badge. Render `<Toaster />` once in your app." },
  ],
  usage: `import { Achievements, achievementToast, type Achievement } from "@/components/ui/achievements"\n\nconst list: Achievement[] = [\n  { id: "first-seed", name: "First seed", description: "Plant your first seed.", icon: <Sprout />, rarity: "common", points: 5, unlockedAt: Date.now() },\n  { id: "green-thumb", name: "Green thumb", description: "Harvest 100 crops.", icon: <Grain />, progress: { current: 64, target: 100 } },\n  { id: "moon", name: "Moon gem", description: "Find it.", icon: <Gem />, hidden: true },\n]\n\n<Achievements achievements={list} onSelect={(a) => analytics.track("badge", a?.id)} />\n\n// when the game unlocks one\nachievementToast(achievement)`,
  props: [
    { name: "achievements", type: "Achievement<T>[]", default: "", description: "{ id, name, description, icon?, unlockedAt?, progress?: { current, target }, hidden?, rarity?, points?, data? }. `unlockedAt` (epoch ms) is what makes a badge unlocked." },
    { name: "onSelect", type: "(achievement | null) => void", default: "", description: "A badge was picked, or picked again to clear (null)." },
    { name: "selectedId / defaultSelectedId", type: "string | null", default: "none", description: "Controlled or initial selection." },
    { name: "filter / defaultFilter / onFilterChange", type: '"all" | "unlocked" | "locked"', default: '"all"', description: "Header filter, controlled or not." },
    { name: "rarities", type: "Record<string, RarityConfig>", default: "built in", description: "Custom rarity names and colours." },
    { name: "hideHeader", type: "boolean", default: "false", description: "Hide the count, points and filter." },
    { name: "labels", type: "Partial<AchievementsLabels>", default: "English", description: "grid, unlocked (\"{unlocked} of {total} unlocked\"), points, all, filterUnlocked, filterLocked, filter, hiddenName, hiddenDescription, unlockedOn (\"Unlocked {date}\"), locked, progress, empty, pts, hint." },
    { name: "achievementToast", type: "(achievement, labels?, { duration?, id?, position? }) => id", default: "", description: "Shows the unlock toast with sonner. Labels: unlocked (\"Achievement unlocked\") and points (\"+{points} points\"). The toast id defaults to the achievement id, so repeating it replaces the toast." },
  ],
  notes: [
    "Hidden badges stay \"???\" (no name, description or progress) until `unlockedAt` is set.",
    "The header's points are the sum of unlocked badges; the total is only used to decide whether to show points at all.",
    "Reduced motion stops the badge pop in the toast.",
  ],
};
